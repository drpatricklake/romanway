// Capture the released papers before a subsequent catalogue is installed.
var BibliothecaHistory = (function () {
 const store = window.RomanWayPilot;
 const released = new Map(LADDER.map(row => [row.id, {
  title: row.title, lines: row.lines.slice(), set: NLESETS[row.id], revision: bibliothecaQuizRevision(NLESETS[row.id])
 }]));

 function revision(id) {
  const set = NLESETS[id];
  return set && bibliothecaQuizRevision(set);
 }

 function reconcile(id) {
  if (!released.has(id)) return;
  const earlier = released.get(id);
  const current = revision(id);
  if (!current || earlier.revision === current || S.biblio?.revision?.[id] === current) return;
  store.reconcileReading(S, id, earlier, current, nleItems(earlier.set));
 }

 function earlierWork(id) {
  return S.biblio?.history?.[id] || [];
 }

 function previousPass(id) {
  reconcile(id);
  const records = earlierWork(id);
  const lesson = /^gt(\d+)$/.exec(id)?.[1];
  if (!lesson || !records.length) return false;
  return Boolean(S.forum?.gp?.[lesson] || S.forum?.mon?.['m'+lesson] ||
    records.some(work => work.gatePassed));
 }

 function holdGateReward(id) {
  return previousPass(id) || earlierWork(id).some(work => !work.revision && work.quiz?.done);
 }

 function history(id) {
  reconcile(id);
  const records = earlierWork(id);
  if (!records.length) return '';
  const paper = released.get(id);
  return records.map(work => {
   const identified = work.revision === paper?.revision;
   const score = identified && work.score != null
    ? '<p>Recorded score: '+work.score+' / '+work.total+'</p>' : '';
   const passage = identified || (work.translation && work.paperHint === paper?.revision)
    ? '<p>'+paper.set.parts.flatMap(part => part.passage?.lines || []).map(esc).join('<br>')+'</p>' : '';
   const answers = identified && work.quiz
    ? '<ol>'+nleItems(paper.set).map((question, index) => {
      const choice = question.o[work.quiz.ans?.[index]];
      return '<li>'+question.q+(choice === undefined ? '' : ' <strong>'+esc(choice)+'</strong>')+'</li>';
     }).join('')+'</ol>' : '';
   const translation = work.translation
    ? '<p class="note">'+(work.submitted ? 'Submitted translation' : 'Translation draft')+'</p><p class="bb-history-text">'+esc(work.translation)+'</p>' : '';
   return '<details class="panel"><summary>Earlier work'+(identified ? ' · '+esc(paper.title) : '')+
    '</summary>'+(identified ? '' : '<p>The assessment version needs review.</p>')+score+passage+translation+answers+'</details>';
  }).join('');
 }
 return {revision, reconcile, previousPass, holdGateReward, history,
  originalPaper: id => released.get(id),
  originalRevision: id => released.get(id)?.revision};
})();

var bibliographyQuizState = nleState;
nleState = function(id) {
 BibliothecaHistory.reconcile(id);
 return bibliographyQuizState(id);
};
