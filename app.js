(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const fields = ['resume', 'job'];
  let report = null;
  let importVersion = { resume: 0, job: 0 };
  const example = {
    resume: 'Frontend developer with 4 years of experience building accessible React applications. Skilled in JavaScript, TypeScript, HTML, CSS, Git and REST APIs. Collaborated with designers in Agile teams and wrote unit tests.',
    job: 'We are looking for a frontend developer with React, TypeScript, JavaScript, HTML and CSS experience. Familiarity with Git, REST APIs, testing, Docker and accessibility is required. Communication and collaboration are important.'
  };

  function invalidate() {
    report = null;
    $('results').hidden = true;
    $('empty').hidden = false;
    $('download').disabled = true;
    $('message').textContent = '';
    for (const field of fields) {
      const count = ResumeAnalyzer.wordCount($(field).value);
      $(field + '-count').textContent = count + (count === 1 ? ' word' : ' words');
    }
  }
  function setText(field, value) {
    importVersion[field]++;
    $(field).value = value;
    $(field + '-file').value = '';
    $(field + '-file-name').textContent = '';
  }
  for (const field of fields) {
    $(field).addEventListener('input', () => {
      importVersion[field]++;
      $(field + '-file').value = '';
      $(field + '-file-name').textContent = '';
      invalidate();
    });
    $(field + '-file').addEventListener('change', async event => {
      const file = event.target.files[0];
      if (!file) return;
      const version = ++importVersion[field];
      if (!file.name.toLowerCase().endsWith('.txt') || file.size > 2 * 1024 * 1024) {
        event.target.value = '';
        $('message').textContent = 'Choose a .txt file up to 2 MB.';
        return;
      }
      try {
        const value = await file.text();
        if (version !== importVersion[field]) return;
        $(field).value = value;
        $(field + '-file-name').textContent = file.name;
        invalidate();
      } catch {
        if (version !== importVersion[field]) return;
        event.target.value = '';
        $('message').textContent = 'The file could not be read. Try pasting its text.';
      }
    });
  }
  $('sample').addEventListener('click', () => {
    fields.forEach(field => setText(field, example[field]));
    invalidate();
  });
  $('clear').addEventListener('click', () => {
    fields.forEach(field => setText(field, ''));
    invalidate();
    $('resume').focus();
  });
  function chips(id, terms, absent) {
    const container = $(id);
    container.replaceChildren();
    if (!terms.length) {
      const item = document.createElement('span');
      item.className = 'count';
      item.textContent = 'None found';
      container.append(item);
    }
    terms.forEach(term => {
      const item = document.createElement('span');
      item.className = 'chip' + (absent ? ' absent' : '');
      item.textContent = term.label;
      container.append(item);
    });
  }
  $('analyze').addEventListener('click', () => {
    const resume = $('resume').value.trim();
    const job = $('job').value.trim();
    if (!resume || !job) {
      $('message').textContent = 'Add both a resume and a job description first.';
      $(resume ? 'job' : 'resume').focus();
      return;
    }
    report = ResumeAnalyzer.analyze(resume, job);
    const { score, matched, missing, totalTerms } = report;
    $('message').textContent = '';
    $('empty').hidden = true;
    $('results').hidden = false;
    $('download').disabled = false;
    $('score').textContent = totalTerms ? score + '%' : '—';
    $('ring').style.setProperty('--progress', score + '%');
    $('ring').setAttribute('aria-label', totalTerms ? 'Keyword coverage ' + score + ' percent' : 'No terms found');
    $('rating').textContent = !totalTerms ? 'No terms found' : score >= 75 ? 'Strong alignment' : score >= 40 ? 'Partial alignment' : 'Limited alignment';
    $('summary').textContent = totalTerms
      ? matched.length + ' of ' + totalTerms + ' identified terms appear in your resume.'
      : 'Add a more detailed job description to identify relevant terms.';
    $('matched-count').textContent = '(' + matched.length + ')';
    $('missing-count').textContent = '(' + missing.length + ')';
    chips('matched', matched, false);
    chips('missing', missing, true);
    const advice = [];
    if (!totalTerms) advice.push('Use a job description with specific skills and responsibilities.');
    else if (missing.length) advice.push('Review missing terms. Include them only where they accurately describe your experience.');
    else advice.push('Your resume covers all identified terms. Check that your examples demonstrate them clearly.');
    advice.push('Add specific achievements and measurable outcomes where available.');
    $('advice-list').replaceChildren();
    advice.forEach(line => {
      const item = document.createElement('li');
      item.textContent = line;
      $('advice-list').append(item);
    });
  });
  $('download').addEventListener('click', () => {
    if (!report) return;
    const list = terms => terms.map(term => term.label).join(', ') || 'None';
    const content = [
      'Resume Match Analyzer',
      'Keyword coverage: ' + (report.totalTerms ? report.score + '%' : 'Unavailable'),
      'Matched terms: ' + list(report.matched),
      'Missing terms: ' + list(report.missing),
      'This heuristic estimates keyword overlap, not hiring outcomes.'
    ].join('\n');
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'resume-match-report.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  invalidate();
})();
