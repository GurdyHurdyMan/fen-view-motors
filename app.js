(function(){
'use strict';
const $=s=>document.querySelector(s), drawer=$('#drawer');
$('#menu').onclick=()=>{drawer.showModal();$('#menu').setAttribute('aria-expanded','true')};
drawer.onclick=e=>{if(e.target.closest('a,button'))drawer.close()};
drawer.onclose=()=>$('#menu').setAttribute('aria-expanded','false');
const london=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function hours(){
 const t=Object.fromEntries(london.formatToParts(new Date()).map(p=>[p.type,p.value]));
 const minute=60*t.hour+Number(t.minute);
 $('#status').textContent=(!/^S/.test(t.weekday)&&minute>=510&&minute<1050?'Open now':'Closed')+' · Guide';
}
hours();setInterval(hours,30000);
const info={
 Engine:['Burns fuel to turn the crankshaft. A management light means the control unit has spotted a fault.','Jamye Thomas brought in a Skoda Yeti with that light on. Fen View investigated it.'],
 Brakes:['The caliper squeezes pads against the disc to slow the wheel.','For a brake concern, ring the workshop to discuss the repair. Tony Hill describes “Only necessary repairs” in his review.'],
 Suspension:['Springs carry the weight of the car. Dampers stop it bouncing over every bump.','Hearing a knock? Tell the team when it happens. Top Rated Garages notes Fen View’s persistent fault-finding.'],
 'Exhaust/DPF':['The exhaust carries gases away. On a diesel, the particulate filter traps soot.','Jerry Pank says Fen View sorted a long-standing DPF problem on his Peugeot Partner van.'],
 Cooling:['Coolant takes heat from the engine to the radiator, where moving air cools it down.','Ring to discuss a temperature warning. Fen View is listed by Top Rated Garages for thorough diagnostics.'],
 Electrics:['The battery provides power to start the engine and supplies equipment such as the lights.','Tell the team which light came on. Jamye Thomas recalls an engine management light investigation on a Skoda Yeti.'],
 Driveline:['The gearbox and driveshafts transfer power to the wheels. Rubber boots keep grease in the CV joints and grit out.','Fen View replaced the front passenger-side CV boot on Jamye Thomas’s Skoda Yeti.'],
 Cabin:['The shell surrounds the seats, controls and instruments. The dashboard is often where a fault first shows up.','Sasha Leney recalls a “Full, detailed explanation on what needs to/has been done...” at Fen View.']
};
const symptoms=[
 ["Engine light",['Engine','Electrics'],['Engine block','Battery','Dashboard'],"The management light means the ECU has logged a fault. Jamye Thomas brought in a Skoda Yeti for Fen View to investigate the engine management light.","Jamye Thomas · Google review"],
 ["DPF warning",['Exhaust/DPF'],['Diesel particulate filter','Exhaust pipe'],"A diesel particulate filter traps soot. Jerry Pank's Peugeot Partner had long-standing DPF issues, and Fen View sorted them.","Jerry Pank · Google review"],
 ["Knocking",['Suspension'],['Strut & spring'],"Springs, dampers and joints are where a knock usually starts. Top Rated Garages notes Fen View's persistent fault-finding.","Top Rated Garages · December 2026"],
 ["Won't start",['Electrics','Engine'],['Battery','Engine block','Fuel tank'],"Start with the battery and its connections, then the starter and fuel supply. Tell the team what it does when you turn the key.","Ring the workshop · 01354 653444"],
 ["CV clicking",['Driveline'],['CV joint & shaft'],"A split CV boot lets grease out and grit in. Fen View replaced the front passenger-side CV boot on Jamye Thomas's Skoda Yeti.","Jamye Thomas · Google review"],
 ["MOT time",['Brakes','Suspension','Electrics','Exhaust/DPF'],['Brake disc','Caliper','Strut & spring','Light cluster','Tail light','Exhaust pipe','Diesel particulate filter'],"Lee Lambert recalls Fen View getting the repairs done in time for his car to pass its MOT. Ring to talk through what needs doing.","Lee Lambert · Google review"]
];
const cardFields=[$('#part'),$('article h3'),$('#role'),$('#work')],overview=cardFields.map(el=>el.textContent);
const slider=$('#strip'),toggle=$('#toggle'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let bay,frame;
function slideTo(to,ms){
 cancelAnimationFrame(frame);const from=+slider.value,start=performance.now();
 function tick(now){const p=reduce.matches?1:Math.min(1,(now-start)/ms);set(Math.round(from+(to-from)*p*p*(3-2*p)));if(p<1)frame=requestAnimationFrame(tick)}
 tick(start);
}
function inspect(fields,systems,active=null){
 $('#clear').hidden=!systems.length;
 const label=$('#focus');label.hidden=!systems.length;
 label.textContent=systems.length?'Focus · '+(systems.length>2?active:systems.join(' + ')):'';
 cardFields.forEach((el,i)=>el.textContent=fields[i]);
 for(const b of $('#systems').children)b.setAttribute('aria-pressed',systems.includes(b.textContent));
 for(const b of $('#symptoms').children)b.setAttribute('aria-pressed',b.textContent===active);
}
function clearFocus(){
 inspect(overview,[]);if(bay)bay.highlightParts([]);
}
const order=['Engine','Driveline','Brakes','Suspension','Exhaust/DPF','Cooling','Electrics','Cabin'];
const tour=$('#tour'),steps=$('#steps'),play=$('#play');
let step=-1,playing=false,timer;
function stopTour(){
 if(step<0)return;
 clearTimeout(timer);step=-1;playing=false;steps.hidden=true;tour.hidden=false;
}
function schedule(){
 clearTimeout(timer);play.textContent=playing?'Pause':'Play';play.hidden=reduce.matches;
 if(playing)timer=setTimeout(()=>step===order.length-1?finish():showStep(step+1),3500);
}
function showStep(i){
 step=i;const name=order[i],count=(i+1)+' / '+order.length;
 $('#step').textContent=count;$('#back').disabled=i===0;$('#next').disabled=i===order.length-1;
 inspect(['Tour / '+count,name,...info[name]],[name]);
 if(bay)bay.highlight(name,null,true);
 schedule();
}
function finish(){
 const restore=steps.contains(document.activeElement);
 stopTour();$('#part').textContent='Inspection / System';
 if(restore)tour.focus({preventScroll:true});
}
tour.onclick=()=>{
 tour.hidden=true;steps.hidden=false;playing=!reduce.matches;
 if(bay)slideTo(100,700);
 showStep(0);(playing?play:$('#next')).focus({preventScroll:true});
 if(innerWidth<800)$('.bench').scrollIntoView({block:'start'});
};
$('#next').onclick=()=>showStep(step+1);$('#back').onclick=()=>showStep(step-1);
play.onclick=()=>{playing=!playing&&!reduce.matches;schedule()};$('#done').onclick=finish;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&step>=0)finish()});
reduce.addEventListener('change',()=>{if(step>=0){playing=false;schedule()}});
function select(name,part){
 stopTour();
 inspect(['Inspection / '+(part||'System'),name,...info[name]],[name]);
 if(bay){if(!part && +slider.value<100)slideTo(100,700);bay.highlight(name,part,true);
  if(!part && innerWidth<800)$('.viewer').scrollIntoView({block:'start'});}
}
function button(group,name,action){
 const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed','false');b.onclick=action;$(group).append(b);
}
Object.keys(info).forEach(name=>button('#systems',name,()=>select(name)));
for(const [name,systems,parts,copy,note] of symptoms)button('#symptoms',name,()=>{
 stopTour();
 inspect(['Inspection / '+systems.join(' + '),name,copy,note],systems,name);
 if(bay){
  slideTo(100,700);bay.highlightParts(parts);
  if(innerWidth<800)$('.viewer').scrollIntoView({block:'start'});
 }
});
$('#clear').onclick=()=>{stopTour();$('[aria-pressed=true]')?.focus({preventScroll:true});clearFocus();if(bay)slideTo(0,850)};

function set(v){slider.value=v;slider.style.setProperty('--pct',v+'%');$('output').value=v+'%';toggle.textContent=v===100?'Reassemble':'Explode';if(bay)bay.move(v/100)}
function interrupt(){if(step>=0||!$('#clear').hidden){stopTour();clearFocus()}}
slider.onpointerdown=slider.oninput=()=>{interrupt();cancelAnimationFrame(frame);set(+slider.value)};
toggle.onclick=()=>{interrupt();slideTo(+slider.value===100?0:100,850)};
for(const id of ['hero','model']){
 const stage=$('#'+id);
 try{const view=window.carView(stage,id==='hero',select,reduce,()=>{if(step>=0)finish()});if(id==='model')bay=view}
 catch(error){stage.classList.add('fallback');stage.textContent='3D view unavailable. Explore the systems using the inspection buttons below.';if(id==='model')slider.disabled=toggle.disabled=true}
}
})();
