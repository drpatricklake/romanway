/* Forum ratings and reflections belong to the original submitted project. */
(function () {
  if(!PUBLIC_PRACTICE)return;

  var projectIds=['w193','w203'];
  projectIds.forEach(function(id){
    var ws=wsById(id);
    var instructions=ws.items.find(function(item){
      return item.ph==='Your work saves as you type. Your instructor will read it and score it with the rubric.';
    });
    instructions.ph='Your work saves on this device as you type. After you save and check the project, you can rate your work on the rubric.';
  });
  var assessment=T_('rubricAssessment',3,'What evidence from your work supports your ratings?');
  var improvement=T_('rubricImprovement',3,'What is one concrete improvement you would make?');

  function radios(ws,vals,key,title,description,choices){
    var name='rubricRating-'+key;
    return '<fieldset class="project-rating"><legend>'+esc(title)+'</legend>'+
      (description?'<p class="note">'+esc(description)+'</p>':'')+
      '<div class="project-rating-options">'+choices.map(function(choice){
        var value=String(choice[0]);
        return '<label class="project-rating-option"><input type="radio" name="'+name+'" value="'+esc(value)+
          '" data-ws="'+ws.id+'" data-fid="'+name+'"'+(vals[name]===value?' checked':'')+
          '><span><strong>'+esc(choice[1])+'</strong>'+(choice[2]?'<span>'+esc(choice[2])+'</span>':'')+'</span></label>';
      }).join('')+'</div></fieldset>';
  }
  function rubric(ws,vals){
    var data=ws.selfRubric;
    if(data.clothing){
      var levels=[['A','Excellent (A)'],['B','Good (B)'],['C','Satisfactory (C)'],['DF','Needs improvement (D/F)']];
      return '<h4>Roman Fashion Project rubric (70 points)</h4>'+data.clothing.map(function(row,i){
        return radios(ws,vals,'vestis-'+i,row[0]+' ('+row[1]+' points)','',levels.map(function(level,j){
          return [level[0],level[1],row[j+2]];
        }));
      }).join('');
    }
    var selection=data.steps[0],translation=data.steps[1],translationKey='rubricRating-trot';
    return '<h4>Poeta Martialis rubric (80 points, plus up to 8 extra credit)</h4>'+
      radios(ws,vals,'poem',selection[0],selection[2],[[5,'5 points'],[0,'0 points']])+
      '<fieldset class="project-rating"><legend>'+esc(translation[0])+'</legend><p class="note">'+esc(translation[2])+'</p>'+
      '<label for="rubric-trot">Translation score out of '+translation[1]+'</label>'+
      '<select class="fld" id="rubric-trot" data-ws="'+ws.id+'" data-fid="'+translationKey+'"><option value="">Choose points</option>'+
      Array.from({length:translation[1]+1},function(_,score){
        return '<option value="'+score+'"'+(vals[translationKey]===String(score)?' selected':'')+'>'+score+'</option>';
      }).join('')+'</select></fieldset><h5>Step 3: SOAPSTone analysis</h5>'+
      data.analysis.map(function(row,i){
        return radios(ws,vals,'soapstone-'+i,row[0],row[2],[
          [row[1],'Full credit ('+row[1]+' points)'],
          [row[1]*2/3,'Satisfactory ('+row[1]*2/3+' points)'],
          [row[1]/3,'Needs improvement ('+row[1]/3+' points)']
        ]);
      }).join('')+
      radios(ws,vals,'verse','Extra credit: rhyming verse translation','',[
        [8,'8 points','Skillful and clever use of rhyme while preserving meaning.'],
        [5,'5 points','Attempts rhyming but with minor infidelities to the original.'],
        [0,'0 points','No rhyming translation.']
      ]);
  }

  var renderWorksheet=wsView;
  wsView=function(ws,embed){
    var st=S.ws[ws.id];
    if(!projectIds.includes(ws.id)||!st?.sub)return renderWorksheet(ws,embed);
    var submitted=!!st.selfAssessmentSubmitted;
    var vals=st.vals||{},rubricIndex=ws.items.findIndex(function(item){return item.h==='Grading rubric'});
    var items=ws.items.filter(function(_,i){return i!==rubricIndex&&i!==rubricIndex+1});
    return renderWorksheet(Object.assign({},ws,{items:items}),embed)+
      '<section class="panel project-self-assessment" aria-labelledby="project-self-assessment">'+
      '<h3 id="project-self-assessment" tabindex="-1">Self-assessment</h3>'+
      (submitted?'<p role="status">Self-assessment submitted on this device.</p>':
        '<p>Select the rating that best fits your work for each criterion. Your ratings and reflections save on this device as you go.</p>')+
      '<fieldset class="project-assessment-fields" aria-label="Rubric ratings and reflections"'+(submitted?' disabled':'')+'>'+
      rubric(ws,vals)+[assessment,improvement].map(function(field){
        return '<div class="wsq project-assessment-field">'+wsField(ws,field,vals)+'</div>';
      }).join('')+'</fieldset><p id="project-assessment-error" role="alert" hidden></p>'+
      '<button type="button" class="btn project-assessment-submit" data-act="project-assessment-complete" data-id="'+ws.id+'">'+
      (submitted?'Edit self-assessment':'Submit self-assessment')+'</button></section>';
  };

  ACT['project-assessment-complete']=function(t){
    var id=t.dataset.id,st=S.ws[id];
    if(!projectIds.includes(id)||!st?.sub)return;
    var previous=st.selfAssessmentSubmitted;
    st.selfAssessmentSubmitted=!previous;
    if(!persist()){
      if(previous===undefined)delete st.selfAssessmentSubmitted;
      else st.selfAssessmentSubmitted=previous;
      var error=document.getElementById('project-assessment-error');
      if(error){error.hidden=false;error.textContent='Your self-assessment status could not be saved. Please try again.'}
      return;
    }
    render();
    document.querySelector('[data-act="project-assessment-complete"]')?.focus({preventScroll:true});
  };

  var submitWorksheet=ACT['ws-submit'];
  ACT['ws-submit']=function(t){
    submitWorksheet(t);
    if(projectIds.includes(t.dataset.id))document.getElementById('project-self-assessment')?.focus();
  };
  var style=document.createElement('style');
  style.textContent=`
    #project-self-assessment{scroll-margin-top:7rem}
    .project-assessment-fields{border:0;padding:0;margin:0;min-width:0}
    .btn.project-assessment-submit{background:#193a64;border-color:#193a64;color:#fff}
    .project-assessment-fields[disabled] .project-rating-option{cursor:default}
    .project-rating{min-width:0;margin:0 0 .9rem;padding:.65rem;border:1px solid var(--line);border-radius:8px}
    .project-rating legend{font-weight:700;padding:0 .25rem;max-width:100%}
    .project-rating p{margin:0 0 .5rem}
    .project-rating-options{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr));gap:.4rem}
    .project-rating-option{display:flex;align-items:flex-start;gap:.45rem;padding:.6rem;border:1px solid var(--line);border-radius:6px;cursor:pointer;overflow-wrap:anywhere}
    .project-rating-option:has(input:checked){border-color:var(--accent);background:var(--surface-2)}
    .project-rating-option:focus-within{outline:2px solid var(--accent);outline-offset:2px}
    .project-rating-option input{flex:none;accent-color:var(--accent);margin:.2rem 0 0}
    .project-rating-option strong,.project-rating-option span span{display:block}
    .project-rating-option span span{font-size:.9rem;margin-top:.2rem}
    #rubric-trot{display:block;max-width:100%;margin-top:.25rem}
    .project-assessment-field .wl{display:block;margin-bottom:.35rem;white-space:normal;overflow-wrap:anywhere}
    .project-assessment-field .fld{box-sizing:border-box;width:100%;min-width:0;max-width:100%}
  `;
  document.head.appendChild(style);
})();
