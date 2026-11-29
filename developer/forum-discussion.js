/* The Forum uses the existing Lesson XI worksheet and its local save. */
(function () {
  if (!PUBLIC_PRACTICE) return;

  var ws=wsById('w116');
  var questions=ws.items.filter(function(item){return /^dq[0-2]$/.test(item.f?.[0]?.id)});
  var samples=[
    {id:'alliances',title:'Alliances',text:'I think alliances were the most important factor. Rome could call on communities beyond the city for soldiers. An army drawn from a wider network could recover from losses that would have overwhelmed a single city.'},
    {id:'competition',title:'Political competition',text:'I would emphasize competition among Roman leaders. Success in war brought prestige, so ambitious leaders had a reason to pursue victories. That might help explain why expansion kept going even after Rome had become powerful.'},
    {id:'adaptation',title:'Adaptation',text:'I think the ability to adapt mattered most. Rome faced opponents whose strengths were different from its own. The wars against Carthage make me wonder how far Rome’s success depended on learning to fight at sea.'}
  ];
  ws.kind='Independent discussion';

  function progress(){return S.ws[ws.id]||{}}
  function unanswered(vals){
    return questions.find(function(item){return !String(vals[item.f[0].id]||'').trim()});
  }
  function previousSample(vals){
    var choice=String(vals['dq-sample']||'').trim().toLowerCase();
    return samples.find(function(sample,i){return choice===String(i+1)||choice===sample.title.toLowerCase()});
  }
  function replyFor(sample){
    var st=progress(),vals=st.vals||{};
    return st.discussionReplies?.[sample.id]??(previousSample(vals)===sample?vals.dq3||'':'');
  }
  function original(vals){
    return '<p>Your answers save on this device as you write. Submit all three to see the sample responses.</p>'+
      '<p class="wsp">'+ws.items[0].ph+'</p>'+
      questions.map(function(item){
        return '<div class="wsq"><p class="wsq-t"><b>'+esc(item.t)+'</b></p>'+
          '<div class="wsf">'+wsField(ws,item.f[0],vals)+'</div></div>';
      }).join('')+
      '<p id="discussion-original-error" role="alert"></p>'+
      '<button type="button" class="btn" data-act="discussion-submit">Submit your answers</button>';
  }
  function responses(vals){
    return '<h3 id="discussion-stage" tabindex="-1">Sample responses to Question 1</h3>'+
      '<p>Choose a response and add evidence from the video or lesson, or ask a follow-up question.</p>'+
      '<details class="discussion-original"><summary>Your answers</summary><dl>'+
      questions.map(function(item){
        return '<dt>'+esc(item.t)+'</dt><dd>'+esc(vals[item.f[0].id])+'</dd>';
      }).join('')+'</dl><button type="button" class="btn ghost" data-act="discussion-edit">Edit your answers</button></details>'+
      samples.map(function(sample){
        var reply=replyFor(sample);
        return '<article class="discussion-sample" aria-labelledby="discussion-'+sample.id+'">'+
          '<h4 id="discussion-'+sample.id+'">'+esc(sample.title)+'</h4><p>'+esc(sample.text)+'</p>'+
          (reply?'<div class="discussion-saved"><strong>Your reply</strong><p>'+esc(reply)+'</p></div>':'')+
          '<button type="button" class="btn discussion-respond" data-act="discussion-respond" data-id="'+sample.id+
          '" aria-label="'+(reply?'Edit reply to ':'Respond to ')+esc(sample.title)+'">'+(reply?'Edit reply':'Respond')+'</button></article>';
      }).join('')+
      (vals.dq3&&!previousSample(vals)?'<details class="discussion-original"><summary>Earlier reply</summary><p class="discussion-saved">'+esc(vals.dq3)+'</p></details>':'')+
      '<p id="discussion-reply-status" role="status" class="note"></p>'+
      '<dialog id="discussion-reply" aria-labelledby="discussion-reply-title">'+
      '<h3 id="discussion-reply-title"></h3><blockquote id="discussion-quote"></blockquote>'+
      '<label for="discussion-message">Your reply</label>'+
      '<textarea class="fld" id="discussion-message" rows="4" aria-describedby="discussion-reply-hint" autofocus></textarea>'+
      '<p id="discussion-reply-hint" class="note">Aim for 20 to 50 words.</p>'+
      '<p id="discussion-reply-error" role="alert"></p>'+
      '<div class="submitbar"><button type="button" class="btn" data-act="discussion-save-reply">Save reply</button>'+
      '<button type="button" class="btn ghost" data-act="discussion-close">Cancel</button></div></dialog>';
  }

  window.__forumDiscussionLink=function(){
    return '<section class="panel"><h2>Lesson XI discussion</h2><p>Explore the rise of Rome and respond to a sample argument.</p>'+
      '<button class="btn ghost" data-act="ws-open" data-id="w116">Open the discussion</button></section>';
  };
  window.__forumDiscussion=function(){
    var st=progress(),vals=st.vals||{},showResponses=st.sub&&!unanswered(vals)&&!V.editForumDiscussion;
    return '<div class="crumb"><button class="link" data-act="ws-back">← Ātrium</button></div>'+
      '<section class="panel forum-discussion" aria-labelledby="forum-discussion-title">'+
      '<h2 id="forum-discussion-title" tabindex="-1">'+esc(ws.title)+'</h2>'+
      (showResponses?responses(vals):original(vals))+'</section>';
  };

  var openWorksheet=ACT['ws-open'];
  ACT['ws-open']=function(t){
    if(t.dataset.id!==ws.id)return openWorksheet(t);
    if(V.screen!=='domus'||window.__domus.room!=='atrium')ACT['open-domus']({dataset:{r:'atrium'}});
    V.editForumDiscussion=false;
    openWorksheet(t);
    document.getElementById('forum-discussion-title')?.focus();
  };
  ACT['discussion-submit']=function(){
    var missing=unanswered(progress().vals||{});
    if(missing){
      var error=document.getElementById('discussion-original-error');
      if(error)error.textContent='Answer each question before submitting.';
      document.getElementById('wf-'+missing.f[0].id)?.focus();
      return;
    }
    V.editForumDiscussion=false;
    ACT['ws-submit']({dataset:{id:ws.id}});
    document.getElementById('discussion-stage')?.focus();
  };
  ACT['discussion-edit']=function(){
    V.editForumDiscussion=true;
    render(true);
    document.getElementById('forum-discussion-title')?.focus();
  };
  ACT['discussion-respond']=function(t){
    var sample=samples.find(function(item){return item.id===t.dataset.id});
    var dialog=document.getElementById('discussion-reply');
    if(!sample||!dialog)return;
    dialog.dataset.sample=sample.id;
    document.getElementById('discussion-reply-title').textContent='Respond to '+sample.title;
    document.getElementById('discussion-quote').textContent=sample.text;
    document.getElementById('discussion-message').value=replyFor(sample);
    document.getElementById('discussion-reply-error').textContent='';
    dialog.showModal();
  };
  ACT['discussion-close']=function(){document.getElementById('discussion-reply')?.close()};
  ACT['discussion-save-reply']=function(){
    var dialog=document.getElementById('discussion-reply');
    if(!dialog?.open)return;
    var message=document.getElementById('discussion-message');
    var error=document.getElementById('discussion-reply-error');
    if(!message.value.trim()){
      error.textContent='Write a reply before saving.';
      message.focus();
      return;
    }
    var st=progress(),sample=dialog.dataset.sample,previous=st.discussionReplies;
    st.discussionReplies=Object.assign({},previous,{[sample]:message.value});
    if(!persist()){
      if(previous)st.discussionReplies=previous;
      else delete st.discussionReplies;
      error.textContent='Your reply could not be saved. Keep this dialog open and try again.';
      return;
    }
    dialog.close();
    render();
    document.getElementById('discussion-reply-status').textContent='Reply saved on this device.';
    document.querySelector('[data-act="discussion-respond"][data-id="'+sample+'"]')?.focus({preventScroll:true});
  };

  var style=document.createElement('style');
  style.textContent=`
    .forum-discussion,.forum-discussion .wsf,.forum-discussion .wl{min-width:0;overflow-wrap:anywhere}
    .forum-discussion .wsf{display:grid;grid-template-columns:minmax(0,1fr);gap:.4rem}
    .forum-discussion .wl{white-space:normal}
    .forum-discussion .fld{box-sizing:border-box;min-width:0;width:100%;max-width:100%;font-size:1rem}
    .forum-discussion :is(#forum-discussion-title,#discussion-stage){scroll-margin-top:7rem}
    .discussion-original{margin:.75rem 0}
    .discussion-original summary{cursor:pointer}
    .discussion-original dt{font-weight:600}
    .discussion-original dd{margin:0 0 .75rem;white-space:pre-wrap}
    .discussion-sample{border:1px solid var(--line);border-radius:8px;padding:.85rem;margin:.65rem 0}
    .discussion-sample h4,.discussion-sample p{margin:0 0 .5rem}
    .discussion-sample .discussion-respond{color:#fff;background:#214b80;border-color:#214b80}
    .discussion-saved{border-left:3px solid var(--line);padding-left:.65rem;margin:.6rem 0;white-space:pre-wrap}
    #discussion-reply{box-sizing:border-box;width:min(34rem,calc(100% - 2rem));max-height:calc(100vh - 2rem);max-height:calc(100dvh - 2rem);overflow:auto;overflow-wrap:anywhere;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:clamp(.8rem,4vw,1.3rem)}
    #discussion-reply::backdrop{background:#142138a6}
    #discussion-reply h3{margin:0 0 .6rem}
    #discussion-reply blockquote{margin:0 0 .8rem;padding:.6rem .7rem;border-left:3px solid var(--accent);background:var(--surface-2)}
    #discussion-reply label{display:block;margin-bottom:.3rem;font-weight:600}
    .forum-discussion [role="alert"]:empty,.forum-discussion [role="status"]:empty{display:none}
  `;
  document.head.appendChild(style);
})();
