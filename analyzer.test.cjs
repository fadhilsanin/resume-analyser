const test = require('node:test');
const assert = require('node:assert/strict');
const { analyze, wordCount } = require('../analyzer.js');

test('matches skills case-insensitively and identifies gaps', () => {
  const result = analyze('Python and React', 'Python, React and Docker');
  assert.deepEqual(result.matched.map(t => t.label), ['Python', 'React']);
  assert.deepEqual(result.missing.map(t => t.label), ['Docker']);
  assert.equal(result.score, 67);
});

test('recognizes aliases without treating framework suffixes as JavaScript', () => {
  const result = analyze('Node.js and PostgreSQL', 'Node.js PostgreSQL JavaScript');
  assert.deepEqual(result.matched.map(t => t.label), ['Node.js', 'PostgreSQL']);
  assert.deepEqual(result.missing.map(t => t.label), ['JavaScript']);
});

test('matches punctuation and alternate skill names', () => {
  const result = analyze('C++ C sharp dotnet k8s', 'C++ C# .NET Kubernetes');
  assert.equal(result.score, 100);
  assert.equal(result.totalTerms, 4);
});

test('does not match skills inside longer words', () => {
  const result = analyze('JavaScript and ongoing work', 'Java golang');
  assert.equal(result.matched.length, 0);
});

test('weights recognized skills above extracted keywords', () => {
  const result = analyze('Python', 'Python observability');
  assert.equal(result.score, 67);
  assert.equal(result.missing[0].label, 'observability');
});

test('handles empty input and counts words', () => {
  assert.equal(analyze('', '').totalTerms, 0);
  assert.equal(wordCount('  one\n two  '), 2);
  assert.equal(wordCount(''), 0);
});
