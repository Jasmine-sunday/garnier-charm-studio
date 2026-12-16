import * as T from 'three';
export const colors=['#ffffff','#ef3749','#174ac7','#dae0ea','#ecd195','#202124'],metals=['#e3e8ef','#ffc552','#efa293'];
const parts=['Rounded bezel','Flip cap','Shoulder','Thumb grip','Flip joint','Coloured closure','Eyelet seat','Flip lid','Screw collar','Pump ferrule','Atomizer','Rolled foot','Clear cover','Cover lip'];
const defaults=new WeakMap();
function accent(o,n){
 const m=o.material;
 if(!defaults.has(o)){
  if(!m.isShaderMaterial)o.material=m.clone();
  const a=o.material;
  defaults.set(o,a.isShaderMaterial?[a.uniforms.uColor.value.clone(),a.uniforms.uSheen.value.clone()]:a.clone())
 }
 const a=o.material,base=defaults.get(o);
 if(a.isShaderMaterial){
  a.uniforms.uColor.value.copy(base[0]);a.uniforms.uSheen.value.copy(base[1]);
  if(n>=0){a.uniforms.uColor.value.set(colors[n]);a.uniforms.uSheen.value.set(colors[n]).lerp(new T.Color(0xffffff),.2)}
 }else{
  a.copy(base);
  if(n>=0){
   if(o.name==='Clear cover'||o.name==='Cover lip'){a.opacity=1;a.transparent=false;a.depthWrite=true}
   a.color.set(colors[n]);
   if(n===3||n===4){a.metalness=1;a.roughness=.1}
   if(n===5){a.metalness=0;a.roughness=.88;a.clearcoat=0}
  }
 }
}
export function trim(root,{cap,dangle,metal}){
 const old=root.getObjectByName('Hardware');
 if(old){root.remove(old);old.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})}
 const g=new T.Group();g.name='Hardware';
 const alloy=new T.MeshStandardMaterial({color:metals[metal],metalness:1,roughness:.16});
 for(const o of root.children){
  if(parts.includes(o.name))accent(o,cap);
  if(['Anchor','Eyelet'].includes(o.name))o.material=alloy;
 }
 root.add(g);
 function add(name,geo,x,y,z,m=alloy){
  const o=new T.Mesh(geo,m);o.name=name;o.position.set(x,y,z);g.add(o);return o
 }
 const h=root.userData.attachmentY;
 const loop=(name,r,t,x,y,z)=>add(name,new T.TorusGeometry(r,t,12,64),x,y,z);
 loop('Connector',.135,.03,0,h+.044,0).rotation.y=Math.PI/2;
 for(const z of [-.031,.031])loop('Split ring',.425,.032,0,h+.536,z);
 if(!dangle)return;
 const pivot=new T.Group();pivot.name='Swing';pivot.position.set(.425,h+.536,0);g.add(pivot);
 const tilt={cream:.91,tube:.62,mist:.55,red:.51,blue:.51,serum:.42}[root.name];
 pivot.rotation.order='ZXY';pivot.rotation.x=-tilt;pivot.rotation.z=.16;
 const start=g.children.length;
 const x=0,y=-.42;
 for(let i=0;i<4;i++){
  const l=loop('Link',.078,.019,0,-i*.14,0);
  l.scale.y=1.31;l.rotation.y=i%2?.19:1.47;
 }
 loop('Pendant bail',dangle===5?.092:.081,.021,x,y-.128,0).rotation.y=dangle===5?1.52:1.18;
 const s=new T.Shape(),paint=new T.MeshPhysicalMaterial({color:[0,0x1549cf,0xffb532,0xe71736,0xffd459,0x064932,0xff7918,0x8bc9f3][dangle],roughness:.21,clearcoat:1,metalness:.18});
 if(dangle===5){
  const coin=new T.Group();coin.name='Dangle';pivot.add(coin);
  coin.position.set(0,y-.207,0);coin.rotation.x=tilt*.75;
  const silver=new T.MeshStandardMaterial({color:0xcccac7,metalness:.9,roughness:.32});
  const enamel=paint;
  enamel.clearcoatRoughness=.45;enamel.specularIntensity=.25;
  function part(name,geo,m,dy,z){
   const obj=new T.Mesh(geo,m);obj.name=name;obj.position.set(0,dy,z);coin.add(obj);return obj
  }
  function disc(r,hole){
   const shape=new T.Shape();shape.absarc(0,0,r,0,Math.PI*2);
   const cut=new T.Path();cut.absarc(0,.198,hole,0,Math.PI*2,true);shape.holes.push(cut);return shape
  }
  function relief(shape,depth,b){
   return new T.ExtrudeGeometry(shape,{depth,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:48})
  }
  part('Silver setting',relief(disc(.269,.038),.044,.006),silver,-.198,-.022);
  part('Forest green enamel',relief(disc(.247,.048),.058,.006),enamel,-.198,-.029);
  const glyphs=[];
  function polygon(points){
   const path=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));glyphs.push(path);return path
  }
  function roundLetter(x){
   const a=new T.Shape();a.absarc(x,0,25,.48,6.34);
   a.lineTo(x-6,1.4);a.lineTo(x-6,-4.4);a.lineTo(x+18,-4.4);
   a.absarc(x,0,18.6,-.24,-5.61,true);a.closePath();glyphs.push(a);
  }
  roundLetter(-127);
  const A=polygon([[-102,-24],[-82,24],[-76,24],[-55,-24],[-62,-24],[-69,-7],[-89,-7],[-96,-24]]);
  A.holes.push(new T.Path([new T.Vector2(-86,-1),new T.Vector2(-79,16),new T.Vector2(-72,-1)]));
  for(const x of [-49,115]){
   const r=new T.Shape();r.moveTo(x,-24);r.lineTo(x,24);r.lineTo(x+21,24);r.bezierCurveTo(x+39,24,x+41,-1,x+26,-5);
   for(const [u,v] of [[37,-24],[29,-24],[19,-6],[6,-6],[6,-24]])r.lineTo(x+u,v);
   const hole=new T.Path();hole.moveTo(x+6,0);hole.lineTo(x+21,0);hole.bezierCurveTo(x+33,0,x+33,18,x+21,18);hole.lineTo(x+6,18);r.holes.push(hole);glyphs.push(r)
  }
  polygon([[-4,-24],[-4,24],[2,24],[29,-14],[29,24],[35,24],[35,-24],[29,-24],[2,14],[2,-24]]);
  polygon([[46,-24],[46,24],[52,24],[52,-24]]);
  const e=new T.Shape();e.absarc(85,0,25,0,5.8);e.lineTo(100,-11);e.absarc(85,0,18.6,5.65,.34,true);e.lineTo(102,1);e.lineTo(78,1);e.lineTo(78,-4);e.lineTo(109.6,-4);e.closePath();glyphs.push(e);
  const letters=relief(glyphs,5,.85);letters.scale(.00142,.00142,.00142);
  for(const side of [-1,1]){
   part('Silver rim',new T.TorusGeometry(.263,.012,16,96),silver,-.198,side*.025);
   part('Silver eyelet',new T.TorusGeometry(.046,.01,16,56),silver,0,side*.029);
   part('Raised Garnier',letters,silver,-.198,side*.035).rotation.y=side<0?Math.PI:0
  }
  for(const o of g.children.slice(start))pivot.add(o);
  pivot.userData.tilt=tilt;return;
 }
 const rounded=shape=>new T.ExtrudeGeometry(shape,{depth:.09,bevelThickness:.052,bevelSize:.033,bevelSegments:6,curveSegments:36});
 const tint=color=>{const m=paint.clone();m.color.set(color);return m};
 if(dangle===7){
  const moon=new T.SphereGeometry(.274,160,100),pos=moon.attributes.position;
  const pits=[[-.41,.34,.31],[.39,-.35,.24],[-.19,-.59,.13],[.57,.35,.15],[.17,.59,.09],[-.68,-.13,.13],[.03,.02,.11],[.68,-.05,.085]];
  const rgb=[],v=new T.Vector3();
  for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i).normalize();
   let relief=0,tone=1;
   for(const [a,b,r] of pits){
    const d=Math.hypot(v.x-a,v.y-b,Math.abs(v.z)-Math.sqrt(1-a*a-b*b))/r;
    const rim=Math.exp(-(((d-.94)/.18)**2)),basin=Math.max(0,1-d*d);
    relief+=r*(.09*rim-.28*basin);tone+=.32*rim-.48*Math.sqrt(basin);
   }
   v.multiplyScalar(.274*(1+relief));pos.setXYZ(i,v.x,v.y,v.z*.81);
   rgb.push(tone,tone,Math.sqrt(tone));
  }
  moon.setAttribute('color',new T.Float32BufferAttribute(rgb,3));moon.computeVertexNormals();
  paint.vertexColors=true;paint.roughness=.48;paint.clearcoat=.25;
  const orb=new T.Mesh(moon,paint);orb.name='Dangle';orb.position.y=y-.455;pivot.add(orb);
  for(const link of g.children.slice(start))pivot.add(link);
  pivot.userData.tilt=Math.min(tilt,.52);return;
 }else if(dangle===6){
  s.moveTo(0,.135);
  s.bezierCurveTo(.225,.135,.18,-.01,.05,-.34);
  s.quadraticCurveTo(0,-.445,-.05,-.34);
  s.bezierCurveTo(-.18,-.01,-.225,.135,0,.135);
  const leaf=new T.Shape();
  leaf.moveTo(0,.12);
  leaf.bezierCurveTo(-.28,.225,-.17,.355,-.045,.232);
  leaf.bezierCurveTo(-.079,.42,.079,.42,.045,.232);
  leaf.bezierCurveTo(.17,.355,.28,.225,0,.12);
  add('Carrot leaves',rounded(leaf),x,y-.46,.01,tint(0x55b539));
 }else if(dangle===1){
  s.moveTo(0,.36);s.bezierCurveTo(-.52,.31,-.44,-.41,.04,-.36);s.quadraticCurveTo(.31,-.33,.35,-.077);s.bezierCurveTo(.015,-.32,-.29,.14,0,.36);
 }else if(dangle===2){
  s.moveTo(0,.36);s.bezierCurveTo(.55,.07,.21,-.51,-.34,-.36);s.bezierCurveTo(-.06,-.22,-.32,.08,0,.36);
 }else if(dangle===3){
  s.moveTo(0,.22);s.bezierCurveTo(-.25,.57,-.7,.15,0,-.35);s.bezierCurveTo(.7,.15,.25,.57,0,.22);
 }else{
  for(let i=0;i<10;i++){let a=i*Math.PI/5,r=i%2?.18:.36;s[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))}s.closePath()
 }
 const base=y-(dangle===3?.36:.46);
 add('Dangle',rounded(s),x,base,.01,paint);
 if(dangle===2){
  const tip=new T.Shape();tip.moveTo(-.34,-.36);tip.quadraticCurveTo(-.22,-.31,-.18,-.17);tip.lineTo(-.09,-.24);tip.lineTo(-.045,-.19);tip.lineTo(.02,-.33);tip.quadraticCurveTo(-.13,-.43,-.34,-.36);
  add('Cream tip',new T.ExtrudeGeometry(tip,{depth:.202,bevelEnabled:false}),x,base,-.046,tint(0xfff5df))
 }
 for(const obj of g.children.slice(start)){
  pivot.add(obj);
  if(['Dangle','Cream tip','Carrot leaves'].includes(obj.name)){
   obj.scale.setScalar(.72);obj.position.z=(obj.position.z-.055)*.72;
  }
 }
 pivot.userData.tilt=tilt;
}