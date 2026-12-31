// Full Codex only. Each row is an APX.G index, lesson, existing training tab and scope.
var codexDrills = CODEX_DRILLS;
function codexTargets(section) {
  var ci = window.__circus, api = window.__circusAPI;
  if (!ci || !api || !window.__cxKeep[section] || !S.codex?.ch?.[section] ||
      CP?.mode || (ci.view === 'race' && ci.race && !ci.race.done)) return [];
  return codexDrills.flatMap(function([article, lesson, tab, label]) {
    if (article !== section || !(lesson >= window.__codexMap[article])) return [];
    // A chiseled article can span many lessons. Check each destination separately.
    var notes = notesStatus('l' + lesson);
    if (!notes.t || notes.s !== 'done') return [];
    var drill = api.drillTabs(lesson).find(function(t) { return t[0] === tab });
    return drill ? [{lesson, tab, label, title: drill[1]}] : [];
  });
}

function codexPractice(section) {
  var targets = codexTargets(section);
  if (!targets.length) return '';
  return '<div class="panel" style="margin:.6em 0;padding:.75em">' +
    '<b>Practice in the Circus</b>' +
    '<p class="note" style="margin:.25em 0">Your first submission counts toward accuracy. Completed drills open for review.</p>' +
    targets.map(function(d) {
      return '<button type="button" class="btn sm ghost" style="display:block;margin-top:.5em;white-space:normal;text-align:left" ' +
        'data-act="codex-train" data-section="' + section + '" data-tab="' + esc(d.tab) + '">' +
        'Lesson ' + ROMAN[d.lesson-1] + ' · ' + esc(d.title) + ' · ' + esc(d.label) + '</button>';
    }).join('') + '</div>';
}

var beforeCodexPractice = labActs;
labActs = function(A) {
  beforeCodexPractice(A);
  A['codex-train'] = function(button) {
    if (V.screen !== 'appendix') return;
    var section = Number(button.dataset.section);
    var target = codexTargets(section).find(function(d) { return d.tab === button.dataset.tab });
    if (!target) return;
    V.warn = false;
    A['cir-train']({dataset: {n: String(target.lesson), tab: target.tab}, codexOrigin: section});
  };
  A['codex-return'] = function() {
    var ci = window.__circus, run = ci.train;
    if (V.screen !== 'circus' || ci.view !== 'train' || !run?.codexOrigin) return;
    ci.train = null;
    ci.view = 'menu';
    A['open-appendix']();
    var button = document.querySelector('[data-act="codex-train"][data-section="' + run.codexOrigin + '"][data-tab="' + run.tab + '"]');
    if (button) {
      button.closest('details').open = true;
      button.focus({preventScroll:true});
      button.scrollIntoView({block:'center'});
    }
  };
};
