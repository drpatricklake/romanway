/* Attach Forum reflections to the original worksheet record after submission. */
(function () {
  if (!PUBLIC_PRACTICE) return;

  var projectIds=['w193','w203'];
  projectIds.forEach(function(id){
    var ws=wsById(id);
    var rubric=ws.items.find(function(item){return item.h==='Grading rubric'});
    var rubricContent=ws.items[ws.items.indexOf(rubric)+1];
    rubricContent.html='<div id="project-rubric" tabindex="-1">'+rubricContent.html+'</div>';
    var instructions=ws.items.find(function(item){
      return item.ph==='Your work saves as you type. Your instructor will read it and score it with the rubric.';
    });
    instructions.ph='Your work saves on this device as you type. After you save and check the project, use the rubric to assess your work.';
  });

  var assessment=T_('rubricAssessment',3,'How well did your work meet one rubric criterion? Name the criterion and cite evidence from your work.');
  var improvement=T_('rubricImprovement',3,'What is one concrete improvement you would make?');
  var renderWorksheet=wsView;
  wsView=function(ws,embed){
    var html=renderWorksheet(ws,embed),st=S.ws[ws.id];
    if(!projectIds.includes(ws.id)||!st?.sub)return html;
    return html+'<section class="panel project-self-assessment" aria-labelledby="project-self-assessment">'+
      '<h3 id="project-self-assessment" tabindex="-1">Self-assessment</h3>'+
      '<p>Use the <a href="#project-rubric">project rubric</a> to reflect on your work. Your reflections save on this device as you type.</p>'+
      [assessment,improvement].map(function(field){
        return '<div class="wsq project-assessment-field">'+wsField(ws,field,st.vals||{})+'</div>';
      }).join('')+'</section>';
  };

  var submitWorksheet=ACT['ws-submit'];
  ACT['ws-submit']=function(t){
    submitWorksheet(t);
    if(projectIds.includes(t.dataset.id))document.getElementById('project-self-assessment')?.focus();
  };
  var style=document.createElement('style');
  style.textContent='#project-self-assessment,#project-rubric{scroll-margin-top:7rem}.project-assessment-field .wl{display:block;margin-bottom:.35rem;white-space:normal;overflow-wrap:anywhere}.project-assessment-field .fld{box-sizing:border-box;width:100%;min-width:0;max-width:100%}';
  document.head.appendChild(style);
})();
