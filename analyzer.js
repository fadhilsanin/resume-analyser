/* Pure analysis functions. Also exported for Node's built-in test runner. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ResumeAnalyzer = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const skills = [
    ['JavaScript', 'javascript', 'js', 'ecmascript'],
    ['TypeScript', 'typescript', 'ts'],
    ['Python', 'python'], ['Java', 'java'], ['C++', 'c++'],
    ['C#', 'c#', 'c sharp'], ['.NET', '.net', 'dotnet', 'asp.net'],
    ['Go', 'golang'], ['Rust', 'rust'], ['Ruby', 'ruby'],
    ['PHP', 'php'], ['Swift', 'swift'], ['Kotlin', 'kotlin'],
    ['React', 'react', 'react.js', 'reactjs'], ['Vue', 'vue', 'vue.js', 'vuejs'],
    ['Angular', 'angular'], ['Node.js', 'node.js', 'nodejs', 'node js'],
    ['Next.js', 'next.js', 'nextjs'], ['Django', 'django'], ['Flask', 'flask'],
    ['HTML', 'html', 'html5'], ['CSS', 'css', 'css3'], ['Sass', 'sass', 'scss'],
    ['SQL', 'sql'], ['PostgreSQL', 'postgresql', 'postgres'],
    ['MySQL', 'mysql'], ['MongoDB', 'mongodb', 'mongo'], ['Redis', 'redis'],
    ['AWS', 'aws', 'amazon web services'], ['Azure', 'azure'],
    ['Google Cloud', 'google cloud', 'gcp'], ['Docker', 'docker'],
    ['Kubernetes', 'kubernetes', 'k8s'], ['Git', 'git'],
    ['CI/CD', 'ci/cd', 'continuous integration', 'continuous delivery'],
    ['REST APIs', 'rest api', 'rest apis', 'restful'],
    ['GraphQL', 'graphql'], ['Terraform', 'terraform'],
    ['Machine learning', 'machine learning', 'ml'], ['Deep learning', 'deep learning'],
    ['Data analysis', 'data analysis', 'data analytics'], ['Pandas', 'pandas'],
    ['NumPy', 'numpy'], ['TensorFlow', 'tensorflow'], ['PyTorch', 'pytorch'],
    ['Tableau', 'tableau'], ['Power BI', 'power bi', 'powerbi'],
    ['Excel', 'excel'], ['Figma', 'figma'], ['Agile', 'agile'],
    ['Scrum', 'scrum'], ['Project management', 'project management'],
    ['Communication', 'communication'], ['Leadership', 'leadership'],
    ['Customer service', 'customer service'], ['Marketing', 'marketing'],
    ['SEO', 'seo', 'search engine optimization'], ['Sales', 'sales'],
    ['Accounting', 'accounting'], ['Budgeting', 'budgeting'],
    ['Documentation', 'documentation'], ['Testing', 'testing', 'unit tests', 'unit testing'],
    ['Accessibility', 'accessibility', 'a11y'], ['Analytics', 'analytics']
  ];
  const stop = new Set(('about above across after again against also among and are around as at be because been before being below between both but by can could day days did do does doing during each either for from further get good had has have having here how into its just may more most must new not now of off on once only or other our out over own per same should so some such than that the their them then there these they this those through time to under until up use using very was we were what when where which while who will with work working would you your years year role job candidate required preferred requirements responsibilities experience experienced skills ability strong excellent knowledge including familiar demonstrated relevant team teams position company looking seeking help within ensure provide support manage develop build').split(' '));
  const normalize = text => String(text || '').normalize('NFKC').toLowerCase();
  const escape = value => value.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
  function pattern(term, flags) {
    return new RegExp('(^|[^a-z0-9.])' + escape(term) + '(?=$|[^a-z0-9])', flags);
  }
  function hasTerm(text, term) { return pattern(term).test(text); }

  function analyze(resume, job) {
    const resumeText = normalize(resume);
    let remaining = normalize(job);
    const terms = [];
    for (const [label, ...aliases] of skills) {
      if (aliases.some(alias => hasTerm(remaining, alias))) {
        terms.push({ label, matched: aliases.some(alias => hasTerm(resumeText, alias)), weight: 2 });
        // Remove recognized phrases so their component words are not counted again.
        for (const alias of [...aliases].sort((a, b) => b.length - a.length)) {
          remaining = remaining.replace(pattern(alias, 'g'), ' ');
        }
      }
    }
    const frequencies = new Map();
    for (const word of remaining.match(/[a-z][a-z0-9]{3,}/g) || []) {
      if (!stop.has(word)) frequencies.set(word, (frequencies.get(word) || 0) + 1);
    }
    const keywords = [...frequencies].sort((a, b) => b[1] - a[1]).slice(0, 8);
    for (const [word] of keywords) {
      terms.push({ label: word, matched: hasTerm(resumeText, word), weight: 1 });
    }
    const total = terms.reduce((sum, term) => sum + term.weight, 0);
    const matched = terms.filter(term => term.matched);
    const missing = terms.filter(term => !term.matched);
    const score = total ? Math.round(matched.reduce((sum, term) => sum + term.weight, 0) / total * 100) : 0;
    return { score, matched, missing, totalTerms: terms.length };
  }
  return { analyze, wordCount: text => String(text).trim().split(/\s+/).filter(Boolean).length };
});
