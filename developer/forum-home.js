/* Public Practice civic home. Existing lesson and market actions own their state. */
(function(){
  if(!PUBLIC_PRACTICE)return;

  function button(action,label,extra){
    return '<button type="button" class="btn ghost" data-act="'+action+'"'+(extra||'')+'>'+label+'</button>';
  }
  function place(action,latin,english,icon,extra){
    return button(action,icon+latin,' title="'+esc(english)+'" aria-label="'+esc(latin+' ('+english+')')+'"'+(extra||''));
  }
  function art(key,cls){
    var asset=(window.__ART||{})[key];
    var src=asset?asset.u:(window.__ART4||{})[key];
    return src?'<img class="'+cls+'" src="'+src+'" alt="">':'';
  }
  function standing(){
    var xp=window.__xp,m=xp.compute(),rank=xp.RANKS[xp.rankOf(m)],signature=xp.signature();
    return '<section class="panel fh-standing" aria-label="Your standing"><div class="fh-rank">'+art('rank_'+rank.id,'fh-rank-image')+
      '<div><h2>'+esc(S.av&&S.av.pres==='f'?rank.f:rank.m)+'</h2><p>'+m.total+' <span title="Experience points toward rank">Auctōritās (XP)</span></p></div></div>'+
      '<div class="fh-virtues" aria-label="Virtues">'+xp.VIR.map(function(v){
        var highlighted=signature===v.id;
        return '<details class="fh-virtue'+(highlighted?' fh-signature':'')+'"><summary aria-label="'+esc(v.n+' · '+m.v[v.id]+' XP'+
          (highlighted?' · signature virtue':''))+'" title="'+esc(v.en)+'">'+art('vir_'+v.id,'fh-virtue-image')+
          '<span>'+m.v[v.id]+'</span><span class="fh-virtue-name">'+esc(v.n)+'</span></summary>'+
          '<p><b>'+esc(v.n)+'</b> · '+esc(v.en)+'</p>'+(highlighted?
          '<p>The ring marks your Persōna’s signature virtue. Its XP unlocks its own honors. All six virtues count equally toward rank.</p>':'')+'</details>';
      }).join('')+'</div>'+place('open-virtutes','Virtūtēs','Record','')+'</section>';
  }
  function monuments(){
    var m=window.__civicForum.monuments();
    var label='Monumenta ('+m.earned+' of '+m.total+' earned)';
    return button('forum-monuments','Monumenta <span class="note">'+m.earned+'/'+m.total+'</span>',
      ' title="Monuments" aria-label="'+esc(label)+'"');
  }
  function courseOverview(){
    var nodes=roadNodes(),first=nodes[0],last=nodes[nodes.length-1];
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
    var stop=ROAD[position.si]||BYZ;
    return '<section class="panel fh-via" aria-labelledby="fh-via-title"><div class="fh-via-heading">'+
      '<div><h2 id="fh-via-title">Via</h2><p><strong>'+esc(stop.n)+'</strong> · '+completed+' of 57 lessons complete</p></div>'+
      place('open-road','Open Via','The Road','<span aria-hidden="true">↝</span>')+
      '</div><svg class="fh-via-map" viewBox="0 0 600 106" role="img" aria-label="Road from the Prologue to Byzantium. You are at '+esc(stop.n)+'.">'+
      '<path class="fh-via-edge" d="'+road+'"/><path class="fh-via-track" d="'+road+'"/>'+
      (covered?'<polyline class="fh-via-done" points="'+covered+'"/>':'')+
      nodes.map(function(node){return '<circle class="fh-via-stop" cx="'+x(node)+'" cy="'+y(node)+'" r="4"/>'}).join('')+
      '<circle class="fh-via-you" cx="'+x(position)+'" cy="'+y(position)+'" r="8"/></svg>'+
      '<div class="fh-via-endpoints"><span>Prologue</span><span>Byzantium</span></div></section>';
  }
  function courseView(legacy){
    var road=legacy.indexOf('<section class="panel journey" id="roadpanel"');
    var goals=legacy.indexOf('<div class="goals">',road);
    if(road<0||goals<0)return legacy;
    var roadEnd=legacy.lastIndexOf('</section>',goals)+'</section>'.length;
    var current=legacy.match(/data-act="lesson-checklist-go" data-l="(\d+)"/);
    var controls='<div class="via-controls" role="group" aria-label="Road map navigation">'+
      button('via-pan','←',' data-d="-1" aria-label="Scroll road left"')+
      button('via-pan','→',' data-d="1" aria-label="Scroll road right"')+
      button('via-jump','Jump to current lesson',current?' data-l="'+current[1]+'"':'')+'</div>'+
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
    var next=legacy.match(/<section class="panel lc lc-next"[^>]*>[\s\S]*?<\/section>/);
    var primary=next?next[0]:'<section class="fh-next"><button class="btn" data-act="open-road">Review the Via</button></section>';
    var awards=legacy.match(/<section class="panel (?:prestprompt|xppromo)"[^>]*>[\s\S]*?<\/section>/g)||[];
    var practiceLink=place('open-palaestra','Palaestra','Daily practice',art('bg_circus','fh-place-art'));
    var onboarding=setup?setup[0].replace(/<div class="avlinks">[\s\S]*?<\/div>/,'')
      .replace('Choose your calling','Choose your Persōna')
      .replace('your calling grows','your Persōna grows'):'';
    return '<main class="wrap fh">'+onboarding+
      '<section class="fh-hero"><div><p class="fh-date lat" aria-label="Roman date">'+esc(window.__civicForum.date())+'</p><h1>Latin: The Roman Way</h1>'+
      (S.av&&S.av.done?'<p class="fh-greeting">Salvē, '+esc(S.av.name)+'.</p>':'')+'</div>'+
      (!setup?'<div class="fh-actions">'+primary+practiceLink+'</div>':'')+'</section>'+
      courseOverview()+
      '<h2 class="fh-forum-title">Forum</h2><nav class="fh-places" aria-label="Forum places">'+
      place('forum-persona-tab','Persōna','Character',art('rank_tiro','fh-place-art'),' data-t="portrait"')+
      place('open-tabernae','Tabernae','Market',window.__sp('st_market','fh-place-art'))+
      place('open-domus','Domus','House',art('bg_atrium','fh-place-art'),' data-r="tablinum"')+
      place('open-appendix','Codex','Grammar and vocabulary reference',art('bg_codex','fh-place-art'))+
      place('open-biblioteca','Bibliothēca','Library',art('bg_biblio','fh-place-art'))+
      place('open-spectacula','Spectācula','Arena and Circus',art('bg_colosseum','fh-place-art'))+
      monuments()+(setup?practiceLink:'')+'</nav>'+
      awards.join('')+(practice?practice[0]:'')+
      '<div class="fh-civic"><div class="fh-today">'+window.__civicForum.saying()+'</div>'+
      standing()+'</div></main>';
  };

  ACT['open-road']=function(){V.screen='via';render(true)};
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
    .fh-hero{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:center;gap:1rem;padding:clamp(.85rem,2vw,1.4rem);margin:.4rem 0 .65rem;background:#203c5a;color:#fff;border-radius:12px;overflow:hidden}
    .fh-actions{display:grid;gap:.4rem;justify-items:start}.fh-actions .lc-next{width:100%}.fh-actions>.btn{color:inherit;border-color:#bdcbd9}.fh-actions>.btn:hover{color:var(--ink)}
    .fh-hero h1{font-size:clamp(1.9rem,4.2vw,3.4rem);line-height:1.05;margin:.22em 0 .18em;color:inherit}.fh-hero p{margin:.2rem 0}.fh-date{color:#f0d99e;font-size:clamp(.95rem,2vw,1.12rem)}.fh-greeting{overflow-wrap:anywhere}
    .fh-hero .lc-next{background:var(--surface);color:var(--ink);margin:0;min-width:0}.fh-hero .lc-next .btn{white-space:normal;text-align:left}.fh-next{justify-self:end}
    .fh-via{margin:0 0 .8rem;padding:.75rem 1rem;background:#f3f0e6}.fh-via-heading,.fh-via-endpoints{display:flex;justify-content:space-between;align-items:center;gap:.5rem;flex-wrap:wrap}.fh-via-heading h2,.fh-via-heading p{margin:0}.fh-via-heading p,.fh-via-endpoints{font-size:.85rem}.fh-via-endpoints{color:#4c5260}
    .fh-via-map{display:block;width:100%;height:clamp(65px,12vw,145px);margin:.2rem auto}.fh-via-edge,.fh-via-track,.fh-via-done{fill:none;stroke-linecap:round}.fh-via-edge{stroke:#a39372;stroke-width:12}.fh-via-track{stroke:#e0d2b1;stroke-width:8}.fh-via-done{stroke:#426d75;stroke-width:8}.fh-via-stop{fill:#f8f2df;stroke:#7a6953;stroke-width:2}.fh-via-you{fill:#244b6c;stroke:#fff;stroke-width:2}
    .fh-forum-title{font-size:1.35rem;margin:.35rem 0}.fh-places{display:flex;flex-wrap:wrap;gap:.4rem;padding:.55rem;background:var(--surface);border:1px solid var(--line);border-radius:10px;margin-bottom:.7rem}.fh-places .btn{font-weight:650}
    .fh-places .btn,.fh-actions>.btn{display:inline-flex;align-items:center;gap:.35rem}
    .fh-place-art,.fh-place-art.sp{display:inline-block;width:1.35rem;height:1.35rem;border-radius:4px;object-fit:cover;flex:none}
    .fh-civic{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:.8rem;align-items:start}.fh-civic .panel{margin:0;padding:.9rem}.fh-civic h2{font-size:1.4rem;margin:0 0 .25rem}.fh-civic p{margin:.3rem 0 .6rem}
    .fh-rank{display:flex;gap:.6rem;align-items:center}.fh-rank-image{width:3.25rem;height:3.25rem;object-fit:contain}.fh-virtues{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.4rem;margin:.6rem 0}
    .fh-virtue{min-width:0}.fh-virtue summary{list-style:none;border:1px solid var(--line);border-radius:8px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:.12rem .24rem;padding:.26rem;cursor:pointer;min-height:2.6rem;font-size:.82rem}.fh-virtue summary::-webkit-details-marker{display:none}
    .fh-virtue-name{width:100%;text-align:center;font-size:.72rem;overflow-wrap:anywhere}
    .fh-virtue[open]{grid-column:1/-1}.fh-virtue p{font-size:.86rem}.fh-signature summary{border:2px solid var(--brass)}.fh-virtue-image{width:1.35rem;height:1.35rem;object-fit:contain}
    .fh-arca h2,.fh-market h1{margin:.15rem 0}.fh-arca ul{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr));gap:.5rem}.fh-arca li{display:flex;align-items:center;gap:.45rem;padding:.4rem;border:1px solid var(--line);border-radius:6px}.fh-possession-art{width:2.4rem;flex:none}
    .via-controls,.via-eras{display:flex;flex-wrap:wrap;gap:.3rem;margin:.35rem 0}.via-eras .btn{font-size:.8rem;padding:.3rem .55rem}
    .fh-storage{background:var(--surface-2);border-radius:1rem;padding:.25rem .58rem;overflow-wrap:anywhere}
    @media(max-width:490px){.fh-hero,.fh-civic{grid-template-columns:minmax(0,1fr);gap:.65rem}.fh-hero .lc-next{margin-top:.3rem}.fh-next{justify-self:start}.fh .c2opts .btn{white-space:normal}.top-in,.top-r{min-width:0;flex-wrap:wrap}.fh-storage{flex:1 1 auto}.fh-places .btn{padding:.42rem .6rem}}
  `;
  document.head.appendChild(style);
})();
