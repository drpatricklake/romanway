// Full Codex only. Each row is an APX.G index, lesson, existing training tab and scope.
var codexDrills = CODEX_DRILLS;
function codexPracticeOptions(section) {
  var ci = window.__circus, api = window.__circusAPI;
  var options = {targets: [], next: null};
  if (!ci || !api || !window.__cxKeep[section] ||
      CP?.mode || (ci.view === 'race' && ci.race && !ci.race.done)) return options;
  var intro = window.__codexMap[section];
  codexDrills.forEach(function([article, lesson, tab, label]) {
    if (article !== section || !(lesson >= intro)) return;
    var drill = api.drillTabs(lesson).find(function(t) { return t[0] === tab });
    if (!drill) return;
    // A chiseled article can span many lessons. Show only the first missing prerequisite.
    var chiseled = S.codex?.ch?.[section];
    var required = chiseled ? lesson : intro;
    var notes = notesStatus('l' + required);
    if (!notes.t) return;
    if (notes.s !== 'done') {
      if (!options.next || required < options.next) options.next = required;
    } else if (chiseled) {
      options.targets.push({lesson, tab, label, title: drill[1]});
    }
  });
  return options;
}

function codexPractice(section) {
  return codexTraining(section) + codexForms.offer(section);
}

function codexTraining(section) {
  var {targets, next} = codexPracticeOptions(section);
  var hint = next ? '<span class="codex-unlock">Complete the guided notes for Lesson ' +
    ROMAN[next-1] + ' to unlock ' + (targets.length ? 'more' : 'this') + ' practice.</span>' : '';
  if (!targets.length) return hint ?
    '<p class="note" style="margin:.6em 0"><b>Practice in the Circus</b><br>' + hint + '</p>' : '';
  return '<div class="panel" style="margin:.6em 0;padding:.75em">' +
    '<b>Practice in the Circus</b>' +
    '<p class="note" style="margin:.25em 0">Your first submission counts toward accuracy. Completed drills open for review.</p>' +
    targets.map(function(d) {
      return '<button type="button" class="btn sm ghost" style="display:block;margin-top:.5em;white-space:normal;text-align:left" ' +
        'data-act="codex-train" data-section="' + section + '" data-tab="' + esc(d.tab) + '">' +
        'Lesson ' + ROMAN[d.lesson-1] + ' · ' + esc(d.title) + ' · ' + esc(d.label) + '</button>';
    }).join('') + (hint ? '<p class="note" style="margin:.5em 0 0">' + hint + '</p>' : '') + '</div>';
}

var beforeCodexPractice = labActs;
labActs = function(A) {
  beforeCodexPractice(A);
  codexForms.install(A);
  A['codex-train'] = function(button) {
    if (V.screen !== 'appendix') return;
    var section = Number(button.dataset.section);
    var target = codexPracticeOptions(section).targets.find(function(d) { return d.tab === button.dataset.tab });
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
