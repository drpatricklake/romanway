function scrollQuestions(row) {
 const questions = new Map(row.questions.map(q=>[q.candidateId,q]));
 // ladderQuiz expects the key first and rotates the displayed options once.
 return row.questionOrder.map(id=>{
  const item = questions.get(id);
  return [item.category,item.prompt,item.options[item.correctIndex],
   ...item.options.filter((option,i)=>i!==item.correctIndex),item.explanation];
 });
}

// The released papers remain available through BibliothecaHistory.
function installScrolls(rows) {
 // Build legacy card entries while their original texts and glosses are available.
 const cards = allGloss();
 const prior = new Set(LADDER.map(row=>row.id));
 const gates = new Map(bibliographyGates.map(gate=>[gate.id,gate]));
 LADDER.length = 0;
 for (let i=READINGS.length-1; i>=0; --i) {
  if (prior.has(READINGS[i].id)) READINGS.splice(i,1);
 }
 for (const row of rows) {
  const q = scrollQuestions(row);
  const record = {...row,sub:row.source,gloss:{},lineGloss:[],q};
  if (row.gate) {
   const gate = gates.get(row.id);
   if (gate?.n !== row.L) throw Error('Gate lesson mismatch '+row.id);
   window.__rgates.GATE[row.L] = row.title.replace(/^Gate: /,'');
   Object.assign(gate,{title:row.title,lines:row.lines,intro:'',sub:row.source,gloss:{},lineGloss:[],q});
  }
  ladderAdd(record);
  for (const item of row.annotations) {
   const key=scrollKey(row,item);
   cards[key]={id:row.id,w:item.surface,src:row.title,
    g:[item.surface,'Line '+item.line,item.gloss,item.note||'']};
  }
  Object.assign(readingById(row.id),{scroll:row,lesson:ROMAN[row.L-1],context:row.source});
 }
}

// Keep the last published paper available for attempts and pinned assignments.
function reviseScrollAssessments(edits, orders={}) {
 for (const id of new Set([...Object.keys(edits),...Object.keys(orders)])) {
  const additions=edits[id] || [];
  const row = LADDER.find(reading=>reading.id===id);
  BibliothecaHistory.remember(row);
  const replacements = new Map(additions.map(item=>[item.candidateId,item]));
  // Replace whole questions so retired flags (e.g. background) disappear.
  row.questions = row.questions.map(item=>replacements.get(item.candidateId) || item);
  row.questionOrder = orders[id] || row.questionOrder;
  Object.assign(readingById(id).scroll,{questions:row.questions,questionOrder:row.questionOrder});
  row.q = scrollQuestions(row);
  NLESETS[id] = ladderQuiz(row);
  nleItems(NLESETS[id]);
 }
}

// Keep the earlier paper, then publish the corrected Latin and its new answer key.
function reviseScrollPassages(passages,context) {
 for(const [id,change] of Object.entries(passages)) {
  const row=LADDER.find(reading=>reading.id===id);
  if(row.lines[change.line-1]!==change.from) throw Error('Passage changed '+id);
  BibliothecaHistory.remember(row);
  row.lines=row.lines.slice();row.lines[change.line-1]=change.to;
  readingById(id).lines=row.lines;
  readingById(id).scroll.lines=row.lines;
  row.q=scrollQuestions(row);
  NLESETS[id]=ladderQuiz(row);
  nleItems(NLESETS[id]);
 }
 Object.assign(scrollContext,context);
}

// Archive one paper per changed quiz, including its original passage and title.
// Titles alone do not affect the revision or invalidate a saved score.
function publishCatalogue({catalogue,revisions,passages}) {
 const cards=allGloss();
 for (const {id,title,latinTitle,teaser} of catalogue) {
  const row=LADDER.find(r=>r.id===id), rd=readingById(id);
  const changes=revisions[id], passage=passages[id];
  if(changes || passage) BibliothecaHistory.remember(row);
  if(passage) {
   if(row.lines[passage.line-1]!==passage.from) throw Error('Unexpected passage '+id);
   row.lines=row.lines.slice();
   row.lines[passage.line-1]=passage.to;
  }
  if(changes) {
   const byCandidate=new Map(changes.map(q=>[q.candidateId,q]));
   row.questions=row.questions.map(q=>byCandidate.get(q.candidateId)||q);
   row.q=scrollQuestions(row);
  }
  const fields={title,latinTitle,teaser,lines:row.lines};
  Object.assign(row,fields);
  Object.assign(rd,fields);
  Object.assign(rd.scroll,fields,{questions:row.questions});
  for(const item of row.annotations) cards[scrollKey(row,item)].src=title;
  if(row.gate) {
   const gate=bibliographyGates.find(g=>g.id===id);
   Object.assign(gate,fields,{q:row.q});
   window.__rgates.GATE[row.L]=title.replace(/^Gate: /,'');
  }
  if(changes || passage || NLESETS[id].title!=='Questions: '+title) {
   NLESETS[id]=ladderQuiz(row);
   nleItems(NLESETS[id]);
  }
 }
}

function scrollHeading(row) {
 return '<span lang="la" translate="no" class="lat">'+esc(row.latinTitle)+'</span> · '+esc(row.title);
}

function scrollTeaser(row) {
 return '<p class="scroll-teaser" style="max-width:58ch;margin:.35em 0">'+esc(row.teaser)+'</p>';
}

// Pin card identity to the reviewed corpus and occurrence, including repeated forms.
function scrollKey(row, item) {
 return 'bib-a7d1c0e1-'+row.id+':'+[item.line,item.start,item.end].join('-');
}

function scrollLookups(row, state, hidden) {
 const entries=[];
 for (const item of row.annotations) {
  const key=scrollKey(row,item);
  if (!state.looked[key] || hidden.has(key.split(':')[1])) continue;
  const add = S.cards['r:'+key] ? '' :
   ' <button class="link" data-act="gloss-add" data-key="'+esc(key)+'">add to review</button>';
  entries.push('<li><span class="lat">'+esc(item.surface)+'</span> · '+esc(item.gloss)+add+'</li>');
 }
 return entries.length ? '<details class="sec"><summary>Words you looked up</summary><ul>'+entries.join('')+'</ul></details>' : '';
}

function scrollIntro(text) {
 // Match links and emphasis in one pass so markup cannot alter a link URL.
 return esc(text).replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g,
  (_,label,url,bold,italic)=>{
   if (url) return '<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+'</a>';
   return bold ? '<strong>'+bold+'</strong>' : '<i>'+italic+'</i>';
  });
}

function scrollCard(row, options) {
 BibliothecaHistory.reconcile(row.id);
 const state = rdState();
 const testing = options.quiz && !nleState(row.id).done;
 const hidden = new Set(testing ? row.questions.flatMap(q=>q.withhold.map(span=>span.join('-'))) : []);
 const lines = row.lines.map((line,index)=>{
  const tokens = [...line.matchAll(/\p{L}+/gu)];
  // Only wrap gaps between reviewed spans. Never re-enable a masked phrase.
  // The same one-based word offsets drive both gloss masks and dictionary help.
  function gap(start,stop) {
   if (!state.help) return esc(line.slice(start,stop));
   let result='',cursor=start;
   for (let i=0;i<tokens.length;i++) {
    const token=tokens[i];
    if (token.index>=stop) break;
    if (token.index<start) continue;
    result+=esc(line.slice(cursor,token.index));
    const word=esc(token[0]);
    result+=hidden.has([index+1,i+1,i+1].join('-')) ? word :
     '<button type="button" class="gw scroll-word" data-act="scroll-word" data-token="'+(i+1)+'">'+word+'</button>';
    cursor=token.index+token[0].length;
   }
   return result+esc(line.slice(cursor,stop));
  }
  let end=0, html='';
  if (state.help) for (const annotation of row.annotations) {
   if (annotation.line!==index+1) continue;
   const key=[annotation.line,annotation.start,annotation.end].join('-');
   const start=tokens[annotation.start-1].index;
   const last=tokens[annotation.end-1], stop=last.index+last[0].length;
   html+=gap(end,start);
   if (hidden.has(key)) {
    html+=esc(line.slice(start,stop));
    end=stop;
    continue;
   }
   const style=['Extra','On demand','Fallback'].includes(annotation.mode)?'lx':'bk';
   html+='<button type="button" class="gw '+style+'" data-act="scroll-gloss" data-span="'+key+'">'+esc(line.slice(start,stop))+'</button>';
   end=stop;
  }
  return '<div class="ln" data-line="'+(index+1)+'"><span class="lnum">'+(index+1)+'</span><span class="ltxt">'+html+gap(end,line.length)+'</span></div>';
 }).join('');
 const label = row.introStatus==='author-approved assembled' ? 'Introduction' : 'Introduction · draft';
 const intro = row.intro.map(p=>'<p>'+scrollIntro(p)+'</p>').join('');
 const id = row.id;
 const translation = options.translation ? '<div class="sec"><label class="wl" for="tr-'+id+'">Your translation</label>'+
  '<textarea class="fld" rows="5" id="tr-'+id+'" data-rd="'+id+'" data-trans="1">'+esc(state.tr[id]||'')+'</textarea></div>' : '';
 return '<section class="rcard scroll-reader" id="rd-'+id+'"><p class="note scroll-source">'+esc(row.source)+'</p>'+
  '<details class="sec"><summary>'+label+'</summary>'+intro+'</details>'+
  '<div class="score"><h3>Lesson '+ROMAN[row.L-1]+'</h3><button class="btn ghost sm" data-act="help-toggle" aria-pressed="'+state.help+'">'+
  (state.help?'Help is on':'Read without help')+'</button></div>'+
  '<div class="ltext" translate="no">'+lines+'</div><output class="scroll-help" role="status"></output>'+
  (state.help?'<div class="scroll-tools"><button type="button" class="btn sm" data-act="vocab-peek" aria-haspopup="dialog">Search vocabulary</button></div>':'')+
  (state.help?scrollLookups(row,state,hidden):'')+translation+'</section>'+(testing?'':BibliothecaHistory.history(id));
}

ACT['scroll-gloss'] = function(button) {
 const card=button.closest('.scroll-reader');
 if (!card || !button.isConnected || !rdState().help) return;
 const row=readingById(card.id.slice(3)).scroll;
 const item=row.annotations.find(a=>[a.line,a.start,a.end].join('-')===button.dataset.span);
 if (!item) return;
 const key=scrollKey(row,item), looked=rdState().looked;
 looked[key]=(looked[key]||0)+1;
 if(S.settings.autoAddLooked && looked[key]>=2 && !S.cards['r:'+key]) addReadCard(key);
 persist();
 const output=card.querySelector('output.scroll-help');
 output.textContent=item.gloss+(item.note?' '+item.note:'');
 showScrollEntry(button,output,true);
};

ACT['scroll-word'] = function(button) {
 const card=button.closest('.scroll-reader');
 if (!card || !button.isConnected || !rdState().help) return;
 const output=card.querySelector('output.scroll-help');
 output.replaceChildren();
 showScrollEntry(button,output,false);
};

// Only a matching occurrence in this reader takes precedence over the lesson dictionary.
const scrollDictionary = /* SCROLL DICTIONARY */ null;
const scrollContext = /* SCROLL CONTEXT */ null;
function scrollEntry(id,word,line,token) {
 const match=scrollContext[id+'.'+line+'.'+token];
 if (match && match[0]===word) return {src:'context',g:match.slice(1)};
 const existing=entryFor(id,word);
 if (existing) return existing;
 return Object.hasOwn(scrollDictionary,word) ? {src:'lex',g:scrollDictionary[word]} : null;
}

function showScrollEntry(button,output,contextual) {
 const id=button.closest('.scroll-reader').id.slice(3);
 const panel=document.createElement(contextual?'details':'div');
 if (contextual) {
  const summary=document.createElement('summary');
  summary.textContent='Dictionary';
  panel.append(summary);
 }
 const lineNumber=button.closest('.ln').dataset.line;
 let token=Number(button.dataset.token || button.dataset.span.split('-')[1]);
 for (const word of button.textContent.match(/\p{L}+/gu)||[]) {
  const entry=scrollEntry(id,word,lineNumber,token++);
  const line=document.createElement('div');
  line.textContent=word+' — '+(entry ? entry.g.filter(Boolean).join(' · ') : 'No dictionary entry yet. Try searching for the headword.');
  panel.append(line);
 }
 const close=document.createElement('button');
 close.type='button';
 close.className='link';
 close.textContent='Close';
 close.onclick=()=>{ output.replaceChildren(); button.focus({preventScroll:true}); };
 output.append(panel,close);
 button.closest('.ln').after(output);
 output.scrollIntoView({block:'nearest'});
}
