(function(T){
'use strict';
window.carView=function(stage,hero,pick,reduce){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,2,-2,.1,60),canvas=renderer.domElement;
 canvas.tabIndex=0;canvas.setAttribute('aria-label','3D car on a lift. Drag or use arrow keys to rotate.'+(hero?'':' Tap a part to inspect.'));
 stage.append(canvas);
 const V=T.Vector3,pi=Math.PI,paint=0x074139,edge=0x34aa95,glass=0x102632,black=0x0c1015,steel=0x829298,chrome=0xd1d9d9,orange=0xff5012,red=0xe02912;
 const parts=[];let current;
 // Bake primitive detail into one coloured buffer per independently moving part.
 function part(name,system,x,y,z){current={name,system,delta:new V(x,y,z),pos:[],norm:[],rgb:[]};parts.push(current)}
 function add(g,col,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  if(g.index)g=g.toNonIndexed();g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
  const a=g.attributes,c=new T.Color(col);current.pos.push(...a.position.array);current.norm.push(...a.normal.array);
  for(let i=0;i<a.position.count;i++)current.rgb.push(c.r,c.g,c.b);
 }
 function box(c,x,y,z,l,h,d,rx,ry,rz){add(new T.BoxGeometry(l,h,d),c,x,y,z,rx,ry,rz)}
 function disc(c,x,y,z,r,len,axis='z'){add(new T.CylinderGeometry(r,r,len,32),c,x,y,z,axis==='z'?pi/2:0,0,axis==='x'?pi/2:0)}
 function ring(c,x,y,z,r,t,rx=0){add(new T.TorusGeometry(r,t,8,36),c,x,y,z,rx)}
 function panel(c,points){const g=new T.BufferGeometry(),v=[];for(let i=2;i<points.length;i++)v.push(...points[0],...points[i-1],...points[i]);g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();add(g,c)}
 function beam(c,a,b,r){const u=new V(...a),v=new V(...b),mid=u.clone().lerp(v,.5),g=new T.CylinderGeometry(r,r,u.distanceTo(v),8);g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.sub(u).normalize())));add(g,c,...mid.toArray())}
 function slab(c,x,y,w,X,Y,W,t){for(const s of [-1,1])panel(c,[[x,y,w*s],[X,Y,W*s],[X,Y-t,W*s],[x,y-t,w*s]]);for(const h of [0,t])panel(c,[[x,y-h,w],[X,Y-h,W],[X,Y-h,-W],[x,y-h,-w]])}
 part('Lift',null,0,0,0);
 for(const s of [-1,1]){
  box(0x30383e,0,-.09,s*.81,5.1,.16,.58);box(orange,0,-.12,s*1.106,5.1,.036,.012);
  box(steel,0,-.01,s*1.07,5.08,.018,.035);
  for(let i=-2.35;i<2.4;i+=.17)box(black,i,.001,s*.81,.018,.005,.49);
  for(const k of [-1,1]){beam(orange,[-1.27,-.56,s*.8],[1.27,-.19,s*.8],.065);beam(steel,[1.27,-.56,s*.8],[-1.27,-.19,s*.8],.06);box(orange,k*2.51,-.06,s*.81,.09,.18,.58)}
  box(black,0,-.58,s*.8,3.6,.08,.4);disc(chrome,0,-.37,s*.88,.08,.04);
 }
 part('Floor pan','Cabin',0,0,0);box(0x242e31,0,.29,0,3.85,.12,1.35);
 part('Body shell','Cabin',.2,1.98,0);
 slab(paint,-.48,1.54,.7,1.03,1.53,.7,.065);
 slab(glass,-1.06,.945,.835,-.48,1.52,.69,.022);
 for(const z of [-.36,.35])beam(black,[-1.04,.978,z-.27],[-.965,1.055,z+.24],.012);
 slab(glass,1.02,1.51,.69,1.84,1.01,.82,.03);
 for(const s of [-1,1]){
  beam(paint,[-1.06,.92,s*.86],[-.48,1.51,s*.71],.042);beam(edge,[-.48,1.54,s*.7],[1.04,1.53,s*.7],.014);
  panel(paint,[[.67,.94,.91*s],[.66,1.52,.706*s],[1.04,1.53,.705*s],[1.87,.98,.888*s]]);
  panel(glass,[[.714,1,.9*s],[.71,1.455,.746*s],[.99,1.46,.746*s],[1.53,1.018,.89*s]]);
  for(const k of [-1,1]){
   const x=k*1.42,z=s*.934;
   const arc=[];
   for(let j=0;j<=16;j++){
    const a=pi*j/16,b=x+.46*Math.cos(a),h=.39+.46*Math.sin(a);arc.push([b,h,z]);
    if(j){const prev=arc[j-1];panel(paint,[prev,[prev[0],.955,z],[b,.955,z],arc[j]]);beam(0x183a36,prev,arc[j],.03)}
   }
   box(paint,k*2.048,.62,s*.874,.344,.67,.12);
   box(paint,k*.914,.616,s*.874,.092,.68,.12);
   box(black,x,.91,s*.94,.98,.028,.021);
   beam(edge,[k*.88,.956,s*.936],[k*2.18,.956,s*.936],.012);
   box(paint,k*1.55,.936,s*.883,1.34,.04,.11);
  }
  box(paint,.768,.615,s*.87,.19,.68,.13);box(paint,0,.27,s*.91,1.82,.13,.105);box(orange,0,.245,s*.966,1.82,.024,.01);
 }
 box(paint,0,.95,0,1.87,.032,1.69);
 part('Bonnet','Engine',-1.87,2.19,-.34);slab(paint,-2.23,.955,.84,-.98,.985,.84,.045);
 for(const s of [-1,1]){beam(edge,[-2.2,.96,s*.72],[-1,.99,s*.59],.009);box(black,-1.14,.99,s*.43,.11,.01,.31)}
 for(const z of [.31,.45])box(orange,-1.605,.978,z,1.24,.012,z===.31?.175:.045,0,0,.024);
 part('Boot lid','Cabin',1.92,1.48,0);slab(paint,1.79,1.01,.86,2.22,.96,.85,.065);box(black,2.18,1.011,0,.11,.08,1.77);
 for(const s of [-1,1]){
  part('Door','Cabin',-.24,1.46,s*2.65);
  box(paint,-.1,.64,s*.9,1.53,.616,.075);box(black,-.1,.909,s*.942,1.54,.028,.022);
  panel(glass,[[-.891,.966,.912*s],[-.44,1.476,.717*s],[.6,1.476,.717*s],[.6,.966,.912*s]]);
  beam(black,[.63,.957,.91*s],[.63,1.51,.71*s],.043);beam(chrome,[-.89,.96,.937*s],[.65,.96,.937*s],.012);
  box(chrome,.442,.818,s*.952,.21,.035,.037);box(black,-.713,1.008,s*.986,.13,.055,.18);box(paint,-.72,1.052,s*1.09,.16,.115,.188);
  part('Light cluster','Electrics',-1.69,.68,1.45*s);
  for(const z of [.553,.796]){disc(black,-2.245,.771,s*z,.124,.09,'x');disc(chrome,-2.298,.771,s*z,.106,.018,'x');disc(0xffedbd,-2.314,.771,s*z,.09,.022,'x')}
  box(orange,-2.284,.536,s*.75,.048,.073,.284);
  part('Tail light','Electrics',1.12,.44,s*1.38);box(red,2.24,.774,s*.674,.06,.167,.485);
 }
 for(const k of [-1,1]){
  part('Bumper','Cabin',k*1.84,.06,0);
  box(paint,k*2.198,.49,0,.16,.389,1.88);box(black,k*2.237,.611,0,.18,.088,1.91);box(black,k*2.24,.304,0,.175,.055,1.89);box(orange,k*2.329,.328,0,.012,.025,1.85);
  box(black,k*2.275,.44,0,.022,.173,1.031);box(k===1?0xffce45:chrome,k*2.302,.46,0,.025,.122,.49);
  box(black,k*2.187,.785,0,.113,.292,1.825);
  for(let j=0;j<5;j++)box(0x566262,k*2.253,.688+j*.048,0,.025,.013,.845);
  box(orange,k*2.27,.79,0,.014,.115,.089);
  for(const s of [-1,1]){
   const x=k*1.42,y=.39,z=s*.84;
   part('Wheel & tyre','Driveline',k*.66,.17,s*2.28);
   disc(black,x,y,z,.39,.255);ring(0x1f2225,x,y,z+s*.112,.32,.068);
   disc(0x303438,x,y,z+s*.15,.277,.032);ring(chrome,x,y,z+s*.17,.264,.015);
   for(let j=0;j<10;j++){const a=j*pi/5;box(steel,x+.154*Math.cos(a),y+.154*Math.sin(a),z+s*.177,.214,.041,.037,0,0,a+.14)}
   disc(chrome,x,y,z+s*.194,.081,.043);disc(black,x,y,z+s*.222,.051,.017);
   part('Brake disc','Brakes',k*.38,.3,s*1.64);disc(steel,x,y,z,.245,.065);ring(chrome,x,y,z+s*.035,.214,.007);disc(black,x,y,z,.085,.139);
   part('Caliper','Brakes',k*.29,.49,s*1.52);box(red,x-.178,y,z,.113,.232,.135);
   part('Strut & spring','Suspension',k*.21,.79,s*.81);disc(chrome,x,.594,s*.624,.054,.573,'y');for(let j=0;j<6;j++)ring(orange,x,.469+j*.067,s*.624,.12,.018,pi/2);
   part('CV joint & shaft','Driveline',k*.17,.06,s*.61);disc(steel,x,.39,z*.445,.043,.73);for(let j=0;j<4;j++)disc(black,x,.39,s*(.568+j*.05),.085+j*.009,.038);
  }
 }
 part('Engine block','Engine',-1.15,.97,.18);box(steel,-1.48,.62,0,.704,.56,.808);box(black,-1.48,.902,0,.74,.087,.826);
 for(let j=0;j<7;j++)box(chrome,-1.48,.944,j*.105-.315,.63,.025,.034);
 for(const s of [-1,1]){disc(black,-1.853,.659,s*.185,.146,.092,'x');disc(steel,-1.911,.659,s*.185,.081,.029,'x')}
 part('Gearbox','Driveline',-.43,.48,.83);disc(steel,-.854,.48,0,.207,.57,'x');for(let j=0;j<5;j++)disc(black,-1.062+j*.094,.48,0,.22,.025,'x');
 part('Radiator','Cooling',-1.49,.61,.69);box(black,-2.088,.65,0,.102,.492,1.167);for(let i=-10;i<=10;i++)box(steel,-2.15,.65,i*.052,.03,.417,.016);
 part('Battery','Electrics',-.74,1.05,-1.46);box(black,-1.13,.73,-.564,.28,.31,.446);box(red,-1.13,.895,-.564,.285,.04,.446);for(let s of [-1,1])disc(chrome,-1.13,.93,-.564+s*.15,.035,.052,'y');
 part('Fuel tank','Engine',1.92,.45,-.15);box(steel,1.67,.51,0,.71,.28,1.04);for(let s of [-1,1])box(black,1.67,.51,s*.31,.735,.31,.066);
 part('Exhaust pipe','Exhaust/DPF',.83,-.15,1.72);disc(chrome,.31,.172,.16,.052,3.86,'x');disc(steel,1.63,.172,.16,.142,.67,'x');
 part('Diesel particulate filter','Exhaust/DPF',-.57,.09,1.96);disc(steel,-.46,.189,.16,.154,.62,'x');for(let s of [-1,1])disc(chrome,-.46+s*.27,.189,.16,.17,.044,'x');
 for(const s of [-1,1]){part('Seat','Cabin',.43,.88,s*.81);box(0x49525a,.083,.5,s*.43,.595,.199,.535);box(0x30363b,.36,.795,s*.43,.147,.664,.539,0,0,-.23);box(black,.455,1.224,s*.43,.156,.202,.302);box(orange,.256,.823,s*.43,.031,.582,.074,0,0,-.23)}
 part('Dashboard','Cabin',-.35,1.15,0);box(black,-.717,.785,0,.35,.246,1.58);box(steel,-.534,.785,0,.024,.028,1.5);
 part('Steering wheel','Cabin',-.25,1.05,-.66);add(new T.TorusGeometry(.178,.022,8,30),black,-.38,.89,-.472,0,pi/2,-.35);box(steel,-.38,.89,-.472,.046,.06,.33);
 const targets=[];
 for(const p of parts){
  const g=new T.BufferGeometry();
  for(const [key,attr] of [['pos','position'],['norm','normal'],['rgb','color']]){g.setAttribute(attr,new T.Float32BufferAttribute(p[key],3));delete p[key]}
  const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x393939,shininess:42});
  p.mesh=new T.Mesh(g,m);p.mesh.userData={system:p.system,name:p.name};scene.add(p.mesh);if(p.system)targets.push(p.mesh);
 }
 function texture(c){const el=document.createElement('canvas');el.width=el.height=128;const ctx=el.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,c);grad.addColorStop(1,'transparent');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(el)}
 const glow=texture('#ffbd62');
 for(const p of parts.filter(p=>p.name==='Light cluster')){
  const lamp=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}));lamp.position.set(-2.36,.77,Math.sign(p.delta.z)*.69);lamp.scale.set(1.06,.73,1);p.mesh.add(lamp);
 }
 const shadow=new T.Mesh(new T.PlaneGeometry(8,4.7),new T.MeshBasicMaterial({map:texture('#000'),transparent:true,depthWrite:false}));shadow.rotation.x=-pi/2;shadow.position.y=-.635;scene.add(shadow);
 const grid=new T.GridHelper(15,30,0xff713d,0x839396);grid.position.y=-.65;grid.material.transparent=true;grid.material.opacity=.13;scene.add(grid);
 scene.add(new T.HemisphereLight(0xe8f6ff,0x8e8881,.69));
 function light(c,i,x,y,z){const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)}
 light(0xfff4e3,.83,-4,6,3);light(0xb4e7ff,1.16,2,3,-5);light(0xff8645,.56,5,1,2);
 let angle=-.68,amount=0,visible=false,dirty=true,drag=null,raf=0,last=0,auto=hero;
 function request(){dirty=true;if(visible&&!raf)raf=requestAnimationFrame(draw)}
 function draw(now){
  raf=0;if(!visible)return;
  const spin=auto&&!reduce.matches&&!drag;
  if(spin)raf=requestAnimationFrame(draw);
  if(!dirty&&(!spin||now-last<32))return;
  if(spin)angle+=Math.min(50,now-last)*.000105;
  dirty=false;last=now;
  const aspect=stage.clientWidth/stage.clientHeight,span=Math.max((5.93+amount*4.92)/aspect,3.48+amount*3.64);
  camera.top=span/2;camera.bottom=-span/2;camera.left=-span*aspect/2;camera.right=-camera.left;camera.updateProjectionMatrix();
  const centre=.49+amount*.81;
  camera.position.set(12*Math.sin(angle),centre+3.4+amount*3.1,12*Math.cos(angle));camera.lookAt(0,centre,0);
  canvas.dataset.angle=angle.toFixed(4);renderer.render(scene,camera);
 }
 new ResizeObserver(()=>{renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<800?1.5:2));renderer.setSize(stage.clientWidth,stage.clientHeight,false);request()}).observe(stage);
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;request()}).observe(stage);
 reduce.addEventListener('change',request);
 canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,a:angle};canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>4){auto=false;angle=drag.a-dx*.012;request()}};
 canvas.onpointercancel=()=>{drag=null;request()};
 canvas.onpointerup=e=>{
  if(!drag)return;const tap=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6;drag=null;request();
  if(!hero&&tap){const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);const hit=ray.intersectObjects(targets,false)[0];if(hit){const data=hit.object.userData;pick(data.system,data.name)}}
 };
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();auto=false;angle+=e.key==='ArrowLeft'?-.18:.18;request()}};
 return {move(v){amount=v;for(const p of parts)p.mesh.position.copy(p.delta).multiplyScalar(v);canvas.dataset.explode=v;request()},highlight(system,name){for(const p of parts)p.mesh.material.emissive.setHex(p.system===system&&(!name||name===p.name)?0xff4c00:0);request()}};
};
})(window.THREE);
