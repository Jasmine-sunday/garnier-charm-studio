import {characters,applyCharacter} from "./mascots.js";
import {dress} from "./fabric.js";
import red from './upload/micellar-red.webp';import blue from './upload/micellar-royalblue.webp';import serum from './upload/serum-yellow.webp';
import * as T from 'three';
import cream from './upload/cream-pink.webp';
import tube from './upload/sunscreen-lightblue.webp';
import mist from './upload/uvmist-black.webp';

// Build once per product. Coordinates are Y-up, with the artwork facing +Z.
export async function buildCharm(id, {hardwareMat,portable=false,matEdition='original'}={}) {
 const root=new T.Group(); root.name=id;
 const image=await new T.ImageLoader().loadAsync({cream,tube,mist,red,blue,serum}[id]);
 const art=await new T.ImageLoader().loadAsync(characters[id]);
 function print(x,y,w,h){
   const c=document.createElement('canvas'); c.width=w;c.height=h;
   c.getContext('2d').drawImage(image,x,y,w,h,0,0,w,h);
   if(["cream","tube","mist"].includes(id))applyCharacter(c.getContext("2d"),id,art,image);
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
   return new T.MeshStandardMaterial({map:tex,roughness:.45,metalness:id==='mist'?.19:0});
 }
 function finish(color,roughness=.25,metalness=0){
   return new T.MeshPhysicalMaterial({color,roughness,metalness,clearcoat:.37,clearcoatRoughness:.17});
 }
 const silver=hardwareMat||finish(0xeeeeef,.19,.95);
 function mesh(name,g,m,x=0,y=0,z=0){
   const obj=new T.Mesh(g,m);obj.name=name;obj.position.set(x,y,z);
   obj.castShadow=true;root.add(obj);return obj;
 }
 function turn(name,p,m,face=false){
   const g=new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),96);
   if(face)g.rotateX(Math.PI/2);
   return mesh(name,g,m);
 }
 function ring(name,r,t,y,m,z=0){return mesh(name,new T.TorusGeometry(r,t,20,96),m,0,y,z)}
 function eye(y,r,t){
   mesh('Anchor',new T.CylinderGeometry(t*1.16,t*1.5,t*2.3,32),silver,0,y);
   ring('Eyelet',r,t,y+r+t*.5,silver);
   root.userData.attachmentY=y+r*2+t*1.5;
 }
 // A grid with rows from bottom to top. UVs project the original print onto the curved front.
 function surface(name,n,k,sample,m){
   const positions=[],uv=[],indices=[];
   for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
     const [x,y,z,u,v]=sample(i/n,j/k);
     positions.push(x,y,z);uv.push(u,v);
     const a=j*(n+1)+i;
     if(i<n&&j<k)indices.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
   return mesh(name,g,m);
 }
 if(id==='cream'){
   const pink=finish(0xffabc8),ivory=finish(0xfff8fa);
   turn('Porcelain back',[[0,-.61],[1.27,-.61],[1.39,-.59],[1.48,-.53],[1.54,-.43],[1.56,-.31],[1.56,-.065],[1.53,-.04],[0,-.04]],ivory,true);
   turn('Lid joint',[[0,-.055],[1.51,-.055],[1.51,0],[0,0]],finish(0xd88ca8),true);
   turn('Rounded bezel',[[0,-.02],[1.52,-.02],[1.57,.02],[1.59,.09],[1.59,.28],[1.57,.39],[1.52,.49],[1.45,.56],[1.36,.6],[1.26,.6],[1.2,.58],[1.16,.54],[1.15,.49],[0,.49]],pink,true);
   mesh('Bunny inlay',new T.CircleGeometry(1.154,128),print(592,744,535,630),0,0,.503);
   eye(1.56,.18,.05);
 }else if(id==='tube'){
   const blue=finish(0x8bc9f3),ice=finish(0xd9edfc);
   turn('Flip cap',[[0,-2],[.55,-2],[.615,-1.98],[.65,-1.94],[.66,-1.88],[.66,-1.32],[.64,-1.28],[0,-1.28]],blue);
   ring('Flip joint',.659,.004,-1.75,finish(0x65a7d2)).rotation.x=Math.PI/2;
   surface('Thumb grip',48,24,(u,v)=>{
     const a=(u-.5)*.69*Math.sqrt(1-(2*v-1)**2);
     return [.664*Math.sin(a),-1.89+.39*v,.664*Math.cos(a),u,v];
   },finish(0x83c2eb,.44));
   const shape=t=>[.703+.115*t+.14*t**6-.05*Math.exp(-155*t),.69*(1-t**2.2)+.05*t];
   for(const front of [true,false]){
     surface(front?'Owl print':'Tube back',96,80,(u,t)=>{
       const [w,d]=shape(t),a=(u-.5)*Math.PI,x=w*Math.sin(a);
       return [front?x:-x,-1.29+3.06*t,d*Math.cos(a)*(front?1:-1),.5+x/w*(250+42*t+51*t**6)/700,t];
     },front?print(418,448,700,1096):ice);
   }
   mesh('Shoulder',new T.CylinderGeometry(.674,.65,.04,96),blue,0,-1.285);
   mesh('Heat seal',new T.BoxGeometry(1.918,.235,.106),ice,0,1.88);
   const rib=new T.CapsuleGeometry(.011,.171,4,8);
   for(let i=-24;i<=24;i++)for(const z of [-.053,.053])mesh('Crimp',rib,ice,i*.038,1.887,z);
   eye(2,.15,.037);
 }else if(['red','blue','serum'].includes(id)){
   const blue=id==='blue', serumBottle=id==='serum';
   const enamel=finish(blue?0x104dc5:0xbd0022,.21);
   const glass=finish(0xeff6ff,.13);
   glass.transparent=true;glass.opacity=.18;glass.depthWrite=false;
   const depth=serumBottle?1:.72;
   const bottle=(name,p,m)=>{const o=turn(name,p,m);o.scale.z=depth;return o};
   // Extract ink from the reference so clear areas show the internal geometry.
   function decal(box,r,bottom,top){
     const ink=print(...box),c=ink.map.image,ctx=c.getContext('2d');
     const pixels=ctx.getImageData(0,0,c.width,c.height),d=pixels.data;
     for(let i=0;i<d.length;i+=4){
       const x=i/4%c.width+box[0],y=Math.floor(i/4/c.width)+box[1];
       const [R,G,B]=[d[i],d[i+1],d[i+2]];
       let alpha=Math.max(R,G,B)-Math.min(R,G,B)+Math.max(0,195-Math.max(R,G,B));
       if(serumBottle){
         alpha=145-R;
         if(y<1180&&x<690)alpha=Math.max(alpha,G-R+10);
         if(y>1360){
           const oval=(cx,cy,w,h)=>1-((x-cx)/w)**2-((y-cy)/h)**2;
           const ear=(cx,sign)=>oval(cx+sign*(y-1380)*.27,1440,39,66);
           alpha=900*Math.max(oval(770,1547,144,119),oval(770,1598,157,73),
             ear(649,1),ear(887,-1),oval(770,1728,103,96),oval(770,1739,134,41));
         }
       }else if(!blue&&y>1180&&((x-770)/148)**2+((y-1340)/104)**2<1)alpha=200;
       d[i+3]=serumBottle?Math.max(0,alpha*5):Math.max(0,(alpha-24)*5);
     }
     ctx.putImageData(pixels,0,0);applyCharacter(ctx,id,art,image);ink.transparent=true;ink.depthWrite=false;ink.roughness=.7;
     const arc=Math.asin(box[2]/(serumBottle?550:blue?650:696));
     surface('Printed artwork',96,4,(u,v)=>{
       const a=(2*u-1)*arc;
       return [r*Math.sin(a),bottom+(top-bottom)*v,r*depth*Math.cos(a),.5+.5*Math.sin(a)/Math.sin(arc),v];
     },ink).renderOrder=5;
   }
   if(serumBottle){
     const pearl=finish(0xfffafa,.38);
     bottle('Glass vial',[[0,-2],[.46,-2],[.56,-1.97],[.62,-1.89],[.665,-1.7],[.67,.22],[.65,.35],[.59,.47],[.48,.56],[.34,.65],[.34,.8],[.38,.83],[.37,.87],[0,.87]],glass);
     const gold=finish(0xffc54e,.23);gold.transparent=true;gold.opacity=.78;gold.depthWrite=false;
     bottle('Vitamin C liquid',[[0,-1.69],[.54,-1.68],[.623,-1.62],[.63,.22],[.6,.37],[.52,.47],[0,.47]],gold).renderOrder=-1;
     ring('Meniscus',.51,.012,.47,finish(0xffdb84)).rotation.x=Math.PI/2;
     bottle('Dropper tube',[[0,-.78],[.075,-.76],[.11,-.7],[.11,.88],[0,.88]],finish(0xffe6ac,.32));
     bottle('Glass foot',[[0,-1.99],[.48,-1.98],[.55,-1.94],[.59,-1.77],[.57,-1.7],[0,-1.7]],glass.clone()).material.opacity=.46;
     bottle('Screw collar',[[0,.85],[.39,.85],[.395,1.29],[.38,1.33],[0,1.34]],pearl);
     bottle('Squeeze bulb',[[0,1.32],[.245,1.32],[.204,1.44],[.195,1.8],[.18,1.87],[.14,1.93],[.08,1.97],[0,1.98]],pearl);
     decal([546,1010,438,760],.673,-1.655,.18);eye(1.975,.125,.036);
   }else{
     const r=blue?.9:.97;
     const profile=[[0,-2],[.6*r,-2],[.73*r,-1.97],[.86*r,-1.86],[.95*r,-1.69],[.992*r,-1.51],[r,-1.35],[r,.49],[.99*r,.61],[.95*r,.76],[.87*r,.91],[.77*r,1.03],[.66*r,1.12],[.49*r,1.23],[.48*r,1.33],[0,1.34]];
     bottle('Clear flask',profile,glass);
     const water=finish(0xeaf0fa,.4);water.transparent=true;water.opacity=.55;water.depthWrite=false;
     bottle('Cleansing water',profile.map(([x,y])=>[x*.93,y*.965]),water).renderOrder=-1;
     ring('Neck bead',.43,.025,1.29,glass).rotation.x=Math.PI/2;
     turn('Coloured closure',[[0,1.33],[.445,1.33],[.46,1.35],[.46,blue?1.73:1.85],[.447,blue?1.75:1.88],[0,blue?1.75:1.89]],enamel);
     if(blue)turn('Flip lid',[[0,1.755],[.476,1.755],[.476,1.87],[.45,1.89],[0,1.89]],enamel);
     turn('Eyelet seat',[[0,1.88],[.34,1.88],[.19,1.95],[.09,1.98],[0,1.98]],enamel);
     eye(1.97,.17,.043);
     if(blue){
       decal([519,872,492,790],r+.003,-1.46,.65);
     }else{
       decal([507,850,516,714],r+.003,-1.31,.64);
       ring('Lower loop',.116,.034,-1.68,glass,.584);
       mesh('Loop stem',new T.CylinderGeometry(.07,.09,.17,32),glass,0,-1.88,.54);
     }
   }
 }else{
   const black=finish(0x111116,.29),white=finish(0xf5f4f2);
   turn('Mist can',[[0,-2],[.44,-2],[.49,-1.98],[.522,-1.92],[.522,.58],[.514,.66],[.485,.735],[.41,.83],[.39,.88],[0,.88]],black);
   turn('Rolled foot',[[0,-2.01],[.445,-2.01],[.49,-1.992],[.518,-1.96],[.523,-1.925],[0,-1.925]],silver);
   surface('Kitten foil',128,12,(u,v)=>{
     const a=(u-.5)*Math.PI,c=Math.cos(a),y=-1.38-.26*c+v*(1.64+.46*c);
     return [.525*Math.sin(a),y,.525*c,.5+.5*Math.sin(a),(.46-y)*(-1/2.1)+1];
   },print(565,903,400,823));
   turn('Pump ferrule',[[0,.85],[.407,.85],[.407,1.19],[.39,1.23],[.29,1.255],[.27,1.3],[0,1.3]],silver);
   turn('Atomizer',[[0,1.27],[.274,1.27],[.274,1.415],[.22,1.43],[.22,1.77],[.207,1.8],[0,1.805]],white);
   ring('Spray port',.051,.013,1.66,white,.219);
   mesh('Orifice',new T.CircleGeometry(.018,32),black,0,1.66,.224);
   const glass=finish(0xf6faff,.12);glass.transparent=true;glass.opacity=.19;glass.depthWrite=false;
   glass.clearcoat=.9;
   turn('Clear cover',[[.443,.855],[.425,1.86],[.416,1.91],[.39,1.95],[.32,1.97],[0,1.97]],glass);
   ring('Cover lip',.431,.015,.864,glass).rotation.x=Math.PI/2;
   eye(1.97,.14,.041);
 }
 // The finish pass never changes geometry, transforms, UVs or base artwork.
 if(matEdition!=='original'){
   const processed=new Set();
   root.traverse(({material:m,name})=>{
     if(!m||(m===silver&&(hardwareMat||matEdition!=="metallic"))||processed.has(m))return;
     processed.add(m);
     const ink=!!m.map;
     if(matEdition==='metallic'){
       const decal=ink&&m.transparent;
       m.metalness=decal?.05:ink?.48:1;
       m.roughness=decal?.45:ink?.15:.085;
       if(m.isMeshPhysicalMaterial){m.clearcoat=.27;m.clearcoatRoughness=.065}
       if(!ink){
         if(name==="Glass vial")m.color.set(0xffd064);
         if(name==="Mist can")m.color.set(0x555963);
         m.transparent=false;m.opacity=1;m.depthWrite=true;
       }
     }else if(matEdition==='softtoy'){
       m.metalness=0;m.roughness=.98;
       if(m.isMeshPhysicalMaterial)m.clearcoat=0;
       if(!ink&&m.transparent)m.opacity=Math.max(m.opacity,.84);
       m.normalMap=napTexture();
       m.normalScale.setScalar(ink?.18:.44);
       if(m.isMeshPhysicalMaterial){m.sheen=.48;m.sheenColor.copy(m.color)}
     }
   });
 }
 if(matEdition==="softtoy"){
   for(const obj of root.children){
     const m=obj.material;
     if(m===silver||m.map)continue;
     m.transparent=false;m.opacity=1;m.depthWrite=true;
     if(obj.name==="Glass vial")m.color.set(0xffd36b);
     if(obj.name==="Clear flask")m.color.set(0xfff1dc);
     if(obj.name==="Clear cover")m.color.set(0xe3e4eb);
   }
   if(!portable)return dress(T,root);
 }
 return root;
}

let nap;
function napTexture(){
 if(nap)return nap;
 const c=document.createElement('canvas');c.width=c.height=256;
 const ctx=c.getContext('2d');ctx.fillStyle='#8080ff';ctx.fillRect(0,0,256,256);
 let seed=17;const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 for(let i=0;i<24000;i++){
   const x=rand()*256,y=rand()*256;
   ctx.strokeStyle='rgb('+Math.floor(rand()*220+18)+','+Math.floor(rand()*140+58)+',225)';
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2*Math.sin(x*.12+y*.16)+rand(),y+rand()*5);ctx.stroke();
 }
 nap=new T.CanvasTexture(c);nap.wrapS=nap.wrapT=T.RepeatWrapping;nap.repeat.set(3,3);
 return nap;
}

