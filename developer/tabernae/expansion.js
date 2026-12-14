// Runs inside the existing avatar module. Inventory stays in the active learner's save.
const expansion = window.__tabernae = (function () {
  const catalog = __MARKET__;
  const config = __BINDINGS__;
  const {rules,rooms,details} = config;
  const local = typeof PUBLIC_PRACTICE !== 'undefined' && PUBLIC_PRACTICE;
  const path = '/assets/tabernae/';
  const items = new Map(catalog.items.map(i => [i.id,i]));
  const names = Object.fromEntries(rooms.map(r => [r.id,r.name]));
  Object.assign(names,{persona:'Persōna',arca:'Arca',merchant:'Taberna garī'});
  Object.assign(AT,config.AT);
  Object.assign(SH,config.SH);
  Object.assign(LATN,catalog.LATN);
  Object.assign(WLABEL,{neck:'Faction scarf',hand:'Held accessory'});
  for(const i of catalog.items){
    D.items.push(i);
    const rule=rules[i.id];
    if(rule.slot){
      WSLOT[i.id]=rule.slot;
      WD.items.push({id:i.id,slot:rule.slot,lesson:1,eligible_callings:[],
        art:path+config.wear[rule.slot==='neck'?0:1],cell:rule.cell});
    }
  }
  const colors={green:'Green',blue:'Blue',red:'Red',white:'White'};
  const validColor=c=>Object.hasOwn(colors,c);
  const assigned=()=>!local && validColor(CLOUD.member?.faction) ? CLOUD.member.faction : null;
  const canChoose=()=>local || (!assigned() && CLOUD.classInfo?.circus?.assign==='choice');
  function faction(){
    return assigned() || (canChoose() && validColor(S.av?.circusChoice) ? S.av.circusChoice : null);
  }
  // Stop a second tab from silently replacing purchases or placements made here.
  // Classroom continues to use its existing cloud revision and conflict checks.
  let staleKey=null;
  window.addEventListener('storage',event=>{
    if(event.key!==LS || !S.user || event.oldValue===event.newValue)return;
    const snapshot=raw=>{
      const value=JSON.parse(raw);
      const state=local?value?.progress:value;
      return JSON.stringify([state?.av,state?.forum?.coins,state?.glirariumSolved]);
    };
    try{if(snapshot(event.oldValue)===snapshot(event.newValue))return}catch{}
    staleKey=LS;
    if(document.getElementById('te-stale'))return;
    const warning=document.createElement('div');
    warning.id='te-stale';warning.className='alert';warning.setAttribute('role','alert');
    warning.textContent='Your saved progress changed in another tab. Saving here is paused. Copy any unfinished work and reload this page before continuing.';
    document.body.insertBefore(warning,$app);
  });
  const stale=()=>staleKey===LS;
  const writable=()=>!stale() && !!S.user && CLOUD.ready && !CLOUD.conflict;
  // A boxed XVIII.2 puzzle used to occupy w182 in Classroom and was bundled
  // with the house in Forum. Split submitted fields once, using the stored
  // results. Never grade draft answers or run the submission/reward handlers.
  function reconcileCuisine(state){
    const house=state?.ws?.w182, original=house?.sub;
    if(!original?.res?.fn2 || house.cuisineSeparated)return;
    const entries=Object.entries(original.res);
    const puzzleKey=k=>/^(cl[0-9]+|fn[123])$/.test(k);
    const puzzle=entries.filter(([key])=>puzzleKey(key));
    const home=entries.filter(([key])=>key.startsWith('h18'));
    // Leave unfamiliar or incomplete records available for individual review.
    const expected=Array.from({length:12},(_,i)=>'cl'+i).concat('fn1','fn2','fn3');
    if(!expected.every(id=>Object.hasOwn(original.res,id)) ||
        puzzle.length!==15 || (home.length!==0 && home.length!==18) ||
        entries.length!==home.length+puzzle.length ||
        !entries.every(([,r])=>['ok','bad'].includes(r?.state)))return;
    const subset=fields=>({...original,res:Object.fromEntries(fields),total:fields.length,
      correct:fields.filter(([,r])=>r.state==='ok').length});
    house.priorCuisine ||= original;
    const puzzleAnswers={}, houseAnswers={};
    for(const [key,value] of Object.entries(house.vals||{})){
      (puzzleKey(key)?puzzleAnswers:houseAnswers)[key]=value;
    }
    house.priorCuisineAnswers=puzzleAnswers;
    house.vals=houseAnswers;
    const target=state.ws.w183;
    // Forum's house form also contained prefilled puzzle letters. Those alone
    // do not establish a second submission.
    const boxes=wsById('w183')?.items.find(i=>i.custom==='boxes');
    const entered=[...(boxes?.rows||[]), ...(boxes?.finals||[])].some(field=>
      Array.from(String(puzzleAnswers[field.id]||'')).some((ch,i)=>ch.trim()&&!field.pre?.[i+1]));
    if(!target?.sub && (!home.length || entered || puzzle.some(([,r])=>r.state==='ok'))){
      const record=state.ws.w183 ||= {};
      record.vals={...puzzleAnswers,...record.vals};
      record.sub=subset(puzzle);
    }
    // Preserve existing house answers, including free text. All-blank house
    // fields in a combined record are not a separate house submission.
    const attempted=home.some(([,r])=>r.state==='ok'||r.empty===false) ||
      Object.entries(houseAnswers).some(([k,v])=>k.startsWith('h18')&&String(v||'').trim());
    if(home.length && attempted)house.sub=subset(home);
    else delete house.sub;
    house.cuisineSeparated=true;
  }
  function restore(){
    remember();
    reconcileCuisine(S);
    const a=S.av;
    if(!a?.owned || !a.worn)return;
    // An old or imported save can contain a dangling slot or an obsolete room.
    for(const slot of ['neck','hand']){
      const id=a.worn[slot];
      if(id && (!a.owned[id]||!items.has(id)||rules[id].slot!==slot))delete a.worn[slot];
    }
    if(a.placements)for(const id of Object.keys(a.placements)){
      if(items.has(id)&&(!a.owned[id]||where(a,id)!==a.placements[id]||a.placements[id]==='persona'))delete a.placements[id];
    }
  }
  function solved(){
    return S.ws?.w182?.priorCuisine?.res?.fn2?.state==='ok' || ['w183','w182'].some(id=>S.ws?.[id]?.sub?.res?.fn2?.state==='ok');
  }
  function remember(){
    if(solved()) S.glirariumSolved=true;
  }
  // A draft can help the learner resume, but only a graded clue grants access.
  function recoverDraft(){
    const old=S.ws?.w182?.vals;
    if(!old || S.ws.w183?.sub || S.ws.w183?.puzzleRecovered)return;
    if(!Object.keys(old).some(k=>/^(cl[0-9]+|fn[123])$/.test(k)))return;
    const draft=S.ws.w183 ||= {};
    draft.vals ||= {};
    for(const [key,value] of Object.entries(old)){
      if(/^(cl[0-9]+|fn[123])$/.test(key) && typeof value==='string' && !(key in draft.vals))
        draft.vals[key]=value;
    }
    draft.puzzleRecovered=true;
  }
  function eligible(i){
    if(!items.has(i.id))return done(i.n);
    switch(rules[i.id].gate){
      case 'arena':return Number.isInteger(S.arena?.w)&&S.arena.w>0;
      case 'clue':return S.glirariumSolved===true||solved();
      case 'faction':return !!faction();
      case 'lesson':return done(i.n);
      default:return false;
    }
  }
  function lock(i){
    return {clue:'Solve the Glirarium clue on XVIII.2',arena:'Win your first Arena match',
      faction:'Join a Circus faction'}[rules[i.id].gate] || 'Complete Lesson '+ROMAN[i.n-1];
  }
  function button(action,id,text,attrs='',cls='btn ghost sm'){
    return '<button type="button" class="'+cls+'" data-act="te-'+action+'" data-id="'+esc(id)+'" '+attrs+'>'+esc(text)+'</button>';
  }
  function icon(id){
    return '<img class="te-icon" src="'+SH[AT['shop_'+id][0]].u+'" alt="'+esc(rules[id].alt)+'">';
  }
  function prompt(){
    const selected=faction();
    if(!S.av?.done)return '';
    if(!canChoose())return '<p class="note">'+(selected?'Assigned Circus faction · '+colors[selected]:'Your teacher can assign a Circus faction or enable learner choice.')+'</p>';
    return '<details class="te-enroll"><summary>Circus faction · '+(selected?colors[selected]:'Choose a faction')+'</summary>'+
      '<p class="note">Choose any faction to unlock all four scarves. Wearing one never changes your team.</p>'+
      Object.keys(colors).map(c=>button('join',c,colors[c],'aria-pressed="'+(c===selected)+'"')).join(' ')+'</details>';
  }
  function where(a,id){
    const r=rules[id];
    if(r.slot && a.worn[r.slot]===id)return 'persona';
    const room=a.placements?.[id];
    if(id==='garum_amphora'&&room==='merchant'&&a.owned.C29)return room;
    return room!=='persona' && r.destinations.includes(room)?room:'arca';
  }
  function destinations(a,id){
    const list=rules[id].destinations;
    return id==='garum_amphora' && a.owned.C29 ? [...list,'merchant'] : list;
  }
  function move(id,dest){
    const a=A();
    if(!writable()||!a.done||!a.owned[id]||!items.has(id))return false;
    const r=rules[id];
    if(dest!=='arca'&&!destinations(a,id).includes(dest))return false;
    if(dest==='persona'&&!canWearItem(a,items.get(id)))return false;
    const placements=a.placements ||= {};
    delete placements[id];
    if(r.slot&&a.worn[r.slot]===id)delete a.worn[r.slot];
    if(dest==='persona')a.worn[r.slot]=id;
    else if(dest!=='arca')placements[id]=dest;
    persist();
    return true;
  }
  function room(rid){
    const r=rooms.find(r=>r.id===rid);
    if(!r)return '';
    const a=S.av;
    let layers='',controls='';
    for(const i of catalog.items){
      if(!a?.done||!a.owned?.[i.id]||where(a,i.id)!==rid)continue;
      const layer=r.items.find(t=>t.id===i.id);
      const [x,y,x2,y2]=layer?layer.box:config.alternate[rid][i.id];
      const rect='left:'+100*x/r.width+'%;top:'+100*y/r.height+'%;width:'+100*(x2-x)/r.width+'%;height:'+100*(y2-y)/r.height+'%';
      if(layer)layers+='<img src="'+path+layer.layer+'" alt="">';
      else{
        const [l,t,w,h]=i.id==='defixio_lead_tablet'?[75,177,477,251]:[100,26,406,591];
        layers+='<span class="te-alt" style="'+rect+'"><img src="'+SH[AT['shop_'+i.id][0]].u+
          '" alt="" style="left:'+(-100*l/w)+'%;top:'+(-100*t/h)+'%;width:'+62700/w+'%;height:'+62700/h+'%"></span>';
      }
      controls+=button('inspect',i.id,'','aria-label="'+esc(latn(i)+' · '+i.fam)+'" title="'+esc(i.fam)+'" style="'+rect+'"','te-hit');
    }
    return '<div class="te-room" aria-label="'+r.name+'" role="group"><img src="'+path+r.background+
      '" alt="'+r.name+'">'+layers+controls+'</div>';
  }
  function detail(i,a){
    const id=i.id, n=V.teFrame||0, src=details[id], r=rules[id],loc=where(a,id);
    const image=(file,alt)=>'<img src="'+path+file+'" alt="'+esc(alt)+'">';
    let art=icon(id),more='',labels=[],tools='';
    if(id==='roman_dodecahedron'){
      art=image(src[n],'Dodecahedron at '+n*15+' degrees');
      tools=button('frame',id,'Turn left','data-frame="'+((n+23)%24)+'"')+' <span aria-live="polite">'+n*15+'°</span> '+
        button('frame',id,'Turn right','data-frame="'+((n+1)%24)+'"');
    }
    if(id==='roman_multitool'){
      labels=['Open','Partly open','Closed'];
      if(n)art='<span role="img" aria-label="'+labels[n]+'" class="te-fold" style="background-image:url('+path+src[0]+');background-position:center '+(n===1?'bottom':'top')+'"></span>';
    }
    if(id==='glirarium')labels=['Closed','Look inside'];
    if(id==='sacred_chickens')labels=['Pecking','Refusing grain','Asleep'];
    if(id==='defixio_lead_tablet'){
      labels=['Folded','Unfolded'];
      more='<p>Classroom adaptation</p><p class="lat">'+config.inscription+'</p><p>To the goddess Sulis. May whoever stole my cloak return it.</p>'+
        (done(46)?'<p>'+esc(config.grammar)+'</p>':'<p class="note">Grammar opens after XLVI.</p>');
    }
    if(id==='poppaeanum'&&a.owned['vesta-donkey']){
      labels=['Jar','With Vesta’s donkey'];
      if(n)art=sp('cp_vesta-donkey','te-donkey')+image(src[0],'Milk pail beside Vesta’s donkey');
    }else if(n&&labels.length&&id!=='roman_multitool')art=image(src[n-1],labels[n]+' · '+i.fam);
    if(labels.length) tools=labels.map((label,f)=>button('frame',id,label,'data-frame="'+f+'" aria-pressed="'+(f===n)+'"')).join(' ');
    if(id==='egnatius_mouthwash'&&labReady())more=button('lab',id,'Egnatius in Sentence Lab · XXXVIII');
    const actions=destinations(a,id).filter(dest=>dest!==loc).map(dest=>button('place',id,dest==='persona'?
      (r.slot==='neck'?'Wear scarf':'Hold strigil'):(loc==='arca'?'Place in ':'Move to ')+names[dest],'data-dest="'+dest+'"','btn sm'));
    if(loc!=='arca')actions.push(button('place',id,'Return to Arca','data-dest="arca"'));
    const preview=loc==='merchant'?(a.worn.Setting==='C29'?scene(a):'<p class="note">Equip Taberna garī as your setting to see the amphora.</p>'):loc==='persona'?'<div class="avport wd">'+backdrop(a,stageOf(a).k)+personaFigure(a,'avdr')+'</div>':room(loc);
    const glint=['egnatius_mouthwash','bronze_strigil','gladiator_cup','poppaeanum'].includes(id);
    return '<section class="panel te-detail"><div><h2 id="te-title" tabindex="-1" class="lat">'+esc(latn(i))+'</h2><p>'+esc(i.fam)+' · '+i.p+' dēnāriī</p>'+
      '<div class="te-view'+(glint?' te-glint':'')+'">'+art+'</div><div class="te-row">'+tools+'</div><p>'+esc(i.note)+'</p>'+more+'</div>'+
      '<div><p role="status"><b>'+(loc==='arca'?'Stored in Arca':names[loc])+'</b></p>'+preview+'<div class="te-row">'+actions.join(' ')+'</div></div></section>';
  }
  function labReady(){
    return !!(S.opened?.[38] || done(37) || done(38))&&!!window.__rinfo?.(38)?.live&&!!LAB.LAL7;
  }
  function inventory(a){
    const own=catalog.items.filter(i=>a.owned[i.id]);
    const selected=own.find(i=>i.id===V.teId);
    let h='<div class="score"><h2>Arca</h2><span>'+bal()+' dēnāriī</span></div>';
    if(selected)h+=detail(selected,a);
    h+=button('market','','Tabernae · Market')+'<h3>Rēs · Expansion I</h3>';
    if(!own.length)h+='<p>Visit the market to collect items for your home.</p>';
    h+='<div class="te-grid">'+own.map(i=>'<button class="te-card" data-act="te-inspect" data-id="'+i.id+'" aria-pressed="'+(selected===i)+'">'+icon(i.id)+
      '<b class="lat">'+esc(latn(i))+'</b><span>'+esc(i.fam)+'</span><small>'+names[where(a,i.id)]+'</small></button>').join('')+'</div>';
    const legacy=D.items.filter(i=>a.owned[i.id]&&!items.has(i.id));
    if(legacy.length)h+='<details><summary>Other possessions · '+legacy.length+'</summary><ul>'+legacy.map(i=>'<li>'+esc(iname(i))+'</li>').join('')+'</ul></details>';
    return h;
  }
  function shelf(){
    if(!S.av?.done)return '';
    return '<div class="te-row">'+button('inspect','','Arca · My possessions')+'</div>';
  }
  function focus(action){
    const node=document.querySelector(action||'#te-title');
    if(node&&node.focus)node.focus({preventScroll:!!action});
  }
  function inspect(id){
    const a=A();
    if(!a.done||(id&&(!items.has(id)||!a.owned[id])))return;
    V.screen='avatar';V.avTab='arca';V.teId=id;V.teFrame=0;render(true);
    if(id)focus();else window.scrollTo(0,0);
  }
  function install(actions){
    actions['te-inspect']=t=>inspect(t.dataset.id);
    actions['te-market']=()=>actions['av-tab']({dataset:{t:'market'}});
    actions['te-place']=t=>{
      if(move(t.dataset.id,t.dataset.dest)){V.teId=t.dataset.id;V.teFrame=0;render(true);focus()}
    };
    actions['te-join']=t=>{
      if(!writable()||!A().done||!canChoose()||!validColor(t.dataset.id))return;
      A().circusChoice=t.dataset.id;persist();render(true);
    };
    actions['te-frame']=t=>{
      const id=t.dataset.id,n=Number(t.dataset.frame);
      if(id==='poppaeanum'&&!A().owned['vesta-donkey'])return;
      const max={roman_dodecahedron:24,roman_multitool:3,glirarium:2,sacred_chickens:3,defixio_lead_tablet:2,poppaeanum:2}[id];
      if(id!==V.teId||!items.has(id)||!A().owned[id]||!Number.isInteger(n)||!(n>=0&&n<max))return;
      const label=t.getAttribute?.('aria-pressed')==null?t.textContent:null;
      V.teFrame=n;render(true);
      if(label)Array.from(document.querySelectorAll('[data-act="te-frame"]')).find(b=>b.textContent===label)?.focus({preventScroll:true});
      else focus('[data-act="te-frame"][aria-pressed=true]');
    };
    actions['te-lab']=()=>{
      if(!A().owned.egnatius_mouthwash||!labReady())return;
      actions['open-lesson']({dataset:{l:'38'}});V.tab='xA';actions['lab-open']({dataset:{id:'LAL7'}});
    };
  }
  function auxiliary(id){
    const a=S.av;
    if(!a?.done||!a.owned?.[id]||!items.has(id))return '';
    return '<div class="te-row te-mini">'+icon(id)+button('inspect',id,latn(items.get(id))+' · Arca')+'</div>';
  }
  return {marketIcon:id=>icon(id).replace("te-icon","avitem-img te-market-icon"),eligible,lock,has:id=>items.has(id),room,inventory,inspect,shelf,faction,prompt,
    restore,reconcileCuisine,stale,writable,remember,recoverDraft,install,move,where,auxiliary};
})();
