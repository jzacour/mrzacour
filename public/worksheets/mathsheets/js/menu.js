/* =====================================================================
 * menu.js — course → unit → topic menu. A topic may appear in several
 * courses. Topic ids not yet registered are hidden automatically.
 * ===================================================================== */
window.MENU = [
  {
    name: 'Pre-Algebra',
    units: [
      { name: 'Number Sense', topics: ['number-sets', 'properties', 'int-ops', 'compare-rational', 'gcf-lcm'] },
      { name: 'Fractions & Decimals', topics: ['frac-ops', 'dec-ops', 'fdp-convert', 'powers-of-ten'] },
      { name: 'Ratios, Rates & Percents', topics: ['unit-rate', 'proportions', 'scale-drawings', 'percent-basic', 'percent-apps'] },
      { name: 'Exponents & Roots', topics: ['powers-eval', 'square-roots', 'sci-notation'] },
      { name: 'Expressions', topics: ['order-ops', 'evaluate', 'translate', 'distributive'] },
      { name: 'Equations & Inequalities', topics: ['eq-one-step', 'eq-two-step', 'inequalities', 'eq-word'] },
      { name: 'Geometry & Measurement', topics: ['angle-relationships', 'triangle-angles', 'area-perimeter', 'circles', 'volume', 'pythagorean', 'unit-conversion', 'measurement-systems'] },
      { name: 'Data & Probability', topics: ['stats-measures', 'box-plots', 'scatter-plots', 'probability'] },
    ],
  },
  {
    name: 'Algebra 1',
    units: [
      { name: 'Real Numbers & Expressions', topics: ['number-sets', 'properties', 'order-ops', 'evaluate', 'distributive', 'exponent-laws', 'sci-notation'] },
      { name: 'Linear Equations', topics: ['eq-one-step', 'eq-two-step', 'eq-multi-step', 'eq-fractions', 'literal-eq', 'abs-value-eq', 'eq-word', 'motion-work'] },
      { name: 'Inequalities', topics: ['inequalities', 'compound-ineq', 'abs-value-ineq', 'linear-ineq-graph', 'systems-ineq'] },
      { name: 'Linear Functions', topics: ['functions', 'slope', 'intercepts', 'graph-line', 'line-equation', 'parallel-perp', 'variation', 'table-of-values'] },
      { name: 'Systems of Equations', topics: ['systems', 'systems-word', 'systems-ineq'] },
      { name: 'Exponential Functions', topics: ['exponential', 'compound-interest'] },
      { name: 'Polynomials', topics: ['poly-classify', 'poly-addsub', 'poly-multiply', 'binomial-mult', 'poly-divide'] },
      { name: 'Factoring', topics: ['factor-gcf', 'factor-trinomial', 'factor-special', 'factor-grouping'] },
      { name: 'Quadratics', topics: ['quad-factoring', 'quad-sqrt', 'quad-formula', 'complete-square', 'discriminant', 'quad-properties', 'quad-transform', 'quad-graph', 'quad-word'] },
      { name: 'Radicals', topics: ['radicals-simplify', 'radical-ops', 'radical-eq'] },
      { name: 'Rational Expressions', topics: ['rational-simplify', 'rational-ops', 'rational-eq'] },
      { name: 'Data', topics: ['stats-measures', 'box-plots', 'scatter-plots'] },
    ],
  },
  {
    name: 'Geometry',
    units: [
      { name: 'Angles & Lines', topics: ['angle-relationships', 'angles-parallel'] },
      { name: 'Triangles & Polygons', topics: ['triangle-angles', 'polygon-angles', 'similar-triangles'] },
      { name: 'Right Triangles & Trigonometry', topics: ['pythagorean', 'special-right', 'trig-ratios', 'sine-cosine-law'] },
      { name: 'Area & Perimeter', topics: ['area-perimeter', 'circles', 'arc-sector', 'scale-drawings'] },
      { name: 'Surface Area & Volume', topics: ['surface-area', 'volume'] },
      { name: 'Coordinate Geometry', topics: ['distance-midpoint', 'analytic-geo', 'quad-analytic', 'circle-equation', 'transformations'] },
    ],
  },
  {
    name: 'Ontario Grade 8',
    units: [
      { name: 'B. Number', topics: ['number-sets', 'powers-eval', 'sci-notation', 'square-roots', 'powers-of-ten', 'int-ops', 'frac-ops', 'dec-ops', 'fdp-convert', 'unit-rate', 'proportions', 'percent-basic', 'percent-apps'] },
      { name: 'C. Algebra', topics: ['patterns', 'evaluate', 'translate', 'distributive', 'eq-one-step', 'eq-two-step', 'eq-multi-step', 'inequalities', 'eq-word'] },
      { name: 'D. Data', topics: ['stats-measures', 'scatter-plots', 'probability'] },
      { name: 'E. Spatial Sense', topics: ['angle-relationships', 'angles-parallel', 'triangle-angles', 'pythagorean', 'circles', 'surface-area', 'volume', 'scale-drawings', 'transformations', 'unit-conversion', 'measurement-systems'] },
      { name: 'F. Financial Literacy', topics: ['percent-apps', 'compound-interest'] },
    ],
  },
  {
    name: 'Ontario Grade 9 (MTH1W)',
    units: [
      { name: 'B. Number', topics: ['number-sets', 'powers-eval', 'exponent-laws', 'sci-notation', 'square-roots', 'frac-ops', 'proportions', 'percent-apps'] },
      { name: 'C1. Algebraic Expressions & Equations', topics: ['distributive', 'poly-addsub', 'poly-multiply', 'eq-multi-step', 'eq-fractions', 'literal-eq', 'eq-word'] },
      { name: 'C3–C4. Linear & Non-Linear Relations', topics: ['table-of-values', 'patterns', 'slope', 'intercepts', 'graph-line', 'line-equation', 'parallel-perp', 'variation', 'systems'] },
      { name: 'D. Data', topics: ['stats-measures', 'box-plots', 'scatter-plots'] },
      { name: 'E. Geometry & Measurement', topics: ['angle-relationships', 'angles-parallel', 'triangle-angles', 'polygon-angles', 'pythagorean', 'area-perimeter', 'circles', 'surface-area', 'volume', 'scale-drawings', 'measurement-systems'] },
      { name: 'F. Financial Literacy', topics: ['percent-apps', 'compound-interest'] },
    ],
  },
  {
    name: 'Ontario Grade 10 (MPM2D)',
    units: [
      { name: 'Linear Systems', topics: ['systems', 'systems-word', 'motion-work'] },
      { name: 'Analytic Geometry', topics: ['distance-midpoint', 'analytic-geo', 'quad-analytic', 'circle-equation', 'line-equation', 'parallel-perp'] },
      { name: 'Expanding & Factoring', topics: ['poly-multiply', 'binomial-mult', 'factor-gcf', 'factor-trinomial', 'factor-special', 'factor-grouping'] },
      { name: 'Quadratic Relations', topics: ['quad-transform', 'quad-properties', 'quad-graph', 'complete-square', 'table-of-values'] },
      { name: 'Quadratic Equations', topics: ['quad-factoring', 'quad-sqrt', 'quad-formula', 'discriminant', 'quad-word', 'radicals-simplify'] },
      { name: 'Trigonometry', topics: ['similar-triangles', 'trig-ratios', 'sine-cosine-law'] },
    ],
  },
];
