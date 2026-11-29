/* The review pass reuses the existing grade, wallet, and review actions. */
function forumArenaStatus(){
  var history=(S.arena&&S.arena.hist)||[],wins=0;
  for(var i=history.length-1;i>=0&&history[i].r===1;i--)wins++;
  return '<span class="note">Win streak · '+(wins===50?'50+':wins)+'</span>';
}
function forumCircusStatus(){
  var names={red:'Russāta',white:'Albāta',blue:'Veneta',green:'Prasina'};
  return '<span class="note">'+names[window.__circusFactionId()]+' · '+window.__fc.coins()+' dēnāriī</span>';
}
(function(){
  var lessonScreen=screenLesson;
  screenLesson=function(){
    return lessonScreen().replace('<div class="tabs" role="tablist">','<div class="tabs lesson-workspace-tabs" role="tablist">');
  };
  var originalNotes=tabNotes;
  tabNotes=function(key){
    var html=originalNotes(key),sections=NOTES_BY[key]||[];
    if(sections.length<4)return html;
    var nav='<details class="subm notes-jump"><summary>Jump to a notes section</summary><ul>'+sections.map(function(section){
      return '<li><button type="button" class="link" data-act="notes-jump" data-id="'+esc(section.id)+'">'+esc(section.title)+'</button></li>';
    }).join('')+'</ul></details>';
    return html.replace(/(<section class="segcard")/,nav+'$1');
  };
  ACT['notes-jump']=function(t){
    var section=document.getElementById('seg-'+t.dataset.id);
    if(section) section.focus();
  };

  var renderApp=render;
  function syncHeaderHeight(){
    var top=$app.querySelector('.top');
    if(top) $app.style.setProperty('--app-header-height',top.getBoundingClientRect().height+'px');
  }
  render=function(nav){
    renderApp(nav);
    if(V.screen==='lesson')syncHeaderHeight();
  };
  window.addEventListener('resize',syncHeaderHeight);

  $app.addEventListener('keydown',function(event){
    if(V.screen!=='circus'||event.key!=='Enter'||event.repeat||event.isComposing)return;
    var field=event.target;
    if(!field.matches||!field.matches('input[id^="gc-"]:not([disabled])'))return;
    var section=field.closest('main'),inputs=section.querySelectorAll('input[id^="gc-"]:not([disabled])');
    var submit=section.querySelector('[data-act="submit-grid"]');
    if(submit&&inputs[inputs.length-1]===field){event.preventDefault();submit.click()}
  });

  var style=document.createElement('style');
  style.textContent=`
    .lesson-workspace-tabs{position:sticky;top:calc(var(--app-header-height,58px) + env(safe-area-inset-top,0px));z-index:12;flex-wrap:wrap;overflow:visible;background:var(--surface);gap:.2rem;margin-bottom:.65rem;align-content:start}
    .lesson-workspace-tabs .tab{white-space:normal;line-height:1.22;padding:.42rem .6rem}
    .notes-jump{margin:.5rem 0}.notes-jump ul{columns:2;list-style:none;padding-left:.5rem}.notes-jump li{break-inside:avoid}
    .para input[id^="fm-"],.para input[id^="cb-"]{text-align:center}
    .ws-inline{line-height:2.1}.ws-inline input{max-width:42vw;vertical-align:baseline}
    .segcard{scroll-margin-top:calc(var(--app-header-height,58px) + 8rem)}
    .nle-answer-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.35rem;align-items:stretch}
    .nle-answer-grid .nleopt,.arops button{white-space:normal;text-align:left;overflow-wrap:anywhere}
    .c2leg{display:flex;align-items:center;flex-wrap:wrap;gap:.25rem;padding:.4rem;background:var(--surface-2);border-radius:6px}.c2leg .lg{border:0;box-shadow:none;cursor:default}
    .compose-bank .c2t{border:1px solid var(--line);border-bottom-width:2px;border-radius:7px;background:var(--surface);padding:.35rem .65rem;font-size:1rem}
    .arena-eyebrow{margin:0}.arena-title{margin:.1rem 0 .2rem}#ar-scene.ar-active .am-stage{min-height:0;height:clamp(115px,28vh,224px);aspect-ratio:auto}
    #ar-scene.ar-active .am-barboard{inset:5px 8px auto}#ar-scene.ar-active .am-side{height:70%;bottom:0}#ar-scene.ar-active .am-caption{margin-top:3px}
    .fh-market-category{margin:.45rem 0}.fh-market-category summary,.fh-item-note summary,.fh-market-info summary{cursor:pointer}.fh-price-unaffordable{color:#9b292a}
    .bb-era summary{cursor:pointer}
    @media(max-width:570px){.lesson-workspace-tabs .tab{padding:.32rem .45rem;font-size:.8rem}.notes-jump ul{columns:1}}
    @media(max-width:340px){.nle-answer-grid{grid-template-columns:1fr}}
  `;
  document.head.appendChild(style);
})();
