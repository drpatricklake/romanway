/* Public Practice civic home. Existing lesson and market actions own their state. */
(function(){
  if(!PUBLIC_PRACTICE)return;

  function button(action,label,extra){
    return '<button type="button" class="btn ghost" data-act="'+action+'"'+(extra||'')+'>'+label+'</button>';
  }
  function place(action,latin,english,icon,extra,caption){
    var label=icon+'<span class="fh-place-copy"><strong>'+latin+'</strong>'+
      (caption?'<span>'+esc(caption)+'</span>':'')+'</span>';
    return button(action,label,' title="'+esc(english)+'" aria-label="'+esc(latin+' ('+english+')')+'"'+(extra||''));
  }
  function art(key,cls){
    var asset=(window.__ART||{})[key];
    var src=asset?asset.u:(window.__ART4||{})[key];
    return src?'<img class="'+cls+'" src="'+src+'" alt="">':'';
  }
  function standing(){
    var xp=window.__xp,m=xp.compute(),rank=xp.RANKS[xp.rankOf(m)],signature=xp.signature();
    var title=S.av&&S.av.pres==='f'?rank.f:rank.m,coins=window.__fc.coins();
    return '<section class="fh-standing" aria-label="Your standing"><div class="fh-metrics">'+
      button('open-virtutes',art('rank_'+rank.id,'fh-rank-image')+
        '<span><strong>'+m.total+' Auctōritās (XP)</strong><small>'+esc(title)+'</small></span>',
        ' title="Rank and virtues"')+
      button('open-arca',window.__sp('ui_denarius','fh-rank-image')+
        '<span><strong>'+coins+' dēnāriī</strong><small>Arca</small></span>',' title="Open Arca in the Ātrium"')+
      '</div><details id="fh-virtue-panel" class="fh-virtue-panel"'+disclosure('fh-virtue-panel')+'><summary>Virtūtēs</summary>'+
      '<div class="fh-virtues" aria-label="Virtues">'+xp.VIR.map(function(v){
        var highlighted=signature===v.id;
        return '<details class="fh-virtue'+(highlighted?' fh-signature':'')+'"><summary aria-label="'+esc(v.n+' · '+m.v[v.id]+' XP'+
          (highlighted?' · signature virtue':''))+'" title="'+esc(v.en)+'">'+art('vir_'+v.id,'fh-virtue-image')+
          '<span>'+m.v[v.id]+'</span><span class="fh-virtue-name">'+esc(v.n)+'</span></summary>'+
          '<p><b>'+esc(v.n)+'</b> · '+esc(v.en)+'</p>'+(highlighted?
          '<p>The ring marks your Persōna’s signature virtue. Its XP unlocks its own honors. All six virtues count equally toward rank.</p>':'')+'</details>';
      }).join('')+'</div></details></section>';
  }
  function disclosure(id) {
    var previous=document.getElementById(id);
    return (previous?previous.open:window.matchMedia('(min-width: 780px)').matches)?' open':'';
  }
  function nextLesson(next) {
    if(!next)return '<div class="fh-lesson lc-next"><h2>Course complete</h2><button class="btn" data-act="open-road">Review the Via</button></div>';
    var m=next.model,era=stationOf(m.n),group=m.required.findIndex(function(g){return !g.done&&g.links.includes(m.next)});
    var resume=m.next?lessonTaskButton(m.next,m.n,next.label,'btn'):
      '<button class="btn" data-act="open-lesson" data-l="'+m.n+'">Open Lesson '+ROMAN[m.n-1]+'</button>';
    return '<section class="fh-lesson lc-next" aria-label="Continue your lesson"><div class="fh-lesson-meta">'+
      '<span class="fh-lesson-number">Lesson '+ROMAN[m.n-1]+'</span><span>'+m.done+' of '+m.total+' required parts complete</span></div>'+
      '<h2>'+esc(LESSONS[m.n-1])+'</h2>'+
      '<div class="fh-lesson-bar" role="progressbar" aria-label="Required lesson activities" aria-valuemin="0" aria-valuenow="'+m.done+'" aria-valuemax="'+m.total+'">'+
      m.required.map(function(g,i){return '<span'+(g.done?' class="is-done"':i===group?' class="is-next"':'')+'></span>'}).join('')+'</div>'+
      '<div class="fh-lesson-actions">'+resume+
      (era?'<span class="fh-lesson-era">'+esc(era.n)+'</span>':'')+'</div>'+
      '<details class="fh-checklist"><summary>Lesson checklist</summary>'+lessonRequiredItems(m)+'</details></section>';
  }
  function dailyPractice(){
    var saying=window.__civicForum.saying(),previous=document.getElementById('fh-dictum');
    return '<div class="fh-daily">'+
      place('open-palaestra','Palaestra','Daily practice',art('bg_circus','fh-place-art'),'','Daily practice')+
      '<details id="fh-dictum" class="fh-dictum"'+(previous&&previous.open?' open':'')+'>'+
      '<summary title="Saying of the day">Dictum diēī <span class="fh-dictum-preview">'+esc(saying.latin)+'</span></summary>'+
      saying.markup+'</details></div>';
  }
  function forumPlaces(){
    var m=window.__civicForum.monuments();
    return '<section class="fh-forum" aria-labelledby="fh-forum-title"><h2 id="fh-forum-title">Forum</h2>'+
      '<nav class="fh-places" aria-label="Forum places">'+
      place('forum-persona-tab','Persōna','Character',art('rank_tiro','fh-place-art'),' data-t="portrait"','Character')+
      place('open-tabernae','Tabernae','Market',window.__sp('st_market','fh-place-art'),'','Market')+
      place('open-domus','Domus','House',art('bg_atrium','fh-place-art'),' data-r="tablinum"','Household')+
      place('open-appendix','Codex','Grammar and vocabulary reference',art('bg_codex','fh-place-art'),'','Reference')+
      place('open-biblioteca','Bibliothēca','Library',art('bg_biblio','fh-place-art'),'','Library')+
      place('open-spectacula','Spectācula','Arena and Circus',art('bg_colosseum','fh-place-art'),'','Arena and Circus')+
      place('forum-monuments','Monumenta','Monuments',window.__sp('mon_m10','fh-place-art'),'',
        m.earned+' of '+m.total+' earned')+'</nav></section>';
  }
  function courseOverview(){
    var nodes=roadNodes(),stops=ROAD.concat(BYZ),first=nodes[0],last=nodes[nodes.length-1];
    var progress=lessonsDone(),position=roadPos(progress);
    function x(point){return 24+Math.round(552*(point.x-first.x)/(last.x-first.x))}
    function y(point){return 56+Math.round((point.y-120)*.49)}
    var road='M'+x(first)+' '+y(first),covered='';
    nodes.slice(1).forEach(function(end,i){
      var start=nodes[i],mid=(x(start)+x(end))/2;
      road+=' C'+mid+' '+y(start)+' '+mid+' '+y(end)+' '+x(end)+' '+y(end);
      if(position.x<=start.x)return;
      for(var step=0;step<=24;step++){
        var point=bez(start,end,step/24);
        if(point.x>=position.x)break;
        covered+=x(point)+','+y(point)+' ';
      }
    });
    if(covered)covered+=x(position)+','+y(position);
    var completed=0;
    for(var n=1;n<=57;n++){
      var lesson=window.__rinfo(n);
      if(lesson.total&&lesson.done>=lesson.total)completed++;
    }
    var stop=stops[position.si],selected=V.homeChapter??position.si,chapter=stops[selected];
    var chapterRange=!chapter.from?'End of the Via':chapter.from===chapter.to?'Lesson '+ROMAN[chapter.from-1]:
      'Lessons '+ROMAN[chapter.from-1]+'–'+ROMAN[chapter.to-1];
    return '<section class="panel fh-via" aria-labelledby="fh-via-title"><div class="fh-via-heading">'+
      '<div><h2 id="fh-via-title">Via</h2><p><strong>'+esc(stop.n)+'</strong> · '+completed+' of 57 lessons complete</p></div>'+
      place('open-road','Open Via','The Road','')+
      '</div><div class="fh-via-art"><svg class="fh-via-map" viewBox="0 0 600 106" role="img" aria-label="Road from the Prologue to Byzantium. You are at '+esc(stop.n)+'.">'+
      '<path class="fh-via-edge" d="'+road+'"/><path class="fh-via-track" d="'+road+'"/><path class="fh-via-paving" d="'+road+'"/>'+
      (covered?'<polyline class="fh-via-done" points="'+covered+'"/>':'')+
      nodes.map(function(node,i){
        return '<circle class="fh-via-stop'+(i===selected?' is-selected':'')+'" cx="'+x(node)+'" cy="'+y(node)+'" r="4"/>';
      }).join('')+
      '<circle class="fh-via-you" cx="'+x(position)+'" cy="'+y(position)+'" r="8"/></svg>'+
      '<div class="fh-via-pins" role="group" aria-label="Via chapters">'+nodes.map(function(node,i){
        var name=esc(stops[i].n);
        return '<button type="button" class="fh-via-pin" data-act="fh-chapter" data-i="'+i+'" aria-pressed="'+(i===selected)+'"'+
          (i===position.si?' aria-current="location"':'')+' aria-label="'+name+'" title="'+name+'" style="left:'+
          (100*x(node)/600).toFixed(2)+'%;top:'+(100*y(node)/106).toFixed(2)+'%"><span class="fh-pin-dot" aria-hidden="true">'+(i+1)+
          '</span><span class="fh-pin-name" aria-hidden="true">'+name+'</span></button>';
      }).join('')+'</div></div>'+
      '<div class="fh-via-endpoints"><span>Prologue</span><span>Byzantium</span></div>'+
      '<label class="fh-chapter-picker">Explore a chapter <select id="fh-chapter-picker">'+stops.map(function(era,i){
        return '<option value="'+i+'"'+(i===selected?' selected':'')+'>'+esc(era.n)+'</option>';
      }).join('')+'</select></label>'+
      '<div class="fh-chapter"><div><p class="fh-chapter-range">'+chapterRange+
      '</p><h3>'+esc(chapter.n)+'</h3><p>'+esc(chapter.blurb)+'</p></div>'+
      button('fh-chapter-open','View chapter',' data-i="'+selected+'"')+'</div></section>';
  }
  function courseView(legacy){
    var road=legacy.indexOf('<section class="panel journey" id="roadpanel"');
    var goals=legacy.indexOf('<div class="goals">',road);
    if(road<0||goals<0)return legacy;
    var roadEnd=legacy.lastIndexOf('</section>',goals)+'</section>'.length;
    var current=lessonContinuation();
    var controls='<div class="via-controls" role="group" aria-label="Road map navigation">'+
      button('via-pan','←',' data-d="-1" aria-label="Scroll road left"')+
      button('via-pan','→',' data-d="1" aria-label="Scroll road right"')+
      button('via-jump','Jump to current lesson',current?' data-l="'+current.model.n+'"':'')+'</div>'+
      '<div class="via-eras" role="group" aria-label="Road chapters">'+ROAD.concat(BYZ).map(function(stop,i){
        return button('road-sel',esc(stop.n),' data-i="'+i+'"');
      }).join('')+'</div>';
    return '<main class="wrap"><div class="crumb"><button class="link" data-act="home">Forum</button></div><h1>Via</h1>'+
      legacy.slice(road,roadEnd).replace('<div class="roadscroll"',controls+'<div class="roadscroll"')+legacy.slice(goals);
  }
  function palaestra(practice){
    var review=reviewCounts(),goal=goalStats();
    return '<main class="wrap narrow"><div class="crumb"><button class="link" data-act="home">Forum</button></div>'+
      '<h1>Palaestra</h1>'+practice+'<section class="panel"><h2>Daily review</h2><p>'+goal.n+' of '+goal.goal+' cards toward today’s goal'+
      (review.due?' · '+review.due+' due':'')+'</p><button class="btn" data-act="'+(review.due||review.newN?'rev-start':'rev-more')+'">Start review</button></section></main>';
  }
  var legacyHome=screenHome;
  screenHome=function(){
    var legacy=legacyHome().replace(/<p class="protonote">[\s\S]*?<\/p>/,'');
    if(V.screen==='via')return courseView(legacy);
    var practice=legacy.match(/<div class="alert" role="status">[\s\S]*?<\/div>/);
    if(V.screen==='palaestra')return palaestra(practice?practice[0]:'');
    var setup=legacy.match(/<section class="panel avbar cta">[\s\S]*?<\/section>/);
    var next=lessonContinuation();
    var awards=legacy.match(/<section class="panel (?:prestprompt|xppromo)"[^>]*>[\s\S]*?<\/section>/g)||[];
    var onboarding=setup?setup[0].replace(/<div class="avlinks">[\s\S]*?<\/div>/,'')
      .replace('Choose your calling','Choose your Persōna')
      .replace('your calling grows','your Persōna grows'):'';
    return '<main class="wrap fh">'+onboarding+
      '<section class="fh-hero" aria-labelledby="fh-title"><div class="fh-identity">'+
      '<p class="fh-date lat" aria-label="Roman date">'+esc(window.__civicForum.date())+'</p><h1 id="fh-title">Latin: The Roman Way</h1>'+
      (S.av&&S.av.done?'<p class="fh-greeting">Salvē, <button type="button" class="link" data-act="forum-persona-tab" data-t="portrait">'+esc(S.av.name)+'</button>.</p>':'')+
      '</div>'+(setup?'':nextLesson(next))+standing()+dailyPractice()+'</section>'+
      courseOverview()+awards.join('')+(practice?practice[0]:'')+forumPlaces()+'</main>';
  };

  ACT['open-road']=function(){V.screen='via';render(true)};
  function showChapter(i,selector){
    if(V.screen!=='home'||!Number.isInteger(i)||i<0||i>ROAD.length)return;
    V.homeChapter=i;
    render();
    var control=document.querySelector(selector);
    if(control)control.focus({preventScroll:true});
  }
  ACT['fh-chapter']=function(t){
    var i=Number(t.dataset.i);
    showChapter(i,'[data-act="fh-chapter"][data-i="'+i+'"]');
  };
  ACT['fh-chapter-open']=function(t){V.screen='via';ACT['road-sel'](t);window.scrollTo(0,0)};
  document.addEventListener('change',function(e){
    if(e.target.id==='fh-chapter-picker')showChapter(Number(e.target.value),'#fh-chapter-picker');
  });
  ACT['via-pan']=function(t){
    var road=document.getElementById('roadscroll');
    if(road)road.scrollLeft+=Number(t.dataset.d)*road.clientWidth*.8;
  };
  ACT['via-jump']=function(t){
    var lesson=Number(t.dataset.l),station=stationOf(lesson);
    if(station)V.roadSel=ROAD.indexOf(station);
    V.screen='via';render();
    var road=document.getElementById('roadscroll'),node=road&&road.querySelector(lesson?'[data-act="open-lesson"][data-l="'+lesson+'"]':'.rd-les.cur');
    if(node){node.scrollIntoView({block:'nearest',inline:'center'});node.focus({preventScroll:true})}
  };
  ACT['open-palaestra']=function(){V.screen='palaestra';render(true)};
  ACT['forum-monuments']=function(){V.fTab='map';ACT['open-forum']()};
  ACT['open-tabernae']=function(){V.screen='tabernae';render(true)};
  ACT['open-arca']=function(){
    ACT['open-domus']({dataset:{r:'atrium'}});
    var arca=document.getElementById('arca');if(arca)arca.focus();
  };
  ACT['forum-persona-tab']=function(t){V.avTab=t.dataset.t;ACT['open-avatar']()};
  var oldHeader=header;
  header=function(){
    return oldHeader().replace('id="cloud-status" role','id="cloud-status" class="fh-storage" role')
      .replace('>Device progress</button>','>Progress settings</button>');
  };
  var oldMarkup=publicPracticeMarkup;
  publicPracticeMarkup=function(html){
    return oldMarkup(html)
      .replace(/(<div class="crumb"><button class="link" data-act="home">)(All lessons|Back to lessons|Forum)<\/button>(?: · <button class="link" data-act="open-forum">Your Forum<\/button>)?/g,'$1← Forum</button>')
      .replace(/data-act="home">Back to lessons<\/button>/g,'data-act="home">Back to Forum</button>');
  };
  var reviewScreen=screenReview;
  screenReview=function(){
    return reviewScreen().replace('>Today’s review</h1>','>Palaestra</h1><h2>Daily review</h2>')
      .replace('data-act="home">Back to lessons</button>','data-act="open-palaestra">← Palaestra</button>');
  };

  var style=document.createElement('style');
  style.textContent=`
    .wrap.fh{max-width:1200px}
    .fh-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);grid-template-areas:"identity lesson" "standing lesson" "standing daily";align-items:start;gap:.85rem clamp(1rem,2.7vw,2rem);padding:clamp(.9rem,2.7vw,2rem);margin:.45rem 0 1rem;background:#1e3250;color:#fff;border-radius:15px;box-shadow:0 4px 14px #13203925}
    .fh-identity{grid-area:identity;min-width:0}
    .fh-hero h1{font-size:clamp(1.95rem,4vw,3.45rem);line-height:1.06;margin:.22em 0 .18em;color:inherit}
    .fh-date{color:#f2dba3;font-size:1.08rem;margin:0}
    .fh-greeting{margin:.5rem 0 0;overflow-wrap:anywhere}
    .fh-greeting .link{color:#f2dba3;font:inherit;text-decoration:underline}
    .fh-standing{grid-area:standing;border-top:1px solid #8697ae;padding-top:.75rem}
    .fh-metrics{display:flex;flex-wrap:wrap;gap:.55rem}
    .fh-metrics .btn,.fh-daily>.btn{display:flex;justify-content:flex-start;align-items:center;gap:.55rem;background:#16263e;color:#fff;border-color:#8697ae;text-align:left;white-space:normal}
    .fh-metrics .btn:hover,.fh-daily>.btn:hover{background:#284367;color:#fff}
    .fh-metrics small{display:block;color:#dbe4f2;font-size:.78rem}
    .fh-rank-image,.fh-rank-image.sp{width:1.85rem;height:1.85rem;object-fit:contain;flex:none}
    .fh-virtue-panel{margin:.55rem 0 0;font-size:.9rem}
    .fh-virtues{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.35rem;margin:.4rem 0 0}
    .fh-virtue{min-width:0}
    .fh-virtue summary{list-style:none;border:1px solid #8697ae;border-radius:6px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:.1rem .25rem;padding:.3rem}
    .fh-virtue summary::-webkit-details-marker{display:none}
    .fh-virtue-name{width:100%;text-align:center;font-size:.78rem;overflow-wrap:anywhere}
    .fh-virtue[open]{grid-column:1/-1}
    .fh-virtue p{margin:.3rem .15rem;font-size:.86rem}
    .fh-signature summary{border:2px solid #e2bd73}
    .fh-virtue-image{width:1.35rem;height:1.35rem;object-fit:contain}
    .fh-lesson{grid-area:lesson;align-self:start;min-width:0;padding:clamp(.9rem,1.8vw,1.35rem);background:var(--surface);color:var(--ink);border-radius:10px}
    .fh-lesson-meta,.fh-lesson-actions{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.35rem .8rem}
    .fh-lesson-meta,.fh-lesson-era{font-size:.85rem;color:#4a576a}
    .fh-lesson-number{font-weight:700;color:#26476d}
    .fh-lesson h2{font-size:clamp(1.3rem,2.1vw,1.8rem);margin:.4rem 0 .6rem;line-height:1.2;color:var(--ink)}
    .fh-lesson-bar{display:flex;gap:3px;margin:0 0 .7rem}
    .fh-lesson-bar span{flex:1 1 0;height:.38rem;border-radius:.2rem;background:#dce3eb}
    .fh-lesson-bar .is-done{background:#40655c}
    .fh-lesson-bar .is-next{background:#a67936}
    .fh-lesson-actions .btn{margin:0;font-weight:650;white-space:normal;text-align:left}
    .fh-checklist{margin:.65rem 0 0;border-top:1px solid var(--line);padding-top:.5rem;font-size:.9rem}
    .fh-checklist ol,.fh-checklist ul{padding-inline-start:1.25rem}
    .fh-checklist li{margin:.2rem 0}
    .fh-checklist .link{max-width:100%;white-space:normal;text-align:left}
    .fh-daily{grid-area:daily;display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr);align-items:start;gap:.55rem}
    .fh-daily>.btn,.fh-dictum{min-height:3.65rem;padding:.55rem .65rem;border-radius:8px}
    .fh-dictum{min-width:0;background:#16263e;border:1px solid #8697ae}
    .fh :is(.fh-virtue-panel,.fh-virtue,.fh-checklist,.fh-dictum) summary{cursor:pointer}
    .fh-dictum summary{font-family:var(--serif);font-weight:700}
    .fh-dictum-preview{display:block;padding-inline-start:1em;color:#f2dba3;font-style:italic;font-weight:400;line-height:1.2}
    .fh-dictum[open] .fh-dictum-preview{display:none}
    .fh-dictum .panel{background:none;color:inherit;border:0;box-shadow:none;padding:0;margin:.45rem 0 0}
    .fh-dictum .note{color:#dbe4f2}
    .fh-dictum .c2opts{display:grid;gap:.24rem;margin:.35rem 0}
    .fh-dictum .c2opts .btn{white-space:normal;text-align:left;padding:.35rem .45rem;background:var(--surface);color:var(--ink);border:1px solid var(--line);font-size:.86rem}
    .fh-dictum .c2opts .btn:hover{background:#e8eef6}
    .fh-dictum .c2opts .fl-ok{background:#e5f2e6;border-color:#47724b}
    .fh-dictum .c2opts .fl-no{background:#fae8e3;border-color:#a7625a}
    .fh-via{margin:0 0 1rem;padding:clamp(.85rem,2vw,1.3rem);background:#f3eee0;border-color:#c9bda2;border-radius:13px}
    .fh-via-heading,.fh-via-endpoints{display:flex;justify-content:space-between;align-items:center;gap:.5rem;flex-wrap:wrap}
    .fh-via-heading h2,.fh-via-heading p{margin:0}
    .fh-via-heading p,.fh-via-endpoints{font-size:.9rem;color:#4e493e}
    .fh-via-map{display:block;width:100%;height:auto}
    .fh-via-art{position:relative}
    .fh-via-edge,.fh-via-track,.fh-via-paving,.fh-via-done{fill:none;stroke-linecap:round}
    .fh-via-edge{stroke:#948466;stroke-width:13}
    .fh-via-track{stroke:#ded0ae;stroke-width:10}
    .fh-via-paving{stroke:#8f7d59;stroke-width:1.4;stroke-dasharray:1 5}
    .fh-via-done{stroke:#426d75;stroke-width:8}
    .fh-via-stop{fill:#f8f2df;stroke:#7a6953;stroke-width:2}
    .fh-via-stop.is-selected{stroke:#26476d;stroke-width:3}
    .fh-via-you{fill:#244b6c;stroke:#fff;stroke-width:2}
    .fh-via-pins{position:absolute;inset:0;pointer-events:none}
    .fh-via-pin{position:absolute;display:grid;place-items:center;transform:translate(-50%,-50%);pointer-events:auto;cursor:pointer;width:40px;height:40px;padding:0;border:0;border-radius:50%;background:transparent;color:#3e3629}
    .fh-pin-dot{display:grid;place-items:center;width:1.75rem;height:1.75rem;border:1px solid #7b6b50;border-radius:50%;background:#fffaf0;font-size:.8rem;font-weight:700}
    .fh-via-pin:hover .fh-pin-dot,.fh-via-pin[aria-pressed="true"] .fh-pin-dot{color:#fff;background:#26476d;border-color:#26476d;outline:2px solid #f3eee0}
    .fh-via-pin[aria-current] .fh-pin-dot{box-shadow:0 0 0 3px #456e76}
    .fh-pin-name{position:absolute;top:100%;left:50%;transform:translateX(-50%);width:5.25rem;font-size:.76rem;font-weight:700;line-height:1.12;pointer-events:none}
    .fh-chapter-picker{display:none}
    .fh-chapter{display:flex;align-items:center;justify-content:space-between;gap:.65rem 1rem;margin-top:.65rem;padding:.7rem .85rem;background:#fffdf7;border:1px solid #c9bda2;border-radius:8px}
    .fh-chapter h3,.fh-chapter p{margin:0}
    .fh-chapter h3{font-size:1.16rem}
    .fh-chapter p{font-size:.9rem}
    .fh-chapter .fh-chapter-range{font-size:.8rem;color:#564d3b}
    .fh-chapter .btn{flex:none}
    .fh-forum h2{font-size:1.35rem;margin:.3rem 0 .5rem}
    .fh-places{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,8.6rem),1fr));gap:.45rem}
    .fh-places .btn{display:flex;justify-content:flex-start;align-items:center;gap:.5rem;padding:.65rem .5rem;background:var(--surface);border-color:var(--line);text-align:left;min-width:0;white-space:normal}
    .fh-places .btn:hover{background:var(--surface-2);border-color:#7a8b9f}
    .fh-place-copy{display:grid;gap:.08rem;line-height:1.22}
    .fh-place-copy strong{font:700 1.03rem var(--serif)}
    .fh-place-copy>span{font-size:.8rem}
    .fh-place-art,.fh-place-art.sp{display:inline-block;width:1.6rem;height:1.6rem;border-radius:4px;object-fit:cover;flex:none}
    .fh-hero :focus-visible{outline:3px solid #f2dba3;outline-offset:2px}
    .fh-lesson :focus-visible,.fh-via :focus-visible{outline:3px solid #1e5389;outline-offset:2px}
    .fh-arca h2,.fh-market h1{margin:.15rem 0}.fh-arca ul{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr));gap:.5rem}.fh-arca li{display:flex;align-items:center;gap:.45rem;padding:.4rem;border:1px solid var(--line);border-radius:6px}.fh-possession-art{width:2.4rem;flex:none}
    .via-controls,.via-eras{display:flex;flex-wrap:wrap;gap:.3rem;margin:.35rem 0}.via-eras .btn{font-size:.8rem;padding:.3rem .55rem}
    .fh-storage{background:var(--surface-2);border-radius:1rem;padding:.25rem .58rem;overflow-wrap:anywhere}
    @media(min-width:1040px){.fh-via-endpoints{display:none}}
    @media(max-width:1039px){.fh-pin-name{display:none}}
    @media(max-width:779px){
      .fh-hero{grid-template-columns:minmax(0,1fr);grid-template-areas:"identity" "lesson" "standing" "daily";gap:.65rem}
      .fh-standing{padding-top:.45rem}
      .fh-metrics{display:grid;grid-template-columns:minmax(0,1.17fr) minmax(0,.83fr)}
      .fh-metrics .btn{gap:.4rem;padding:.4rem .48rem;font-size:.86rem}
      .fh-rank-image,.fh-rank-image.sp{width:1.4rem;height:1.4rem}
      .fh-daily{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
      .fh-via-pins{display:none}
      .fh-chapter-picker{display:grid;gap:.2rem;margin-top:.55rem;font-size:.88rem}
      .fh-chapter-picker select{width:100%;color:var(--ink);font:inherit;background:#fffdf7;border:1px solid #927e61;border-radius:6px;padding:.55rem .5rem}
      .fh-chapter{display:grid}
      .fh-chapter .btn{justify-self:start}
    }
    @media(max-width:490px){
      .top-in,.top-r{min-width:0;flex-wrap:wrap}
      .fh-storage{flex:1 1 auto}
      .fh-hero h1{font-size:clamp(1.6rem,7.3vw,2.1rem)}
      .fh-places{grid-template-columns:repeat(2,minmax(0,1fr))}
      .fh-places .btn{padding:.5rem .45rem}
    }
  `;
  document.head.appendChild(style);
})();
