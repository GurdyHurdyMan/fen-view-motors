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
let bay,frame;
function slideTo(to,ms){
 cancelAnimationFrame(frame);const from=+slider.value,start=performance.now();
 function tick(now){const p=reduce.matches?1:Math.min(1,(now-start)/ms);set(Math.round(from+(to-from)*p*p*(3-2*p)));if(p<1)frame=requestAnimationFrame(tick)}
 tick(start);
}
function select(name,part){
 $('#part').textContent='Inspection / '+(part||'System');$('article h3').textContent=name;
 $('#role').textContent=info[name][0];$('#work').textContent=info[name][1];
 for(const b of $('#systems').children)b.setAttribute('aria-pressed',b.textContent===name);
 if(bay){if(!part && +slider.value<65)slideTo(100,700);bay.highlight(name,part)}
}
Object.keys(info).forEach(name=>{const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed','false');b.onclick=()=>select(name);$('#systems').append(b)});
const slider=$('#strip'),toggle=$('#toggle'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
function set(v){slider.value=v;slider.style.setProperty('--pct',v+'%');$('output').value=v+'%';toggle.textContent=v===100?'Reassemble':'Explode';if(bay)bay.move(v/100)}
slider.oninput=()=>{cancelAnimationFrame(frame);set(+slider.value)};
toggle.onclick=()=>slideTo(+slider.value===100?0:100,850);
for(const id of ['hero','model']){
 const stage=$('#'+id);
 try{const view=window.carView(stage,id==='hero',select,reduce);if(id==='model')bay=view}
 catch(error){stage.classList.add('fallback');stage.textContent='3D view unavailable. Explore the systems using the inspection buttons below.';if(id==='model')slider.disabled=toggle.disabled=true}
}
})();