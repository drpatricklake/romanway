// Optional Codex work lives only in the current view. It has no lesson tab,
// exercise ref, saved draft, attempt, review queue, reward or Circus timer.
var codexForms = (function () {
  const sets = OPTIONAL_CODEX_SETS;
  const comparisonTable = ADVERB_REFERENCE;
  const route = 'codex-forms';

  function eligible(set) {
    if (!set || !window.__cxKeep[set.section]) return false;
    const ci = window.__circus;
    return !CP?.mode && !(ci?.view === 'race' && ci.race && !ci.race.done);
  }

  function unlocked(set) {
    if (!eligible(set) || !S.codex?.ch?.[set.section]) return false;
    const notes = notesStatus('l' + set.lesson);
    return notes.t > 0 && notes.s === 'done';
  }

  function offer(section) {
    const groups = sets.filter(set => set.section === section && eligible(set));
    if (!groups.length) return '';
    const shared = groups.length > 1;
    const heading = shared ? '<b>Optional practice · Third conjugation</b>' : '';
    return heading + groups.map(set => {
      const lesson = 'Lesson ' + ROMAN[set.lesson-1];
      const title = shared ? esc(set.title) : 'Practice';
      if (!unlocked(set)) {
        const articleLesson = window.__codexMap[section];
        const required = !S.codex?.ch?.[section] && articleLesson !== set.lesson
          ? 'Lessons ' + ROMAN[articleLesson-1] + ' and ' + ROMAN[set.lesson-1] : lesson;
        return '<p class="note"><b>' + title + '</b><br>Complete the guided notes for ' +
          required + ' to unlock this practice.</p>';
      }
      return '<p><button type="button" class="btn sm ghost" data-act="codex-forms-open" data-set="' + set.id +
        '">' + (shared ? lesson + ' · ' : '') + title + '</button> <span class="note">' +
        set.items.length + ' items · Optional and untimed</span></p>';
    }).join('');
  }

  function start(set, items = set.items, values = {}) {
    V.screen = route;
    V.codexForms = {set, items, values, results: null};
    render(true);
    document.getElementById('forms-heading')?.focus({preventScroll:true});
  }

  function feedback(row, result) {
    let label = result.ok ? 'Correct' : result.empty ? 'Unanswered' : 'Try again';
    if (result.state === 'macron') label = result.ok ? 'Accepted · Check the macrons' : 'Check the macrons';
    return '<div class="callout ' + (result.ok ? 'ok' : 'warn') + '" style="margin:.5em 0 0">' +
      '<b>' + label + '</b> · <span class="lat" lang="la">' + esc(row.answers.join(' / ')) +
      '</span><br>' + esc(row.feedback) + '</div>';
  }

  function screen() {
    const session = V.codexForms;
    if (!session || !unlocked(session.set)) {
      return '<main class="wrap"><button class="link" data-act="open-appendix">Back to the Codex</button></main>';
    }
    const {set, items, values, results} = session;
    const missed = results && items.filter(row => !results[row.id].ok);
    const back = '<button class="link" data-act="codex-forms-back">Back to the Codex</button>';
    const retry = '<button class="btn" data-act="codex-forms-retry">Retry missed forms</button>';
    let h = '<main class="wrap" style="max-width:46rem" id="forms-practice"><div class="crumb">' + back +
      ' · Lesson ' + ROMAN[set.lesson-1] + '</div><h1 id="forms-heading" tabindex="-1" style="font-size:1.9rem;margin:.3em 0">' +
      esc(set.title) + '</h1><p class="note">Practice · Untimed · No grades or rewards</p><p>' + esc(set.task) + '</p>';
    if (set.id === 'C') {
      h += '<details class="panel" style="margin-bottom:1em"><summary style="cursor:pointer">View the Lesson XXXIII adverb table</summary>' +
        '<p class="note">Scroll sideways to see all four columns.</p>' + comparisonTable + '</details>';
    }
    if (results) {
      h += '<div class="panel"><p tabindex="-1" id="forms-summary" role="status"><b>' +
        (items.length - missed.length) + ' of ' + items.length + ' correct this round.</b> ' +
        (missed.length ? 'Review the explanations below.' : 'All forms correct.') + '</p>' +
        (missed.length ? retry : back) + '</div>';
    } else {
      h += '<p class="note">Use the macron keys or type a vowel followed by a hyphen. Check shows answers and explanations.</p>';
    }
    items.forEach((row, i) => {
      const id = 'form-' + row.id;
      h += '<div class="sec" style="overflow-wrap:anywhere;margin-top:1em"><label for="' + id + '">' +
        '<span class="note">' + (i+1) + '. </span><span lang="la" class="lat" style="font-size:1.15rem">' +
        esc(row.prompt.replace('___','_____')) + '</span><br><i>' + esc(row.cue) + '</i></label>' +
        '<br><input type="text" class="fld lat-in" style="width:100%;max-width:18em;margin-top:.4em" id="' +
        id + '" data-form-item="' + row.id + '" data-lat="1" autocomplete="off" autocorrect="off" ' +
        'autocapitalize="off" spellcheck="false" value="' + esc(values[row.id] || '') + '"' +
        (results ? ' disabled>' + feedback(row,results[row.id]) : '>') + '</div>';
    });
    return h + '<div class="submitbar">' + (results ?
      (missed.length ? retry : '') + '<button class="btn ghost" data-act="codex-forms-again">Practice again</button>' :
      '<button class="btn" data-act="codex-forms-check">Check</button>') + back + '</div></main>';
  }

  function current() {
    const session = V.codexForms;
    return V.screen === route && session && unlocked(session.set) ? session : null;
  }

  function install(A) {
    A['codex-forms-open'] = function(button) {
      const set = sets.find(s => s.id === button.dataset.set);
      if (V.screen === 'appendix' && unlocked(set)) start(set);
    };
    A['codex-forms-check'] = function() {
      const session = current();
      if (!session || session.results) return;
      session.results = {};
      for (const row of session.items) {
        const result = gradeLatin(session.values[row.id], row.answers);
        // Some pairs require exact length. L05 excludes just the infinitive fugere.
        const exact = row.requireMacron || row.rejectUnmarked?.includes(nfc(session.values[row.id]));
        result.ok = exact ? result.state === 'ok' : !!credit(result);
        session.results[row.id] = result;
      }
      render(true);
      document.getElementById('forms-summary')?.focus({preventScroll:true});
    };
    A['codex-forms-retry'] = function() {
      const session = current();
      if (!session?.results) return;
      const missed = session.items.filter(row => !session.results[row.id].ok);
      const keep = {};
      for (const row of missed) {
        if (session.results[row.id].state === 'macron') keep[row.id] = session.values[row.id];
      }
      if (missed.length) start(session.set, missed, keep);
    };
    A['codex-forms-again'] = function() {
      const session = current();
      if (session?.results) start(session.set);
    };
    A['codex-forms-back'] = function() {
      if (V.screen !== route) return;
      const id = V.codexForms?.set.id;
      delete V.codexForms;
      A['open-appendix']();
      const button = document.querySelector('[data-act="codex-forms-open"][data-set="' + id + '"]');
      if (button) {
        button.closest('details').open = true;
        button.focus({preventScroll:true});
        button.scrollIntoView({block:'center'});
      }
    };
  }

  // Run after the app's vowel-hyphen conversion. No data-key or data-scope
  // attributes, so these inputs never enter the exercise draft handler.
  document.addEventListener('input', function(event) {
    const id = event.target.dataset?.formItem;
    if (id && V.screen === route && !V.codexForms.results) V.codexForms.values[id] = event.target.value;
  });
  return {offer, install, screen};
})();
