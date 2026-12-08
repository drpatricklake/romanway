/* A teacher controls the class-scoped Lesson XI thread. Draft text stays in this view. */
(function () {
  if(typeof PUBLIC_PRACTICE!=='undefined'&&PUBLIC_PRACTICE)return;

  var social,thread,draft='',parent='',message='',busy=false;
  function current(){
    var next=window.RomanWayData?.social;
    if(social!==next){social=next;thread=null;draft='';parent='';message='';busy=false}
    return social?.discussion;
  }
  function visible(){return V.screen==='domus'&&window.__domus.room==='atrium'}
  function button(action,label,attrs,primary){
    return '<button type="button" class="btn '+(primary?'':'ghost')+'" data-act="'+action+'" '+(attrs||'')+(busy?' disabled':'')+'>'+label+'</button>';
  }
  function postHtml(post,authors,child){
    var html='<article class="panel"><strong>'+esc(post.teacher?'Teacher':authors[post.author]?.name||'Class member')+'</strong>'+
      (post.hidden?' <span class="chip">Hidden</span>':'')+'<p class="class-discussion-post">'+esc(post.text)+'</p>';
    if(thread.open&&!child&&!post.hidden)html+=button('class-discussion-reply','Reply','data-id="'+esc(post.id)+'"');
    if(thread.canModerate)html+=button('class-discussion-moderate',post.hidden?'Restore':'Hide','data-id="'+esc(post.id)+'" data-hidden="'+!post.hidden+'"');
    if(!child)html+=thread.posts.filter(function(reply){return reply.parent===post.id}).map(function(reply){return postHtml(reply,authors,true)}).join('');
    return html+'</article>';
  }
  window.__classDiscussion=function(){
    if(!current())return '';
    var html='<section class="panel" aria-labelledby="class-discussion"><h2 id="class-discussion">Lesson XI class discussion</h2>'+
      '<p><a href="https://youtu.be/46ZXl-V4qwY" target="_blank" rel="noopener noreferrer">Ancient Rome in 20 Minutes</a></p>'+
      '<p>What was the most important factor in Rome’s rise? Explain your choice with evidence from the video or lesson.</p>'+
      '<p role="status">'+esc(message)+'</p>';
    if(!thread)return html+button('class-discussion-load',busy?'Opening…':'Open class discussion')+'</section>';
    html+='<p>'+ (thread.open?'Open for replies.':'Closed for posting.')+'</p>'+
      (thread.canModerate?button('class-discussion-toggle',thread.open?'Close posting':'Open posting','',true):'')+
      button('class-discussion-load','Refresh discussion');
    html+=thread.posts.filter(function(post){return !post.parent}).map(function(post){return postHtml(post,thread.authors,false)}).join('');
    if(thread.open){
      var original=thread.posts.find(function(post){return post.id===parent&&!post.hidden});
      html+='<div class="class-discussion-form">'+
        (original?'<blockquote class="class-discussion-post">'+esc(original.text)+'</blockquote>'+button('class-discussion-cancel','Cancel reply'):'')+
        '<label for="class-discussion-draft">'+(original?'Your reply':'Your response')+'</label>'+
        '<textarea class="fld" id="class-discussion-draft" rows="4" maxlength="2000"'+(busy?' disabled':'')+'>'+esc(draft)+'</textarea>'+
        '<p class="note">The class can read your response once you post it.</p>'+button('class-discussion-post',original?'Post reply':'Post response','',true)+'</div>';
    }
    return html+'</section>';
  };

  async function run(change,posted){
    var discussion=current(),owner=social;
    if(!discussion||busy||!visible())return;
    busy=true;message='';render();
    try{
      if(change)await change(discussion);
      if(social!==owner||window.RomanWayData?.social!==owner)return;
      if(posted){draft='';parent=''}
      var next=await discussion.read();
      next.authors=await owner.user.profiles([...new Set(next.posts.map(function(post){return post.author}))]);
      if(social!==owner||window.RomanWayData?.social!==owner)return;
      thread=next;
    }catch(error){
      if(social===owner&&window.RomanWayData?.social===owner){
        message=error.code==='permission-denied'?'Your class permissions changed, or posting has closed. Refresh the discussion.':'The discussion could not finish loading. Please try again.';
        if(error.code==='permission-denied')thread=null;
      }
    }finally{
      if(social===owner&&window.RomanWayData?.social===owner){busy=false;if(visible())render()}
    }
  }
  $app.addEventListener('input',function(ev){
    if(ev.target.id==='class-discussion-draft'&&current())draft=ev.target.value;
  });
  ACT['class-discussion-load']=function(){return run()};
  ACT['class-discussion-toggle']=function(){if(thread?.canModerate)return run(function(api){return api.setOpen(!thread.open)})};
  ACT['class-discussion-moderate']=function(t){
    if(thread?.canModerate)return run(function(api){return api.moderate(t.dataset.id,t.dataset.hidden==='true')});
  };
  ACT['class-discussion-reply']=function(t){
    if(!thread?.open)return;
    parent=t.dataset.id;render();document.getElementById('class-discussion-draft')?.focus();
  };
  ACT['class-discussion-cancel']=function(){parent='';render();document.getElementById('class-discussion-draft')?.focus()};
  ACT['class-discussion-post']=function(){
    if(!thread?.open)return;
    if(!draft.trim()){message='Write a response before posting.';render();document.getElementById('class-discussion-draft')?.focus();return}
    return run(function(api){return api.post(draft,parent)},true);
  };
  var style=document.createElement('style');
  style.textContent='.class-discussion-post{white-space:pre-wrap;overflow-wrap:anywhere}.class-discussion-form{margin-top:1rem}.class-discussion-form label{display:block;font-weight:600}.class-discussion-form textarea{box-sizing:border-box;width:100%}';
  document.head.appendChild(style);
})();
