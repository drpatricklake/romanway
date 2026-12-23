// Earlier papers use their own answer and translation records. Look up the
// assigned revision again on each action, including after roster changes.
var EarlierReading = (function () {
 function context() {
  const selected = V.bibliothecaPastAssignment;
  if (!selected || V.screen !== 'biblioteca' || !S.user) return;
  const assignment = pilotAssignments().find(item => item.kind === 'reading' &&
   item.id === selected.id && item.targetId === selected.targetId &&
   item.readingRevision === selected.readingRevision && item.readingTask === selected.readingTask);
  if (!assignment) return;
  const id = assignment.targetId;
  const paper = BibliothecaHistory.paper(id, assignment.readingRevision);
  if (!paper || (assignment.readingRevision || paper.revision) !== paper.revision ||
      BibliothecaHistory.revision(id) === paper.revision) return;

  BibliothecaHistory.reconcile(id);
  const records = S.biblio?.history?.[id] || [];
  const quizWork = records.find(record => record.revision === paper.revision);
  const translationWork = records.find(record => record.translationRevision === paper.revision);
  const uncertain = records.some(record =>
    (!record.revision && (record.quiz?.done || Object.keys(record.quiz?.ans || {}).length)) ||
    (!record.translationRevision && (record.translation || record.submitted)));
  const task = assignment.readingTask || CP.settings.biblioteca.task;
  const words = paper.lines.join(' ').trim().split(/\s+/).length;
  return {assignment, id, paper, quizWork, translationWork, uncertain, task, minimum:Math.max(8, Math.round(words * 0.4))};
 }

 function editable(ctx, field) {
  const other = field==='revision' ? ctx.translationWork : ctx.quizWork;
  const current = field==='revision' ? ctx.quizWork : ctx.translationWork;
  if (current) return current;
  if (other && !other[field]) {
   other[field] = ctx.paper.revision;
   return other;
  }
  const biblio = S.biblio ||= {};
  const history = biblio.history ||= {};
  const work = {[field]:ctx.paper.revision};
  (history[ctx.id] ||= []).push(work);
  return work;
 }

 function screen() {
  const ctx = context();
  const back = '<main class="wrap"><button class="btn ghost" data-act="open-biblioteca">Bibliothēca</button>';
  if (!ctx) return back+'<p>This assignment is unavailable. Check with your teacher.</p></main>';
  const {assignment, id, paper, quizWork, translationWork, uncertain, task, minimum} = ctx;
  const status = RomanWayPilot.assignmentStatus(S, assignment, readingAssignmentRegistry());
  let html = back+'<h1>'+esc(paper.title)+'</h1><p>Earlier assignment · '+esc(status)+'</p>';
  if (uncertain) return html+'<p>Ask your teacher to confirm the version of your earlier work.</p>'+
    BibliothecaHistory.history(id)+'</main>';
  html += '<section class="panel lat">'+paper.lines.map(line=>'<p>'+esc(line)+'</p>').join('')+'</section>';
  if (task !== 'mc') {
   const translation = esc(translationWork?.translation || '');
   html += '<section class="panel"><h2>Your translation</h2>';
   if (translationWork?.submitted) {
    html += '<p class="note">Submitted</p><p class="bb-history-text">'+translation+'</p>';
   } else {
    html += '<label for="earlier-translation">Write at least '+minimum+' words.</label>'+
     '<textarea id="earlier-translation" rows="6" style="width:100%">'+translation+'</textarea>'+
     '<p role="status" id="earlier-feedback"></p>'+
     '<button class="btn" data-act="earlier-submit">Mark my translation finished</button>';
   }
   html += '</section>';
  }
  if (task !== 'tr') {
   html += renderQuizPaper(id, true, paper.set, quizWork?.quiz || {ans:{},done:false}, 'earlier');
  }
  return html+'</main>';
 }

 document.addEventListener('input', event => {
  if (event.target.id !== 'earlier-translation') return;
  const ctx = context();
  if (!ctx || ctx.uncertain || ctx.task === 'mc' || ctx.translationWork?.submitted) return;
  editable(ctx, 'translationRevision').translation = event.target.value;
  persist();
 });

 ACT['earlier-submit'] = function () {
  const ctx = context();
  if (!ctx || ctx.uncertain || ctx.task === 'mc' || ctx.translationWork?.submitted) return;
  const text = ctx.translationWork?.translation?.trim();
  if (!text || text.split(/\s+/).length < ctx.minimum) {
   document.getElementById('earlier-feedback').textContent = 'Please write at least '+ctx.minimum+' words.';
   return;
  }
  ctx.translationWork.submitted = Date.now();
  persist();
  render(true);
 };

 ACT['earlier-pick'] = function (button) {
  const ctx = context();
  if (!ctx || ctx.uncertain || ctx.task === 'tr' || ctx.quizWork?.quiz?.done || button.dataset.s !== ctx.id) return;
  const index = Number(button.dataset.i), choice = Number(button.dataset.v);
  if (!Number.isInteger(index) || !Number.isInteger(choice) ||
      nleItems(ctx.paper.set)[index]?.o[choice] === undefined) return;
  const work = editable(ctx, 'revision');
  const quiz = work.quiz ||= {ans:{},done:false,revision:ctx.paper.revision};
  quiz.ans[index] = choice;
  persist();
  render();
 };

 ACT['earlier-check'] = function (button) {
  const ctx = context();
  if (!ctx || ctx.uncertain || ctx.task === 'tr' || ctx.quizWork?.quiz?.done || button.dataset.s !== ctx.id) return;
  const work = editable(ctx, 'revision');
  const quiz = work.quiz ||= {ans:{},done:false,revision:ctx.paper.revision};
  const score = scoreQuizPaper(ctx.paper.set, quiz);
  quiz.done = true;
  work.score = score.ok;
  work.total = score.tot;
  work.gatePassed = /^gt\d+$/.test(ctx.id) && score.tot === 10 && score.ok >= 7;
  S.attempts.push({t:Date.now(),kind:'nle',ref:'nle:'+ctx.id,correct:score.ok,total:score.tot,
   cats:score.cats,nleRevision:ctx.paper.revision,questionIds:nleItems(ctx.paper.set).map(q=>q.id)});
  persist();
  render();
 };
 return {screen};
})();
