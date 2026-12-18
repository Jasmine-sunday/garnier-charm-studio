import logo from './upload/G×U green leaf circle logo.webp';
document.getElementById('logo').src=logo;
import {trim,colors,metals} from "./trim.js";
import {backLabel,specs} from "./back.js";
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';
import {buildCharm} from './charms.js';
const $=id=>document.getElementById(id);
const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));$('stage').append(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.01,100),controls=new OrbitControls(camera,renderer.domElement);
scene.environment=new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.035).texture;
const room=scene.environment;
let chrome;
function studio(){
 const w=1024,h=512,data=new Float32Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const a=(x/w-.5)*360,v=y/h;
   const band=(center,width)=>Math.exp(-(((a-center)/width)**8));
   const sky=.35+.65*v+.6*Math.exp(-(((v-.76)/.1)**2));
   const light=sky*(.09+.88*band(90,42)+.63*band(-90,48)
     +2.6*band(24,11)+2.1*band(151,13)+1.85*band(-24,6)
     +1.7*band(-153,10)+.85*band(44,3)+.8*band(132,3))
     +2.3*Math.exp(-(((v-.82)/.039)**2))+.36*Math.exp(-(((v-.21)/.06)**2));
   data.set([light*.97,light,light*1.055,1],4*(y*w+x));
 }
 const src=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);
 src.mapping=T.EquirectangularReflectionMapping;src.needsUpdate=true;
 const pm=new T.PMREMGenerator(renderer),env=pm.fromEquirectangular(src).texture;
 src.dispose();pm.dispose();return env;
}
const key=new T.DirectionalLight(0xffffff,1.06);key.position.set(-4,6,4);scene.add(key);
controls.enablePan=false;controls.enableDamping=true;let running=true;
let model,serial=0;
const cache={};
let view='front',active='cream';
const keyID=id=>'gxu.steps.name.'+id,ids={};
for(const id in specs){try{ids[id]=localStorage.getItem(keyID(id))||''}catch{ids[id]=''}}
function spin(on){running=on;$('spin').textContent=on?'Pause spin':'360° Spin';$('spin').setAttribute('aria-pressed',on)}
function mark(){document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view))}
function pose(mode){
 if(!model)return;
 view=mode;mark();
 const id=model.name,cream=id==='cream',back=view==='back',studio=view==='studio';
 const w=specs[id][2],y=back?specs[id][3]:.54;
 const d=back?.73+Math.max(w*2.2,w*2.65/camera.aspect):Math.max(cream?4.62:5.65,(cream?4.7:3.85)/camera.aspect)*2.35;
 controls.enableDamping=false;controls.update();controls.target.set(0,y,0);
 camera.position.set(studio?-d*.62:0,y+(studio?d*.12:0),back?-d:d);
 controls.minDistance=1.45;controls.maxDistance=Math.max(22,d*2);controls.update();controls.enableDamping=true;
}
controls.addEventListener('start',()=>{view='';mark()});
import {fitting} from './studio.js';
let mixing=false,bagIndex=0,detailMode=false,oldEnv;
const fittingRoom=fitting(scene,$,frameBag);
function frameBag(i=bagIndex){
 bagIndex=i;
 const y=detailMode?.04:[-.46,1.07,.42,.44][i];
 const d=Math.max(detailMode?5.1:[9.6,10.8,9.4,11.9][i],(detailMode?8.2:9.7)/camera.aspect);
 controls.enableDamping=false;controls.update();controls.target.set(0,y,0);
 camera.position.set(0,y+d*.074,d);controls.maxDistance=d*2;controls.update();controls.enableDamping=true;
 $('whole').setAttribute('aria-pressed',!detailMode);$('closeup').setAttribute('aria-pressed',detailMode)
}
$('whole').onclick=()=>{detailMode=false;frameBag()};
$('closeup').onclick=()=>{detailMode=true;frameBag()};
function toggleStudio(on){
 mixing=on;document.body.classList.toggle('mixing',on);
 document.querySelector('main').hidden=on;$('mix').hidden=!on;
 $('save').textContent=on?'Charm GLB ↓':'Download GLB ↓';
 if(on){oldEnv=scene.environment;scene.environment=oldEnv===room?room:oldEnv;detailMode=false;fittingRoom.enter(model)}
 else{fittingRoom.leave(model);scene.environment=oldEnv;pose('back');ui()}
}
$('editCharm').onclick=()=>toggleStudio(false);
function resize(){
 const {clientWidth:w,clientHeight:h}=$('stage');renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();if(mixing)return frameBag();if(model&&view){const run=running;pose(view);spin(run)};
}
new ResizeObserver(resize).observe($('stage'));resize();
function paint(){
 const value=ids[model.name];backLabel(model,config().finish,value);
 $('count').textContent=split(value).length+' / 12';$('clear').disabled=!value;
}
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
const split=s=>segmenter?Array.from(segmenter.segment(s),o=>o.segment):Array.from(s);
function edit(){
 const input=$('custom'),s=split(input.value).slice(0,12).join('');
 if(input.value!==s)input.value=s;
 ids[active]=s;try{localStorage.setItem(keyID(active),s)}catch{}
 paint();if(view!=='back')pose('back');
}
$('custom').onfocus=()=>pose('back');$('custom').onclick=()=>pose('back');
$('custom').oninput=e=>{if(!e.isComposing)edit()};$('custom').oncompositionend=edit;
$('clear').onclick=()=>{$('custom').value='';edit();$('custom').focus()};
const products=Object.keys(specs),names=['Dry Touch','SuperUV','UV Mist','Ruby Heart','Royal Moon','Vitamin C'];
const configs=Object.fromEntries(products.map(id=>[id,{finish:'original',cap:-1,dangle:0,metal:0}]));
const config=()=>configs[active];
const steps=['Product & material','Ring & dangle','Hardware','Back ID'];
const titles=['Product Silhouette','Keyring & Dangle Charm','Metal Hardware Finish','Engraving & embroidery'];
const finishes=['original','metallic','softtoy'];
let step=0;
function swatch(color,i,material){
 if(material)return ['linear-gradient(130deg,#f7fbff,#c7e5fb,#effaff)','linear-gradient(135deg,#f7f7fa,#72727d 51%,#ebedf2)','repeating-linear-gradient(75deg,#ffffff25 0 1px,transparent 1px 3px),linear-gradient(135deg,#fffbdc,#ffe487)'][i];
 if(step===1&&i===5)return 'radial-gradient(circle at 40% 30%,#387965,#06422f 64%,#eee 65%,#898989 69%,#fafafa 71%)';if(step===1)color=['#c5cbd4','#164ac8','#fa952e','#cf1738','#ffd457','#07573f','#ff7918','#92cfff'][i];
 if(!color)return 'conic-gradient(#f4a7b2,#f8d584,#afdcf4,#d8b8fa,#f4a7b2)';
 if(step===2)return 'linear-gradient(130deg,white,'+color+' 36%,color-mix(in srgb,'+color+' 66%,black) 60%,'+color+')';
 return 'linear-gradient(135deg,color-mix(in srgb,'+color+' 32%,white),'+color+' 84%)'
}
function ui(){
 $('title').textContent=titles[step];$('progress').textContent='STEP '+(step+1)+' OF 4';
 $('prev').disabled=!step;$('next').textContent=step===3?'Mix & Match →':'Next Part';
 $('editor').hidden=step!==3;$('options').style.display=step===3?'none':'grid';
 $('tabs').replaceChildren();$('options').replaceChildren();
 function button(parent,label,on,fn,color){
  const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',on);
  if(parent!=='tabs'){const i=document.createElement('i');i.style.setProperty('--c',swatch(color,$(parent).children.length,parent==='materials'));b.prepend(i)}
  b.onclick=fn;$(parent).append(b)
 }
 steps.forEach((s,i)=>button('tabs',(i+1)+'. '+s,i===step,()=>go(i)));
 const lists=[names,['Standard split ring','Mini crescent moon','Mini fox tail','Ruby heart','Mini star','Garnier logo','Mini carrot','Blue full moon'],['Silver','Gold','Rose gold'],[]];
 const cfg=config(),selected=[products.indexOf(active),cfg.dangle,cfg.metal][step];
 $('left').disabled=!step;$('right').disabled=step===3;
 $('dots').innerHTML=steps.map((_,i)=>i===step?'<b class=on></b>':'<b></b>').join('');
 const tab=$('tabs').children[step];$('tabs').scrollLeft=tab.offsetLeft-$('tabs').offsetLeft-($('tabs').clientWidth-tab.clientWidth)/2;
 $('detail').textContent=step===0?specs[active][1]:step===3?names[products.indexOf(active)]:lists[step][selected]||'Default';
 const palette=[['#ffacce','#92cfff','#30333a','#c31533','#144bcd','#ffbf29'],[],metals][step];
 lists[step].forEach((s,i)=>button('options',s,selected===i,()=>{
   if(!step)active=products[i];
   
   else cfg[step===1?'dangle':'metal']=i;
   ui();show();
 },palette[i]));
 $('finishPanel').hidden=step!==0;
 $('materials').replaceChildren();
 if(!step)['Original','Mirror Chrome','Soft Plush Toy'].forEach((label,i)=>{
  button('materials',label,cfg.finish===finishes[i],()=>{cfg.finish=finishes[i];ui();show()});
 });
}
function go(i){
 const refresh=step===0||i===0;step=i;document.querySelector('article').scrollTop=0;ui();if(refresh){view=i===3?'back':'front';show();return}pose(step===3?'back':'front');
}
async function show(){
 const id=active,n=++serial,matEdition=config().finish;
 $("next").disabled=true;
 for(const el of ['save','custom','clear'])$(el).disabled=true;
 const next=await(cache[id+matEdition]??=buildCharm(id,{matEdition}));
 if(n!==serial)return;
 $("next").disabled=false;
 scene.environment=matEdition==="metallic"?(chrome??=studio()):room;
 if(model)scene.remove(model);model=next;scene.add(model);
 trim(model,config());
 $('custom').value=ids[id];$('custom').placeholder=specs[id][0];$('method').textContent=matEdition==='softtoy'?'Embroidery':'Engraving';
 paint();pose(step===3?'back':view||'front');
 for(const el of ['save','custom'])$(el).disabled=false;
 document.body.style.setProperty('--wash',({cream:'#ffdae6',tube:'#cce8ff',mist:'#d7d8e3',red:'#ffcbd3',blue:'#c4d6ff',serum:'#ffe7af'})[id])
}
$('prev').onclick=()=>go(step-1);
function advance(){if(step===3){if(!$("save").disabled)toggleStudio(true)}else go(step+1)}
$('next').onclick=advance;
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>b.dataset.view==='back'?go(3):pose(b.dataset.view));
$('spin').onclick=()=>{view='';mark();spin(!running)};
function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('save').onclick=async()=>{
 const id=active,cfg={...config()},matEdition=cfg.finish,text=ids[id];
 const product=await buildCharm(id,{matEdition,portable:true});
 trim(product,cfg);backLabel(product,matEdition,text,true);
 const bin=await new GLTFExporter().parseAsync(product,{binary:true});
 download(new Blob([bin]),id+'-'+matEdition+'.glb');
};
$('left').onclick=()=>$('prev').click();$('right').onclick=advance;
spin(true);ui();show();
let previousPitch=0,last=0,angle=.23,velocity=0,previous=0,pendant;
renderer.setAnimationLoop(now=>{
 const dt=Math.min(.08,(now-last)/1000);last=now;
 if(running){
  const a=-dt*Math.PI/17,c=Math.cos(a),s=Math.sin(a),{x,z}=camera.position;
  camera.position.x=c*x+s*z;camera.position.z=c*z-s*x;
 }
 controls.update(dt);
 const az=controls.getAzimuthalAngle(),change=Math.sin(az-previous);previous=az;
 const pitch=controls.getPolarAngle();if(mixing)fittingRoom.swing(dt,change,pitch-previousPitch);previousPitch=pitch;
 const joint=model?.getObjectByName('Swing');
 if(joint){
  if(joint!==pendant){angle=.23;velocity=0;pendant=joint}
  velocity+=Math.max(-.6,Math.min(.6,change*3));
  for(let t=dt;t>0;t-=.008){
   const h=Math.min(t,.008);
   velocity+=(-36*Math.sin(angle)-2.7*velocity)*h;angle+=velocity*h;
   if(Math.abs(angle)>.29){angle=Math.sign(angle)*.29;velocity*=-.35}
  }
  joint.rotation.z=.16+angle;
  joint.rotation.x=-joint.userData.tilt-.11*Math.abs(angle);
  joint.rotation.y=.24*angle;
 }
 renderer.render(scene,camera)
});