// Local editorial preview. Keep the original question set, passage and translation
// together for any learner who already worked on that reading.
(function(rows){
 const versions=new Map(), gates=window.__bibReviewGates;
 delete window.__bibReviewGates;
 function legacy(row){
   const id=row.id, st=(S.nle||{})[id], b=S.biblio||{}, reads=S.reads||{};
   if(st && st.bibVersion===row.version)return false;
   return !!(st && (st.bibLegacy || st.done || Object.keys(st.ans||{}).length) ||
     (reads.tr||{})[id] || (b.tr||{})[id] || (b.read||{})[id] || (b.paid||{})[id]);
 }
 function bind(obj,key,row,oldValue,newValue){
   Object.defineProperty(obj,key,{enumerable:true,configurable:true,
     get(){return oldValue && legacy(row)?oldValue:newValue}});
 }
 if(LADDER.length!==52 || gates.length!==10)throw Error('Unexpected Bibliotheca baseline');
 for(const row of rows){
   const id=row.id, li=LADDER.findIndex(x=>x.id===id), ri=READINGS.findIndex(x=>x.id===id);
   if((li<0)!==['rs26','rs-manlius'].includes(id) || (li<0)!==(ri<0))
     throw Error('Unexpected legacy ID '+id);
   const old=NLESETS[id], rd={...row,kind:'ladder',lesson:ROMAN[row.L-1],
     author:'orig',work:'ladder',cite:row.sub,noIntro:true,gloss:{}};
   const items=row.q.map(([c,q,...rest])=>({c,q,o:rest.slice(0,4),a:0,e:rest[4],lines:rest[5],id:rest[6]}));
   const set={title:'Questions: '+row.title,intro:'Answer the questions about the story, then check your answers.',
     rotate:true,parts:[{h:'Questions',passage:{title:row.title,sub:row.sub,lines:row.lines,gloss:[]},items}]};
   nleItems(set);
   versions.set(id,{row,old,set});
   if(li<0){LADDER.push(row);READINGS.push(rd)}
   else {
     bind(LADDER,li,row,LADDER[li],row);
     bind(READINGS,ri,row,READINGS[ri],rd);
   }
   bind(NLESETS,id,row,old,set);
   const g=gates.find(x=>x.id===id);
   if(g){
     if(g.n!==row.L)throw Error('Gate moved '+id);
     for(const k of ['title','sub','lines','q','gloss'])bind(g,k,row,g[k],rd[k]);
     bind(g,'intro',row,g.intro,'');
   }
 }
 const previous=nleState;
 nleState=function(id){
   const x=versions.get(id);
   if(!x)return previous(id);
   // Bypass the general NLE auto-reset for worked baseline sets.
   if(x.old && legacy(x.row) && (S.nle||{})[id])return S.nle[id];
   const st=previous(id);
   if(NLESETS[id]===x.set)st.bibVersion=x.row.version;
   return st;
 };
 const redo=ACT["nle-redo"];
 ACT["nle-redo"]=function(t){
   const id=t.dataset.s,x=versions.get(id);
   if(x?.old && legacy(x.row))nleState(id).bibLegacy=true;
   return redo.apply(this,arguments);
 };
 function passage(rd){
   const help=rdState().help, core=!rd.id.startsWith('gt') && window.__bibCoreComplete(rd.L);
   const lines=rd.lines.map((line,i)=>{
     const tokens=Array.from(line.matchAll(/[\p{L}\p{M}]+/gu));
     let out='',at=0;
     if(help)for(const [n,a,b,gl,conditional] of rd.notes){
       if(n!==i+1 || conditional && core)continue;
       const left=tokens[a-1].index,right=tokens[b-1].index+tokens[b-1][0].length;
       out+=esc(line.slice(at,left))+'<button type="button" class="bib-note" data-act="bib-note" data-help="'+esc(gl)+'" aria-expanded="false">'+esc(line.slice(left,right))+'</button>';
       at=right;
     }
     return '<div class="ln"><span class="lnum">'+(i+1)+'</span><span class="ltxt">'+out+esc(line.slice(at))+'</span></div>';
   });
   return '<div class="ltext" translate="no">'+lines.join('')+'</div>';
 }
 ACT['bib-note']=function(t){
   const open=t.getAttribute('aria-expanded')==='true';
   t.setAttribute('aria-expanded',String(!open));
   if(open){t.nextElementSibling.remove();return}
   const note=document.createElement('span');
   note.className='callout';note.setAttribute('role','status');note.textContent=t.dataset.help;
   t.after(note);
 };
 const style=document.createElement('style');
 style.textContent='.bb-options .seg{display:flex;flex-wrap:wrap;max-width:100%}.bb-options .seg button{flex:1 1 9rem;white-space:normal}.bib-note{font:inherit;color:var(--acc);text-decoration:underline dotted;background:none;padding:0;border:0;cursor:pointer;max-width:100%;text-align:left;white-space:normal}.bib-note:focus-visible{outline:2px solid currentColor}';
 document.head.appendChild(style);
 const card=readingCard;
 readingCard=function(rd,opt){
   if(!rd.version)return card(rd,opt);
   nleState(rd.id);
   const intro=rd.paragraphs.map(p=>'<p>'+esc(p).replace(/\*([^*]+)\*/g,'<i>$1</i>')+'</p>').join('');
   return '<section class="rcard" id="rd-'+rd.id+'"><p class="note">'+esc(rd.sub)+'</p>'+intro+
     '<button class="btn ghost sm" data-act="help-toggle" aria-pressed="'+rdState().help+'">'+(rdState().help?'Help is on':'Read without help')+'</button>'+
     passage(rd)+(opt&&opt.translation===false?'':translateBox(rd))+'</section>';
 };
})(/*ROWS*/);
