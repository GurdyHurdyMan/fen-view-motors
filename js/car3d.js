(function(T){
'use strict';
window.carView=function(stage,hero,pick,reduce,interact){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,2,-2,.1,60),canvas=renderer.domElement;
 canvas.tabIndex=0;canvas.setAttribute('aria-label','3D car on a lift. Drag or use arrow keys to rotate.'+(hero?'':' Tap a part to inspect.'));
 stage.append(canvas);
 const V=T.Vector3,pi=Math.PI,paint=0x023e30,glass=0x08141f,black=0x0c1015,steel=0x829298,chrome=0xd1d9d9,orange=0xff5012,red=0xe02912;
 const parts=[];let current;
 // Bake primitive detail into one coloured buffer per independently moving part.
 function part(name,system,x,y,z){current={name,system,delta:new V(x,y,z),pos:[],norm:[],rgb:[],finish:[]};parts.push(current)}
 function add(g,col,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  if(g.index)g=g.toNonIndexed();g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
  const a=g.attributes,c=new T.Color(col);current.pos.push(...a.position.array);current.norm.push(...a.normal.array);
  for(let i=0;i<a.position.count;i++){
   current.rgb.push(c.r,c.g,c.b);
   current.finish.push(col===glass?.53:col===paint?.27:col===chrome?.39:col===steel?.16:col===0xffedbd||col===red?-.01:.018);
  }
 }
 function box(c,x,y,z,l,h,d,rx,ry,rz){add(new T.BoxGeometry(l,h,d),c,x,y,z,rx,ry,rz)}
 function disc(c,x,y,z,r,len,axis='z'){add(new T.CylinderGeometry(r,r,len,32),c,x,y,z,axis==='z'?pi/2:0,0,axis==='x'?pi/2:0)}
 function ring(c,x,y,z,r,t,rx=0){add(new T.TorusGeometry(r,t,8,36),c,x,y,z,rx)}
 function beam(c,a,b,r){const u=new V(...a),v=new V(...b),mid=u.clone().lerp(v,.5),g=new T.CylinderGeometry(r,r,u.distanceTo(v),8);g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.sub(u).normalize())));add(g,c,...mid.toArray())}
 function pipe(c,r,...points){for(let i=1;i<points.length;i++)beam(c,points[i-1],points[i],r)}
 // A shared grid gives each skin continuous normals before baking it into its assembly.
 function skin(c,n,m,point){
  const g=new T.BufferGeometry(),v=[],idx=[];
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const a=v.length/3,b=a+n+1;v.push(...point(i/n,j/m));
   if(i<n&&j<m)idx.push(a,a+1,b,b,a+1,b+1);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();add(g,c);
 }
 const mix=(a,b,t)=>a+(b-a)*t;
 function oval(c,x,y,z,l,h,d,tilt=0){const g=new T.SphereGeometry(1,24,12);g.scale(l,h,d);add(g,c,x,y,z,0,tilt)}
 function trim(c,r,points){add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),Math.max(8,points.length),r,6),c)}
 function line(c,r,f,n=16){trim(c,r,Array.from({length:n+1},(_,i)=>f(i/n)))}
 // Two low hydraulic runways; the jacks and rubber shoes never move with the car.
 part('Lift',null,0,0,0);
 for(const s of [-1,1]){
  const z=s*.81;
  box(0x252d32,0,-.094,z,5.02,.145,.57);box(orange,0,-.078,s*1.097,5.02,.05,.012);
  box(0x374149,0,-.023,z,5.02,.017,.57);box(black,0,-.43,z,3.85,.068,.46);
  for(const k of [-1,1]){
   box(black,1.42*k,-.009,z,.84,.022,.52);
   box(orange,k*2.49,-.083,z,.06,.15,.58);
   disc(0x374148,k*1.28,-.339,z,.187,.142,'y');disc(chrome,k*1.28,-.22,z,.122,.13,'y');
   disc(orange,k*1.28,-.289,z,.19,.039,'y');
   for(let j=0;j<4;j++)box(orange,k*(2.02+j*.11),-.011,z,.055,.012,.44,0,.32);
  }
 }
 part('Floor pan','Cabin',0,0,0);box(0x242e31,0,.29,0,3.85,.12,1.35);
 // Paired hard lines on the underside, with clips and branches to the brakes.
 for(const s of [-1,1]){
  pipe(steel,.011,[-1.42,.37,s*.7],[-1.3,.213,s*.55],[1.31,.213,s*.55],[1.42,.37,s*.7]);
  for(const x of [-1,0,1])box(black,x,.215,s*.55,.056,.052,.124);
 }
 pipe(0xb48350,.018,[1.5,.4,-.42],[1.27,.21,-.42],[-1.24,.21,-.42],[-1.38,.42,-.39]);
 box(black,-.19,.41,0,.36,.12,.19);beam(chrome,[-.19,.46,0],[-.14,.67,0],.018);box(black,-.14,.68,0,.075,.076,.068);
 part('Body shell','Cabin',.2,1.98,0);
 // Longitudinal stations: low nose, rising belt line and a shallow barrel roof.
 const belt=x=>1.023+.026*x-.115*Math.max(0,-x-1.49)**2;
 const width=x=>.943-.133*Math.max(0,Math.abs(x)-1.77)**2*4;
 const roof=(x,t)=>1.636-.069*(x-.44)**2-.063*t*t;
 const top=x=>roof(x,1)-.05;
 function side(x,v,s){return [x,mix(belt(x),top(x),v),s*(.883-.169*v+.016*Math.sin(v*pi))]}
 function pane(c,s,a,b,lo,hi){skin(c,14,8,(u,v)=>{const t=mix(lo,hi,v);return side(mix(a(t),b(t),u),t,s)})}
 function roofSkin(c,a,b,offset){skin(c,24,20,(u,v)=>{const x=mix(a,b,u),t=v*2-1;return [x,roof(x,t)-offset,t*.714]})}
 roofSkin(paint,-.404,1.271,0);roofSkin(black,-.404,1.271,.041);
 const A=v=>-1.112+.708*v-.066*Math.sin(pi*v),C=v=>1.928-.657*v+.087*Math.sin(pi*v);
 function screen(v,t,rear){
  const [x,y,z]=side((rear?C:A)(v),v,1);
  return [x+(rear?1:-1)*(.087*(1-v)+.025)*(1-t*t),y+.05*v+.063*(1-t*t),z*t];
 }
 skin(glass,22,12,(u,v)=>screen(v,u*2-1,false));
 for(const z of [-.42,.42]){
  line(black,.012,t=>{const p=screen(.078+.072*t,z-.313+.66*t,false);p[0]-=.014;return p});
  beam(steel,screen(.014,z+.26,false),screen(.135,z,false),.009);
 }
 oval(black,.997,1.62,0,.113,.034,.06);beam(black,[1,1.63,0],[1.16,1.87,0],.009);
 beam(black,[-.59,1.405,0],[-.49,1.338,0],.018);box(black,-.49,1.337,0,.046,.1,.284);box(steel,-.465,1.337,0,.009,.071,.256);
 box(0x293135,1.32,.905,0,.81,.05,1.58);
 // Shoulder, swage, undercut and a rolled sill. Cut the lower boundary around each tyre.
 function flank(x,v,s,bottom=.29){
  const h=mix(bottom,belt(x),v),t=(h-.29)/(belt(x)-.29);
  const w=width(x)-.057*(1-t)**4+.014*Math.sin(t*pi)-.06*t**18+.018*Math.exp(-((t-.836)**2)*240);
  return [x,h,s*w];
 }
 for(const s of [-1,1]){
  line(paint,.036,v=>screen(v,s,false));line(paint,.047,t=>{const p=side(mix(-.404,1.271,t),1,s);p[1]+=.013;return p});
  pane(paint,s,v=>1.024-.05*v,C,0,1);
  // Fixed quarter light set into the C-pillar.
  skin(glass,12,8,(u,v)=>{const t=.07+.77*v,p=side(mix(1.068-.05*v,1.681-.54*v,u),t,s);p[2]+=.009*s;return p});line(paint,.05,v=>screen(v,s,true));
  pane(black,s,()=>.098,()=>.196,0,1);
  box(black,0,.254,s*.886,2,.095,.12);line(paint,.045,t=>[t*1.94-.97,.309,.89*s]);
  line(steel,.008,t=>[t*1.94-.97,.264,.947*s]);
  for(const k of [-1,1]){
   const wheel=k*1.42;
   const arch=t=>[wheel-.435*Math.cos(t*pi),.39+.44*Math.sin(t*pi),s*.971];
   skin(paint,44,22,(u,v)=>{const [x,y]=arch(u),p=flank(x,v,s,y);p[2]=mix(p[2],s*.971,(1-v)**6);return p});
   skin(black,44,2,(u,v)=>{const [x,y]=arch(u);return [x,y,s*mix(.61,.971,v)]});
   line(0x0e191a,.022,arch,44);line(paint,.017,t=>{const p=arch(t);p[1]+=.025;return p},44);
   skin(paint,14,22,(u,v)=>flank(k*mix(1.855,2.19,u),v,s));
   skin(paint,8,16,(u,v)=>{const [x,y,z]=flank(k*2.19,v,s);return [x+k*(k===1?.05:.081)*Math.sin(u*pi/2),y-.09*u*v,z*(1-.38*u*u)]});
   for(const j of [-1,1])box(black,wheel+j*.442,.345,s*.889,.028,.12,.146);
   skin(paint,6,22,(u,v)=>flank(k*mix(.928,.985,u),v,s));
   skin(paint,20,6,(u,v)=>{const x=k*mix(.928,2.19,u);return [x,belt(x)+.014*Math.sin(pi*v)-.07*v*Math.max(0,k*x-1.92)*3,s*mix(width(x)-.06,.665,v)]});
  }
 }
 part('Bonnet','Engine',-1.87,2.19,-.34);
 function hood(u,v){const x=mix(-2.279+.129*v*v,-1.198+.102*v*v,u);return [x,belt(x)+.064*(1-v*v)+.045*Math.sin(pi*u)+.019*Math.exp(-((Math.abs(v)-.77)**2)*180),v*mix(.759,.882,u)]}
 skin(paint,24,40,(u,v)=>hood(u,2*v-1));
 for(const s of [-1,1])line(black,.008,t=>hood(t,s*.921));
 part('Boot lid','Cabin',1.92,1.48,0);
 skin(glass,22,12,(u,v)=>screen(v,u*2-1,true));
 skin(paint,24,12,(u,v)=>{const t=u*2-1;return [mix(2.26-.102*t*t,2.015-.087*t*t,v)+.051*Math.sin(pi*v),mix(.611,1.14-.063*t*t,v),t*.883]});
 oval(paint,1.311,1.538,0,.145,.045,.715);box(red,1.438,1.565,0,.026,.023,.39);
 beam(black,[1.991,1.17,0],[1.946,1.19,.472],.013);box(black,2.204,.952,0,.048,.037,.247);
 for(const s of [-1,1]){
  for(const front of [false,true]){
   part('Door','Cabin',front?-.24:.18,1.46,s*2.65);
   const x0=front?-.928:.153,x1=front?.142:.928;
   skin(paint,15,24,(u,v)=>flank(mix(x0,x1,u),v,s,.333));
   const a=front?v=>A(v)+.037:()=>.191,b=front?()=>.1:v=>1.031-.049*v;
   pane(glass,s,a,b,0,.96);
   line(black,.026,t=>side(mix(a(.965),b(.965),t),.965,s));
   line(chrome,.011,t=>side(mix(a(0),b(0),t),0,s));
   line(black,.008,v=>flank(x1,v,s,.333));
   oval(black,x1-.167,.876,s*.958,.122,.036,.022);oval(chrome,x1-.167,.886,s*.98,.106,.016,.014);
  }
  beam(black,[-.857,1.013,s*.872],[-.795,1.077,s*1.054],.039);
  oval(paint,-.808,1.093,s*1.085,.099,.069,.13);oval(black,-.762,1.093,s*1.085,.068,.067,.129);oval(chrome,-.724,1.094,s*1.085,.045,.057,.11);
  oval(orange,-.855,1.081,s*1.177,.047,.009,.039);
  part('Light cluster','Electrics',-1.69,.68,1.45*s);
  oval(orange,-1.008,.863,s*.958,.055,.019,.015);
  oval(black,-2.17,.806,s*.669,.09,.12,.295,s*.36);
  for(const z of [.547,.752]){
   const x=-2.318+(z-.547)*.362,y=.786+(z-.547)*.212,r=z<.6?.088:.07;
   disc(steel,x,y,s*z,r,.056,'x');add(new T.TorusGeometry(r,.012,6,32),chrome,x-.028,y,s*z,0,pi/2);
   oval(0xffedbd,x-.026,y,s*z,.029,r*.83,r*.83);
  }
  line(0xffedbd,.012,t=>[-2.302+.166*t*t,.708+.083*t*t,s*(.44+.448*t)]);
  oval(orange,-2.121,.826,s*.89,.058,.032,.036);
  part('Tail light','Electrics',1.12,.44,s*1.38);
  oval(red,2.227,.838,s*.706,.122,.101,.263,-s*.45);oval(orange,2.306,.843,s*.771,.041,.018,.148,-s*.45);
 }
 for(const k of [-1,1]){
  part('Bumper','Cabin',k*1.84,.06,0);
  // Wrap the valance around to meet both wheel returns.
  function lip(t,v){return [k*(2.327-.205*t**6-.078*(2*v-1)**4),.252+.422*v+.026*t*t,.922*t]}
  skin(paint,44,14,(u,v)=>lip(2*u-1,v));
  line(black,.033,t=>lip(2*t-1,.02),36);line(steel,.009,t=>lip(2*t-1,.104),36);
  for(const s of [-1,1]){
   skin(paint,9,12,(u,v)=>{const [x,y,z]=lip(s,v);return [mix(x,k*1.855,u),y,z+s*.023*Math.sin(pi*u)]});
   oval(black,k*2.25,.444,s*.73,.073,.091,.158,-s*k*.44);
   if(k<0){disc(chrome,-2.339,.45,s*.697,.053,.027,'x');disc(0xffedbd,-2.355,.45,s*.697,.042,.023,'x')}
  }
  if(k<0){
   skin(black,26,6,(u,v)=>[-2.29+.165*(2*u-1)**4,.649+(.309-.064*(2*u-1)**2)*v,(2*u-1)*.88]);
   for(let j=0;j<5;j++)box(0x65757b,-2.305,.692+j*.049,0,.025,.012,.855);
   line(chrome,.012,t=>[-2.314,.915+.024*(2*t-1)**2,t*.872-.436]);
   disc(chrome,-2.327,.805,0,.082,.028,'x');disc(paint,-2.348,.805,0,.065,.018,'x');
   for(const s of [-1,1])beam(chrome,[-2.36,.772,0],[-2.36,.841,s*.034],.009);
  }
  box(black,k*2.333,.465,0,.028,.171,1.04);
  for(let j=-10;j<=10;j++)box(0x374046,k*2.349,.465,j*.048,.009,.156,.008);
  box(k===1?0xffce45:chrome,k*2.36,.46,0,.025,.122,.49);
  // Raised FV monogram, read from either end.
  const plate=(y,z,h,w,a=0)=>box(black,k*2.377,y,k*z,.009,h,w,a);
  plate(.46,.074,.085,.016);plate(.495,.046,.015,.059);plate(.46,.051,.014,.046);
  for(const s of [-1,1]){plate(.46,-.047+s*.017,.087,.016,k*s*.4);plate(.46,s*.208,.014,.014)}
  for(const s of [-1,1]){
   const x=k*1.42,y=.39,z=s*.84;
   part('Wheel & tyre','Driveline',k*.66,.17,s*2.28);
   const profile=[[.26,-.113],[.338,-.124],[.378,-.106],[.39,-.081],[.39,.081],[.378,.106],[.34,.126],[.287,.13],[.26,.113],[.26,-.113]];
   add(new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),64),0x171a1e,x,y,z,pi/2);
   for(const r of [.305,.343])add(new T.TorusGeometry(r,.003,4,56),0x393c3d,x,y,z+s*.129);
   ring(chrome,x,y,z+s*.13,.267,.014);
   for(let j=0;j<5;j++){
    const a=j*2*pi/5;
    for(const dir of [-1,1]){
     const angle=a+dir*.186;
     box(chrome,x+.159*Math.cos(angle),y+.159*Math.sin(angle),z+s*.129,.214,.023,.028,0,0,a+dir*.29);
    }
    disc(black,x+.06*Math.cos(a),y+.06*Math.sin(a),z+s*.16,.012,.018);
   }
   disc(steel,x,y,z+s*.132,.083,.049);disc(chrome,x,y,z+s*.16,.044,.016);disc(paint,x,y,z+s*.169,.034,.008);
   beam(black,[x+.14,y+.17,z+s*.117],[x+.16,y+.187,z+s*.157],.009);
   part('Brake disc','Brakes',k*.38,.3,s*1.64);disc(steel,x,y,z,.245,.065);ring(chrome,x,y,z+s*.035,.214,.007);disc(black,x,y,z,.085,.139);
   part('Caliper','Brakes',k*.29,.49,s*1.52);box(red,x-.178,y,z,.113,.232,.135);
   part('Strut & spring','Suspension',k*.21,.79,s*.81);disc(chrome,x,.594,s*.624,.054,.573,'y');for(let j=0;j<6;j++)ring(orange,x,.469+j*.067,s*.624,.12,.018,pi/2);
   part('CV joint & shaft','Driveline',k*.17,.06,s*.61);disc(steel,x,.39,z*.445,.043,.73);for(let j=0;j<4;j++)disc(black,x,.39,s*(.568+j*.05),.085+j*.009,.038);
  }
 }
 part('Engine block','Engine',-1.15,.97,.18);box(steel,-1.48,.62,0,.704,.56,.808);box(black,-1.48,.902,0,.74,.087,.826);
 for(let j=0;j<7;j++)box(chrome,-1.48,.944,j*.105-.315,.63,.025,.034);
 for(const s of [-1,1]){disc(black,-1.853,.659,s*.185,.146,.092,'x');disc(steel,-1.911,.659,s*.185,.081,.029,'x')}
 // Accessory drive, alternator, oil dipstick and coolant hoses.
 for(const s of [-1,1]){
  box(black,-1.878,.659+s*.142,0,.05,.022,.376);
  disc(chrome,-1.933,.659,s*.185,.03,.024,'x');
  pipe(black,.032,[-1.44,.763,s*.397],[-1.59,.819,s*.491],[-1.92,.819,s*.491],[-2.036,.728,s*.459]);
  box(steel,-1.8,.819,s*.491,.036,.074,.072);
 }
 disc(chrome,-1.744,.507,.431,.11,.234,'x');
 for(let i=0;i<4;i++)disc(0x384247,-1.69-i*.04,.507,.431,.112,.016,'x');
 disc(black,-1.879,.507,.431,.069,.056,'x');
 beam(steel,[-1.285,.61,.407],[-1.298,.91,.467],.012);add(new T.TorusGeometry(.034,.011,5,12),0xffcb27,-1.298,.934,.467);
 for(let i=0;i<4;i++){
  const x=-1.73+.14*i;
  pipe(0xb49879,.032,[x,.687,.4],[x,.649,.49],[x,.432,.482],[-1.62,.26,.234],[-1.62,.172,.16]);
 }
 part('Gearbox','Driveline',-.43,.48,.83);disc(steel,-.854,.48,0,.207,.57,'x');for(let j=0;j<5;j++)disc(black,-1.062+j*.094,.48,0,.22,.025,'x');
 part('Radiator','Cooling',-1.49,.61,.69);box(black,-2.088,.65,0,.102,.492,1.167);for(let i=-10;i<=10;i++)box(steel,-2.15,.65,i*.052,.03,.417,.016);
 part('Battery','Electrics',-.74,1.05,-1.46);box(black,-1.13,.73,-.564,.28,.31,.446);box(red,-1.13,.895,-.564,.285,.04,.446);for(let s of [-1,1])disc(chrome,-1.13,.93,-.564+s*.15,.035,.052,'y');
 for(const s of [-1,1]){
  const z=-.564+s*.15,c=s===1?red:black;
  box(c,-1.154,.947,z,.102,.042,.078);box(chrome,-1.13,.969,z,.034,.012,.034);
  pipe(c,.017,[-1.18,.947,z],[-1.31,.947,z],[-1.339,.824,z],[-1.339,.638,-.55]);
 }
 part('Fuel tank','Engine',1.92,.45,-.15);box(steel,1.67,.51,0,.71,.28,1.04);for(let s of [-1,1])box(black,1.67,.51,s*.31,.735,.31,.066);
 part('Exhaust pipe','Exhaust/DPF',.83,-.15,1.72);pipe(steel,.054,[1.9,.172,.16],[2.046,.179,.57],[2.31,.19,.57]);disc(chrome,2.289,.19,.57,.065,.145,'x');disc(black,2.365,.19,.57,.052,.01,'x');disc(chrome,.31,.172,.16,.052,3.86,'x');disc(steel,1.63,.172,.16,.142,.67,'x');
 part('Diesel particulate filter','Exhaust/DPF',-.57,.09,1.96);disc(steel,-.46,.189,.16,.154,.62,'x');for(let s of [-1,1])disc(chrome,-.46+s*.27,.189,.16,.17,.044,'x');
 for(const s of [-1,1]){part('Seat','Cabin',.43,.88,s*.81);box(0x49525a,.083,.5,s*.43,.595,.199,.535);box(0x30363b,.36,.795,s*.43,.147,.664,.539,0,0,-.23);box(black,.455,1.224,s*.43,.156,.202,.302);box(orange,.256,.823,s*.43,.031,.582,.074,0,0,-.23)}
 part('Dashboard','Cabin',-.35,1.15,0);box(black,-.717,.785,0,.35,.246,1.58);box(steel,-.534,.785,0,.024,.028,1.5);
 for(let i=0;i<3;i++){
  const z=-.614+i*.135;
  beam(steel,[-.751,.67,z],[-.593,.474,z],.014);box(black,-.59,.473,z,.03,.111,.082,0,0,-.32);
  for(const y of [.447,.479,.511])box(steel,-.57+(y-.479)*.33,y,z,.008,.01,.067);
 }
 box(0xe8e2c9,-.947,.828,-.285,.137,.136,.167);disc(black,-.947,.911,-.285,.064,.04,'y');
 part('Steering wheel','Cabin',-.25,1.05,-.66);add(new T.TorusGeometry(.178,.022,8,30),black,-.38,.89,-.472,0,pi/2,-.35);box(steel,-.38,.89,-.472,.046,.06,.33);
 // Six tiny studio cards. Their bright bands bend along the stamped metal and glass.
 const studio=new T.CubeTexture(Array.from({length:6},(_,face)=>{
  const el=document.createElement('canvas');el.width=el.height=128;
  const ctx=el.getContext('2d'),g=ctx.createLinearGradient(0,0,0,128);
  for(const [t,c] of [[0,'#517184'],[.2,'#839ca8'],[.235,'#f4ffff'],[.30,'#d3eeee'],[.32,'#405968'],[.46,'#11191e'],[.52,'#080d11'],[.71,'#586363'],[1,'#0b1419']])g.addColorStop(t,c);
  ctx.fillStyle=face===2?'#517184':face===3?'#0b1419':g;ctx.fillRect(0,0,128,128);
  if(face!==3){ctx.fillStyle='#fff9ec';ctx.fillRect(22,12,face===2?83:7,face===2?16:42);ctx.fillRect(97,16,4,34)}
  return el;
 }));studio.needsUpdate=true;
 const normal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x22262a,shininess:76});
 normal.onBeforeCompile=shader=>{
  shader.uniforms.studio={value:studio};
  shader.vertexShader='attribute float finish; varying float sheen;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n sheen=finish;');
  shader.fragmentShader='uniform samplerCube studio; varying float sheen;\n'+shader.fragmentShader.replace('#include <envmap_fragment>',`
   vec3 R=inverseTransformDirection(reflect(vec3(0.,0.,-1.),normal),viewMatrix);
   float rim=pow(1.-abs(normal.z),3.);
   outgoingLight+=textureCube(studio,R).rgb*sheen*(.6+rim);
   if(sheen<0.)outgoingLight=diffuseColor.rgb*1.18;
  `);
 };
 // Separate inspection materials keep the original colours and reflection response untouched.
 const slate=new T.MeshPhongMaterial({color:0x536676,vertexColors:true,emissive:0x19232c,side:T.DoubleSide,specular:0x12181c});
 slate.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',
  'diffuseColor.rgb*=.33+.76*dot(vColor.rgb,vec3(.3,.59,.11));')};
 const hi=new T.MeshPhongMaterial({color:0x7c7117,emissive:0xff7200,side:T.DoubleSide,specular:0x8e7734});
 hi.onBeforeCompile=shader=>{
  // Bring selected assemblies in front of occluders, retaining their own depth ordering.
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n gl_Position.z=gl_Position.z*.36-.64*gl_Position.w;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_fragment>',
   'outgoingLight=mix(outgoingLight,vec3(1.,1.,.62),smoothstep(.54,.94,1.-abs(normal.z)));');
 };
 const targets=[];
 for(const p of parts){
  const g=new T.BufferGeometry();
  for(const [key,attr] of [['pos','position'],['norm','normal'],['rgb','color'],['finish','finish']]){g.setAttribute(attr,new T.Float32BufferAttribute(p[key],key==='finish'?1:3));delete p[key]}
  p.mesh=new T.Mesh(g,normal);p.mesh.userData={system:p.system,name:p.name};scene.add(p.mesh);if(p.system)targets.push(p.mesh);
 }
 function texture(c){const el=document.createElement('canvas');el.width=el.height=128;const ctx=el.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,c);grad.addColorStop(1,'transparent');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(el)}
 const glow=texture('#ffbd62');
 for(const p of parts.filter(p=>p.name==='Light cluster')){
  const lamp=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,opacity:.48,blending:T.AdditiveBlending,depthWrite:false}));lamp.position.set(-2.36,.77,Math.sign(p.delta.z)*.69);lamp.scale.set(1.06,.73,1);p.mesh.add(lamp);
 }
 const shadow=new T.Mesh(new T.PlaneGeometry(8,4.7),new T.MeshBasicMaterial({map:texture('#000'),transparent:true,depthWrite:false}));shadow.rotation.x=-pi/2;shadow.position.y=-.469;scene.add(shadow);
 const grid=new T.GridHelper(15,30,0xff713d,0x839396);grid.position.y=-.48;grid.material.transparent=true;grid.material.opacity=.078;scene.add(grid);
 scene.add(new T.HemisphereLight(0xe8f6ff,0x8e8881,.59));
 function light(c,i,x,y,z){const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)}
 light(0xfff4e3,.69,-4,6,3);light(0xb4e7ff,.83,2,3,-5);light(0xff8645,.56,5,1,2);
 let pulseStart=null;
 function focus(match,pulse){
  const active=parts.some(match);
  for(const p of parts){
   p.mesh.material=!active?normal:match(p)?hi:slate;
   for(const glow of p.mesh.children)glow.visible=!active;
  }
  hi.emissiveIntensity=1;pulseStart=pulse&&!reduce.matches?performance.now():null;
  request();
 }
 let angle=-.68,goal=angle,amount=0,visible=false,dirty=true,drag=null,raf=0,last=0,auto=hero;
 function request(){dirty=true;if(visible&&!raf)raf=requestAnimationFrame(draw)}
 function draw(now){
  raf=0;if(!visible)return;
  const spin=auto&&!reduce.matches&&!drag;
  const moving=Math.abs(goal-angle)>.0001;
  if(moving||spin||pulseStart!==null)raf=requestAnimationFrame(draw);
  if(!dirty&&!moving&&((!spin&&pulseStart===null)||now-last<32))return;
  if(pulseStart!==null){
   const t=Math.max(0,(now-pulseStart)/2500);
   if(reduce.matches||t>=1)pulseStart=null;
   hi.emissiveIntensity=pulseStart===null?1:1+.56*Math.sin(2*pi*t)**2;
  }
  if(spin)goal=angle+=Math.min(50,now-last)*.000105;
  else angle+= (goal-angle)*(reduce.matches?1:1-Math.exp(-Math.min(55,now-last)/58));
  dirty=false;last=now;
  const aspect=stage.clientWidth/stage.clientHeight,span=Math.max((5.56+amount*5.12)/aspect,3.51+amount*3.61);
  camera.top=span/2;camera.bottom=-span/2;camera.left=-span*aspect/2;camera.right=-camera.left;camera.updateProjectionMatrix();
  const centre=.54+amount*.81;
  camera.position.set(12*Math.sin(angle),centre+3.4+amount*3.1,12*Math.cos(angle));camera.lookAt(0,centre,0);
  canvas.dataset.angle=angle.toFixed(4);renderer.render(scene,camera);
 }
 new ResizeObserver(()=>{renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<800?1.5:2));renderer.setSize(stage.clientWidth,stage.clientHeight,false);request()}).observe(stage);
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;request()}).observe(stage);
 reduce.addEventListener('change',request);
 canvas.onpointerdown=e=>{goal=angle;drag={x:e.clientX,y:e.clientY,a:angle};canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>4){interact();auto=false;goal=drag.a-dx*.01;request()}};
 canvas.onpointercancel=()=>{drag=null;request()};
 canvas.onpointerup=e=>{
  if(!drag)return;const tap=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6;drag=null;request();
  if(!hero&&tap){const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);const hit=ray.intersectObjects(targets,false)[0];if(hit){const data=hit.object.userData;pick(data.system,data.name)}}
 };
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();interact();auto=false;goal+=e.key==='ArrowLeft'?-.18:.18;request()}};
 return {move(v){amount=v;for(const p of parts)p.mesh.position.copy(p.delta).multiplyScalar(v);canvas.dataset.explode=v;request()},
  highlight(system,name,pulse){focus(p=>p.system===system&&(!name||name===p.name),pulse)},
  highlightParts(names){focus(p=>names.includes(p.name),names.length>0)}};
};
})(window.THREE);
