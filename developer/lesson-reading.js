/* Acknowledging lesson text is a Forum completion step, outside the denarii schedule. */
var lessonRewardProgress=lessonProgress;

function initializeLessonReading(){
  if(S.lessonReading)return;
  var acknowledged={};
  for(var n=1;n<=57;n++){
    var progress=lessonRewardProgress(n);
    if(progress.total&&progress.done>=progress.total)acknowledged[n]='legacy';
  }
  S.lessonReading=acknowledged;
}

if(PUBLIC_PRACTICE){
  var numberedLesson=function(n){return Number.isInteger(n)&&n>=1&&n<=57};
  var readingStatus=function(n){return (S.lessonReading||{})[n]};
  lessonProgress=function(n){
    var result=lessonRewardProgress(n);
    if(!numberedLesson(n)||!result.total)return result;
    var read=!!readingStatus(n);
    return {done:result.done+Number(read),total:result.total+1,
      parts:[lessonPartStatus(read,'lessonText',['text'])].concat(result.parts)};
  };

  var lessonTabsBeforeReading=lessonTabs;
  lessonTabs=function(){
    var tabs=lessonTabsBeforeReading();
    if(!numberedLesson(V.lesson)||!readingStatus(V.lesson))return tabs;
    return tabs.map(function(tab){return tab[0]==='text'?[tab[0],tab[1],{s:'done'}]:tab});
  };

  var screenLessonBeforeReading=screenLesson;
  screenLesson=function(){
    var html=screenLessonBeforeReading();
    if(V.screen!=='lesson'||V.tab!=='text'||!numberedLesson(V.lesson))return html;
    var status=readingStatus(V.lesson);
    var control=status?
      '<span id="lesson-read-status" class="chip ok" role="status" tabindex="-1">'+
        (status==='legacy'?'Reading requirement satisfied by prior completion':'Marked as read')+'</span>':
      '<button type="button" class="btn" data-act="lesson-mark-read">Mark as read</button>';
    return html.replace(/<\/main>\s*$/,'<section class="panel lesson-read" aria-label="Lesson text completion">'+control+'</section></main>');
  };

  ACT['lesson-mark-read']=function(){
    var n=V.lesson;
    if(V.screen!=='lesson'||V.tab!=='text'||!numberedLesson(n)||readingStatus(n))return;
    (S.lessonReading||(S.lessonReading={}))[n]='read';
    persist();render();
    var confirmation=document.getElementById('lesson-read-status');
    if(confirmation)confirmation.focus({preventScroll:true});
  };

  var priorReset=ACT['reset-progress'];
  ACT['reset-progress']=function(t){
    priorReset(t);
    if(S.user){initializeLessonReading();persist()}
  };
}
