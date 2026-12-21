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
  const questions = new Map(row.questions.map(q=>[q.candidateId,q]));
  // ladderAdd expects the key first and rotates the displayed options once.
  const q = row.questionOrder.map(id=>{
   const item = questions.get(id);
   return [item.category,item.prompt,item.options[item.correctIndex],
    ...item.options.filter((option,i)=>i!==item.correctIndex),item.explanation];
  });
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
 return esc(text).replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g,
  '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>').replace(/\*([^*]+)\*/g,'<i>$1</i>');
}

function scrollCard(row, options) {
 BibliothecaHistory.reconcile(row.id);
 const state = rdState();
 const testing = options.quiz && !nleState(row.id).done;
 const hidden = new Set(testing ? row.questions.flatMap(q=>q.withhold.map(span=>span.join('-'))) : []);
 const lines = row.lines.map((line,index)=>{
  const tokens = [...line.matchAll(/\p{L}+/gu)];
  // Only wrap gaps between reviewed spans. Never re-enable a masked phrase.
  const gap=text=>state.help ? text.replace(/&(?:amp|lt|gt|quot|#39);|\p{L}+/gu,word=>word.startsWith("&") ? word :
   '<button type="button" class="gw scroll-word" data-act="scroll-word">'+word+'</button>') : text;
  let end=0, html='';
  if (state.help) for (const annotation of row.annotations) {
   if (annotation.line!==index+1) continue;
   const key=[annotation.line,annotation.start,annotation.end].join('-');
   const start=tokens[annotation.start-1].index;
   const last=tokens[annotation.end-1], stop=last.index+last[0].length;
   html+=gap(esc(line.slice(end,start)));
   if (hidden.has(key)) {
    html+=esc(line.slice(start,stop));
    end=stop;
    continue;
   }
   const style=['Extra','On demand','Fallback'].includes(annotation.mode)?'lx':'bk';
   html+='<button type="button" class="gw '+style+'" data-act="scroll-gloss" data-span="'+key+'">'+esc(line.slice(start,stop))+'</button>';
   end=stop;
  }
  return '<div class="ln"><span class="lnum">'+(index+1)+'</span><span class="ltxt">'+html+gap(esc(line.slice(end)))+'</span></div>';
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

// Restrict supplemental forms to the reader. Keep lesson entries authoritative.
const scrollDictionary = /* SCROLL DICTIONARY */ null;
function scrollEntry(id,word) {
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
 for (const word of button.textContent.match(/\p{L}+/gu)||[]) {
  const entry=scrollEntry(id,word);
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
