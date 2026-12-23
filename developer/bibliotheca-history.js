// Capture the released papers before a subsequent catalogue is installed.
var BibliothecaHistory = (function () {
 const store = window.RomanWayPilot;
 const released = new Map(LADDER.map(row => [row.id, {
  title: row.title, lines: row.lines.slice(), set: NLESETS[row.id], revision: bibliothecaQuizRevision(NLESETS[row.id])
 }]));

 const previous = new Map();
 function remember(row) {
  // A reading can be revised in more than one release. Keep each paper
  // with its own item order so old answer indices stay meaningful.
  if (!previous.has(row.id)) previous.set(row.id,[]);
  previous.get(row.id).unshift({title:row.title,lines:row.lines.slice(),set:NLESETS[row.id],revision:revision(row.id)});
 }
 function paper(id, version) {
  const original=released.get(id);
  if (!version || version===original?.revision) return original;
  return previous.get(id)?.find(entry=>entry.revision===version);
 }

 function revision(id) {
  const set = NLESETS[id];
  return set && bibliothecaQuizRevision(set);
 }

 function reconcile(id) {
  const current = revision(id);
  const quizVersion=S.nle?.[id]?.revision;
  const version=quizVersion && quizVersion!==current ? quizVersion :
   S.biblio?.translationRevision?.[id] || S.biblio?.revision?.[id];
  const earlier=paper(id,version) || released.get(id);
  if (!earlier) return;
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
  return records.map(work => {
   const prior=paper(id,work.revision || work.translationRevision || work.paperHint);
   const identified = Boolean(prior && work.revision === prior.revision);
   const score = identified && work.score != null
    ? '<p>Recorded score: '+work.score+' / '+work.total+'</p>' : '';
   const passage = identified || (prior && work.translation && work.paperHint === prior.revision)
    ? '<p>'+prior.set.parts.flatMap(part => part.passage?.lines || []).map(esc).join('<br>')+'</p>' : '';
   const answers = identified && work.quiz
    ? '<ol>'+nleItems(prior.set).map((question, index) => {
      const choice = question.o[work.quiz.ans?.[index]];
      return '<li>'+question.q+(choice === undefined ? '' : ' <strong>'+esc(choice)+'</strong>')+'</li>';
     }).join('')+'</ol>' : '';
   const translation = work.translation
    ? '<p class="note">'+(work.submitted ? 'Submitted translation' : 'Translation draft')+'</p><p class="bb-history-text">'+esc(work.translation)+'</p>' : '';
   return '<details class="panel"><summary>Earlier work'+(identified ? ' · '+esc(prior.title) : '')+
    '</summary>'+(identified ? '' : '<p>The assessment version needs review.</p>')+score+passage+translation+answers+'</details>';
  }).join('');
 }
 return {revision, reconcile, remember, paper, previousPaper: id=>previous.get(id)?.[0], previousPass, holdGateReward, history,
  originalPaper: id => released.get(id),
  originalRevision: id => released.get(id)?.revision};
})();

var bibliographyQuizState = nleState;
nleState = function(id) {
 BibliothecaHistory.reconcile(id);
 return bibliographyQuizState(id);
};
