import {figures,labels,figure} from "./figurines.js";
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import art0 from './upload/ribbon-bow.png';
import art1 from './upload/cherries.webp';
import art2 from './upload/Star.webp';
import art3 from './upload/camera.webp';
import art4 from './upload/Butterfly.webp';
import art5 from './upload/bubble-tea.webp';
import art6 from './upload/basketball.webp';
import art7 from './upload/Planet.webp';
import art8 from './upload/Cloud.webp';
import art9 from './upload/flower.webp';
import art10 from './upload/headphones.webp';
import art11 from './upload/lightning.png';
import art12 from './upload/heart-locket.webp';
import art13 from './upload/gamecontroller.webp';
import art14 from './upload/skateboard.webp';
import art15 from './upload/sneaker.webp';
const images=[art0,art1,art2,art3,art4,art5,art6,art7,art8,art9,art10,art11,art12,art13,art14,art15,...figures];
const names=['Bow','Cherries','Star','Camera','Butterfly','Bubble tea','Basketball','Planet','Cloud','Flower','Headphones','Lightning','Locket','Controller','Skateboard','Sneaker',...labels];
const styles=['School bag','Crossbody','Mini handbag','Tote bag'],palette=['#7595bc','#708c78','#d494a6','#e2cfae'];
function bag(k){
 const g=new T.Group(),w=[3.37,4,3.62,4.12][k],h=[3.65,2.38,2.65,3.28][k],top=1.14,bottom=top-h;
 const mat=(color,metalness=0)=>new T.MeshStandardMaterial({color,metalness,roughness:metalness?.23:.66});
 const fabric=mat(palette[k]),edge=mat(['#395171','#334f43','#9e5568','#874932'][k]),gold=mat(0xf3ce91,1),thread=mat(0xffedcd);
 function mesh(geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o}
 const box=(x,y,z,a,b,c,r,m)=>mesh(new RoundedBoxGeometry(a,b,c,5,r),m,x,y,z);
 const cord=(points,r,m)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),80,r,12),m);
 const stud=(x,y,z,r)=>mesh(new T.SphereGeometry(r,24,16),gold,x,y,z);
 function seam(x,y,z,a,b,r,m){
  const p=new T.Path();p.moveTo(-a+r,b);p.lineTo(a-r,b);p.quadraticCurveTo(a,b,a,b-r);p.lineTo(a,-b+r);p.quadraticCurveTo(a,-b,a-r,-b);p.lineTo(-a+r,-b);p.quadraticCurveTo(-a,-b,-a,-b+r);p.lineTo(-a,b-r);p.quadraticCurveTo(-a,b,-a+r,b);
  const line=new T.Line(new T.BufferGeometry().setFromPoints(p.getPoints(16)),new T.LineDashedMaterial({color:m.color,dashSize:.04,gapSize:.028}));line.computeLineDistances();line.position.set(x,y,z);g.add(line)
 }
 const body=box(0,top-h/2,0,w,h,1.04,k===0?.5:k===3?.13:.29,fabric);
 if(k>=2){
  const p=body.geometry.attributes.position;
  for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*(1+(k===2?-.17:.17)*p.getY(i)/h));
  body.geometry.computeVertexNormals();
 }
 if(k===0){
  cord([[-.47,1,0],[-.33,1.53,0],[.33,1.53,0],[.47,1,0]],.08,edge);
  for(const a of [-1,1])cord([[a*.69,.81,-.43],[a*.92,.36,-.96],[a*1.15,-1.43,-1.05],[a*1.31,-2.18,-.38]],.16,edge);
  box(0,-1.57,.6,2.94,1.43,.53,.24,edge);
  seam(0,-1.57,.868,1.29,.55,.16,thread);
  box(0,-1.24,.87,2.53,.049,.03,.015,fabric);box(.96,-1.35,.91,.09,.27,.05,.025,gold);
  box(0,-1.8,.87,.63,.29,.032,.016,mat(0xbc8158));seam(0,-1.8,.89,.27,.11,.03,thread);
  cord([[-1.68,-1,0],[-1.68,.63,0],[-1.39,1.11,0],[0,1.15,0],[1.39,1.11,0],[1.68,.63,0],[1.68,-1,0]],.028,edge);
 }else if(k===1){
  cord([[-1.97,.59,0],[-1.81,2.04,0],[-.93,3.21,0],[.62,3.33,0],[1.69,2.38,0],[1.97,.59,0]],.075,edge);
  box(0,.43,.5,3.91,1.54,.33,.16,edge);seam(0,.43,.668,1.83,.66,.19,thread);
  box(0,-.33,.68,.44,.32,.11,.05,gold);box(0,-.33,.75,.26,.076,.05,.02,edge);
 }else{
  const peak=k===2?2.42:3.05;
  for(const z of [-.48,.48]){
   cord([[-1,.91,z],[-.87,peak-.36,z],[0,peak,z],[.87,peak-.36,z],[1,.91,z]],k===2?.083:.1,edge);
   for(const x of [-1,1]){
    const low=k===2?.52:bottom+.02;
    box(x,(low+1.13)/2,z*1.12,.22,1.13-low,.075,.035,edge);
    seam(x,(low+1.13)/2,z*1.21,.076,(1.07-low)/2,.02,thread);stud(x,1,z*1.23,.049)
   }
  }
  box(0,bottom+.17,0,k===2?3.89:3.84,.35,1.07,.11,edge);
  if(k===2){box(0,-.88,.53,.62,.18,.05,.025,gold);seam(0,-.18,.524,1.54,1.13,.16,edge)}
 }
 for(const x of [-1.13,-.28,.46,1.2]){
  const pin=stud(x,.82,.646,.078);pin.scale.z=2.7;
  mesh(new T.TorusGeometry(.082,.021,12,32),gold,x,.787,.845).rotation.y=.98
 }
 return g
}
const silver=new T.MeshStandardMaterial({color:0xe4e7ed,metalness:.92,roughness:.21});
function clasp(art){
 const root=new T.Group(),link=new T.Group();root.add(link);
 function wire(pts,r){
  const path=new T.CatmullRomCurve3(pts.map(([x,y])=>new T.Vector3(x,y,0)));
  link.add(new T.Mesh(new T.TubeGeometry(path,40,r,10),silver))
 }
 wire([[.054,-.069],[.048,-.005],[0,.018],[-.052,-.007],[-.055,-.076],[-.019,-.148],[0,-.158],[.022,-.146]],.016);
 wire([[.015,-.146],[.042,-.103],[.055,-.063]],.011);
 wire([[-.043,-.105],[-.076,-.083]],.012);
 link.rotation.y=-.32;
 const ring=new T.Mesh(new T.TorusGeometry(.037,.009,10,32),silver);
 ring.position.y=-.182;ring.rotation.y=.85;root.add(ring);
 art.position.y=-.218;root.add(art);
 const extension=new T.Group();
 for(let i=0;i<5;i++){
  const next=ring.clone();next.position.y-=.059*(i+1);next.rotation.y=i%2?.85:-.67;
  extension.add(next)
 }
 root.add(extension);
 return root
}
async function fixed(src,i){
 const img=new Image();await new Promise((ok,fail)=>{img.onload=ok;img.onerror=()=>fail(new Error(names[i]));img.src=src});
 const c=document.createElement('canvas');c.width=384;c.height=512;
 const ctx=c.getContext('2d');ctx.drawImage(img,0,0,384,512);
 const data=ctx.getImageData(0,0,384,512).data;
 let l=384,t=512,r=0,b=0;
 for(let y=0;y<512;y++)for(let x=0;x<384;x++)if(data[(384*y+x)*4+3]>110){
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
 }
 // Replace baked clasps with the common 3D clasp, retaining the lower link.
 t+=Math.round((b-t)*({2:.35,4:.31,7:.32,8:.34,12:.33,13:.32,14:.29}[i]||0));
 const w=r-l+1,h=b-t+1;
 c.width=w;c.height=h;ctx.drawImage(img,l*img.width/384,t*img.height/512,w*img.width/384,h*img.height/512,0,0,w,h);
 if(i>=16)return {group:clasp(figure(img,i-16,silver)),thumb:c.toDataURL()};
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const group=new T.Group(),scale=Math.min(.61/w,1.01/h),anchor=[.5,.5,.5,.084,.5,.49,.5,.48,.5,.5,.5,.51,.5,.5,.69,.89][i];
 const geo=new T.PlaneGeometry(w*scale,h*scale);
 for(let j=-3;j<=3;j++){
  const layer=new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.44,color:Math.abs(j)===3?0xffffff:0xaaaaaa}));
  layer.position.set((.5-anchor)*w*scale,-h*scale*.5+.027,j*.009);group.add(layer)
 }
 group.rotation.z=i===3?-.72:i===15?.76:i===13?-.08:0;
 return {group:clasp(group),thumb:c.toDataURL()}
}
export function fitting(scene,$,frame){
 const bags=[],extras=[],holder=new T.Group(),rack=new T.Group(),personal=new T.Group();
 const spots=[-1.13,-.28,.46,1.2],sets=spots.map(()=>[]),motions=new Map();
 let current=0,loaded=false,spot=1;
 personal.add(holder);personal.position.set(spots[0],.77,.89);
 const motion=(obj,rate)=>({obj,rate,a:.11,v:0,rest:0,depth:0});
 const main=motion(personal,24);
 spots.forEach((_,n)=>{
  const btn=document.createElement('button');$('spots').append(btn);
  btn.onclick=()=>{spot=n;update();frame(current)}
 });
 const paths=['M9 43V19Q9 5 24 5Q39 5 39 19V43ZM15 26H33V38H15Z','M4 24H44V44H4ZM5 25Q24 -16 43 25M6 32H42','M9 19H39L44 43H4ZM14 19Q24 -9 34 19','M4 15H44L40 44H8ZM15 35V13C15 -1 33 -1 33 13V35'];
 styles.forEach((name,i)=>{
  const btn=document.createElement('button');
  btn.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><path stroke="#453b34" stroke-width="1.6" stroke-linejoin="round" fill="'+palette[i]+'" d="'+paths[i]+'"/></svg>'+name;
  btn.onclick=()=>{current=i;swap()};$('bags').append(btn)
 });
 function swap(){
  rack.clear();rack.add(bags[current]??=bag(current),personal);
  Array.from($('bags').children).forEach((el,i)=>el.setAttribute('aria-pressed',i===current));
  update();frame(current)
 }
 function update(){
  let total=0;
  sets.forEach((list,n)=>{
   const btn=$('spots').children[n];
   btn.textContent=['1 · Custom','2','3','4'][n]+' ('+list.length+')';
   btn.setAttribute('aria-pressed',n===spot);total+=list.length;
   list.forEach((i,j)=>{
    const state=motions.get(n+':'+i),offset=j-(list.length-1)/2;
    const long=list.length===3&&j===1;
    const art=state.obj.children[2];
    state.obj.children[3].visible=long;
    art.position.y=long?-.513:-.218;
    state.obj.scale.setScalar(.5);art.scale.setScalar(list.length===3?.78:list.length===2?.91:1);
    state.rest=offset*(list.length===2?.57:.46);
    state.depth=(i>=16?.18:.05)+.13*j+(n===0?.35:0);
    state.obj.position.set(spots[n]+offset*.047,.744+Math.abs(offset)*.014,.876+offset*.025);
    rack.add(state.obj)
   })
  });
  const selected=sets[spot];
  Array.from($('tray').children).forEach((el,i)=>{
   el.setAttribute('aria-pressed',selected.includes(i));el.disabled=!extras[i]||selected.length===3&&!selected.includes(i)
  });
  $('total').textContent='Spot '+(spot+1)+' · '+selected.length+' / 3';$('resetTray').disabled=!total
 }
 function toggle(i){
  const list=sets[spot],key=spot+':'+i;
  if(list.includes(i)){
   rack.remove(motions.get(key).obj);motions.delete(key);list.splice(list.indexOf(i),1)
  }else if(list.length<3){
   list.push(i);motions.set(key,motion(extras[i].clone(),36+i%5*4+list.length*3))
  }
  update();frame(current)
 }
 $('resetTray').onclick=()=>{for(const m of motions.values())rack.remove(m.obj);motions.clear();sets.forEach(s=>s.length=0);update()};
 function swing(dt,turn,pitch){
  function move(m){
   m.v+=T.MathUtils.clamp(turn*4.8+pitch*1.7,-1.5,1.5);
   for(let t=dt;t>0;t-=.008){
    const h=Math.min(t,.008);
    m.v-=h*(m.rate*Math.sin(m.a)+2.9*m.v);
    m.a+=m.v*h;
    if(Math.abs(m.a)>.39){m.a=Math.sign(m.a)*.39;m.v*=-.32}
   }
   m.obj.rotation.set(-m.depth-.22*Math.abs(m.a),.31*m.a,m.rest+m.a,'ZXY')
  }
  move(main);motions.forEach(move)
 }
 return {swing,enter(model){
  if(!loaded){
   loaded=true;
   let queue=Promise.resolve();images.forEach((src,i)=>{
    const btn=document.createElement('button');btn.textContent=names[i];btn.disabled=true;btn.style.order=i>=16?-1:0;$("tray").append(btn);
    queue=queue.then(async()=>{const {group,thumb}=await fixed(src,i);extras[i]=group;
    const img=new Image();img.src=thumb;img.alt='';btn.prepend(img);
    btn.onclick=()=>toggle(i);
    const icon=document.createElement('div');icon.className='clip';
    icon.innerHTML='<svg viewBox="0 0 20 34"><path d="M16 12C21 -2 0 -2 4 13L10 24L16 12M5 17L1 15" fill="none" stroke="#92959a" stroke-width="3"/><circle cx="10" cy="28" r="4" fill="none" stroke="#92959a" stroke-width="2"/></svg>';
    icon.style.left=({3:-13,15:13,14:5}[i]||0)+'px';btn.prepend(icon);
    update()}).catch(console.error)
   })
  }
  const s=1.55/new T.Box3().setFromObject(model).getSize(new T.Vector3()).y;
  holder.scale.setScalar(s);holder.position.set(0,-(model.userData.attachmentY+.96)*s,0);
  holder.add(model);scene.add(rack);swap()
 },leave(model){scene.add(model);scene.remove(rack)}}
}
