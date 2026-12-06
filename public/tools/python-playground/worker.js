// Python Playground worker: runs Python (Pyodide) off the page so the page never freezes.
// Two input() modes:
//   "live"   - page is cross-origin isolated: input() truly pauses (SharedArrayBuffer + Atomics.wait)
//   "replay" - anywhere else: the program stops at input() and re-runs with the answers so far
let py = null, mode = 'replay', ctrl = null, data = null, ib = null;
const post = (t, s) => postMessage({ t, s });

const WRAP = `import sys, traceback, builtins, random
if not hasattr(builtins, "__real_input"):
    builtins.__real_input = builtins.input
class __NeedInput(BaseException):
    pass
__ai = [0]
def __replay_input(prompt=""):
    sys.stdout.write(str(prompt))
    sys.stdout.flush()
    if __ai[0] >= len(__answers__):
        raise __NeedInput
    a = __answers__[__ai[0]]
    __ai[0] += 1
    __echo__(a + "\\n")
    return a
if __replay__:
    builtins.input = __replay_input
    random.seed(__seed__)
else:
    builtins.input = builtins.__real_input
__ns = {"__name__": "__main__"}
__state = 0
try:
    __c = compile(__src__, "main.py", "exec")
    exec(__c, __ns)
except SystemExit:
    pass
except __NeedInput:
    __state = 2
except KeyboardInterrupt:
    __state = 3
except BaseException:
    __state = 1
    et, ev, tb = sys.exc_info()
    if issubclass(et, SyntaxError):
        sys.stderr.write("".join(traceback.format_exception_only(et, ev)))
    else:
        while tb is not None and tb.tb_frame.f_code.co_filename != "main.py":
            tb = tb.tb_next
        sys.stderr.write("".join(traceback.format_exception(et, ev, tb)))
finally:
    sys.stdout.flush(); sys.stderr.flush()
__state`;

async function init(m) {
  try {
    if (m.ctrl) {
      ctrl = new Int32Array(m.ctrl); data = new Uint8Array(m.data); ib = new Uint8Array(m.ib); mode = 'live';
    }
    post('progress', '1/3');
    // The standard library ships as a script (some hosts refuse .zip files); hand it to Pyodide from memory.
    importScripts('pyodide/python_stdlib.js');
    const bin = Uint8Array.from(atob(self.__PY_STDLIB_B64), c => c.charCodeAt(0));
    self.__PY_STDLIB_B64 = null;
    const realFetch = self.fetch.bind(self);
    self.fetch = (u, ...a) => String(u && u.url || u).endsWith('python_stdlib.zip')
      ? Promise.resolve(new Response(bin, { headers: { 'Content-Type': 'application/zip' } }))
      : realFetch(u, ...a);
    post('progress', '2/3');
    importScripts('pyodide/pyodide.js');
    post('progress', '3/3');
    py = await loadPyodide({ indexURL: new URL('pyodide/', self.location.href).href });
    const d1 = new TextDecoder(), d2 = new TextDecoder(), d3 = new TextDecoder();
    py.setStdout({ write: b => { post('out', d1.decode(b, { stream: true })); return b.length; } });
    py.setStderr({ write: b => { post('err', d2.decode(b, { stream: true })); return b.length; } });
    py.globals.set('__echo__', t => post('echo', t));
    if (mode === 'live') {
      py.setInterruptBuffer(ib);
      py.setStdin({
        stdin: () => {
          post('input');
          Atomics.wait(ctrl, 0, 0);           // sleep until the page hands over an answer
          const st = ctrl[0], n = ctrl[1];
          Atomics.store(ctrl, 0, 0);
          if (st === 2) { py.checkInterrupt(); return null; }   // Stop pressed while waiting
          return d3.decode(data.slice(0, n)) + '\n';
        }
      });
    }
    post('ready', mode);
  } catch (e) {
    post('fail', String(e && e.message || e));
  }
}

onmessage = e => {
  const m = e.data;
  if (m.t === 'init') { init(m); return; }
  if (m.t === 'run') {
    let state = 1;
    try {
      if (ib) ib[0] = 0;
      py.globals.set('__src__', m.src);
      py.globals.set('__answers__', py.toPy(m.answers || []));
      py.globals.set('__seed__', m.seed || 0);
      py.globals.set('__replay__', mode === 'replay');
      state = py.runPython(WRAP);
    } catch (err) {
      post('err', String(err && err.message || err) + '\n');
    }
    postMessage({ t: 'done', state });
  }
};
