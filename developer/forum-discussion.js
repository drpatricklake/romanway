/* The Forum uses the existing Lesson XI worksheet and its local save. */
(function () {
  if (!PUBLIC_PRACTICE) return;
  var ws=wsById('w116');
  var replyIndex=ws.items.findIndex(function(item){
    return (item.f||[]).some(function(field){return field.id==='dq3'});
  });
  var samples=[
    ['Alliances','I think alliances were the most important factor. Rome could call on communities beyond the city for soldiers. An army drawn from a wider network could recover from losses that would have overwhelmed a single city.'],
    ['Political competition','I would emphasize competition among Roman leaders. Success in war brought prestige, so ambitious leaders had a reason to pursue victories. That might help explain why expansion kept going even after Rome had become powerful.'],
    ['Adaptation','I think the ability to adapt mattered most. Rome faced opponents whose strengths were different from its own. The wars against Carthage make me wonder how far Rome’s success depended on learning to fight at sea.']
  ];
  ws.kind='Independent discussion';
  ws.introH='Watch the video and answer the three questions. Then read the sample responses and write a reply. Your work saves on this device.';
  // The original reply heading and instructions immediately precede dq3.
  ws.items.splice(replyIndex-2,3,
    {h:'Sample responses to Question 1'},
    {p:'These examples model three positions a learner could take.'},
    {html:'<ol>'+samples.map(function(sample){
      return '<li><b>'+esc(sample[0])+'</b><p>'+esc(sample[1])+'</p></li>';
    }).join('')+'</ol>'},
    {h:'Your reply'},
    {p:'Choose one sample. In about 20 to 50 words, add a specific example from the video or lesson, or ask a follow-up question and explain why it matters.'},
    {t:'Which sample are you replying to?',f:[T_('dq-sample',1,'Sample number or title')]},
    {t:'Your reply',f:[T_('dq3',3,'Your reply to the sample')]}
  );
  window.__forumDiscussionLink=function(){
    return '<section class="panel"><h2>Lesson XI discussion</h2><p>Explore the rise of Rome and respond to a sample argument.</p>'+
      '<button class="btn ghost" data-act="ws-open" data-id="w116">Open the discussion</button></section>';
  };
  window.__forumDiscussion=function(){
    return '<div class="crumb"><button class="link" data-act="ws-back">← Ātrium</button></div>'+
      '<section class="panel" aria-labelledby="forum-discussion-title"><h2 id="forum-discussion-title">'+esc(ws.title)+'</h2>'+wsView(ws,true)+'</section>';
  };
})();
