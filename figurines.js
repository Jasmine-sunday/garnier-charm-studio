import * as T from 'three';
import {characters} from './mascots.js';
export const figures=[characters.cream,characters.mist,characters.serum,characters.red,characters.tube,characters.blue];
export const labels=['Pink Bunny','Cool Cat','Golden Fox','Ruby Heart','Blue Owl','Penguin'];
const palette=[0xffe4eb,0x191923,0xffc556,0xe61721,0xa1def4,0x1545b8];
// Model coordinates follow the front reference in pixels. Depth and hidden surfaces are hand fitted.
export function figure(img,k,silver){
 const root=new T.Group(),body=new T.Group();root.add(body);
 const c=document.createElement('canvas');c.width=768;c.height=1024;
 c.getContext('2d').drawImage(img,0,0,768,1024);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const finish=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.46,envMapIntensity:.64});
 finish.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float facing; varying float facingValue;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n facingValue=facing;');
  shader.fragmentShader='varying float facingValue;\n'+shader.fragmentShader.replace('#include <map_fragment>','').replace('#include <color_fragment>',`
   vec4 frontPaint=texture2D(map,vMapUv);
   diffuseColor.rgb=mix(vColor.rgb,frontPaint.rgb,frontPaint.a*smoothstep(0.,.23,facingValue));
  `).replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,diffuseColor.rgb,.51);\n#include <opaque_fragment>');
 };
 const scale=[.00087,.00069,.0007,.00067,.00079,.00076][k];
 const [cx,top]=[[765,789],[758,600],[764,624],[767,643],[754,634],[763,644]][k];
 body.scale.setScalar(scale);body.position.set(-cx*scale,top*scale-.044,0);
 const eye=new T.Mesh(new T.TorusGeometry(.045,.011,14,48),silver);eye.position.y=.012;root.add(eye);
 const stem=new T.Mesh(new T.CylinderGeometry(.012,.016,k===3?.052:.031,16),silver);stem.position.y=k===3?-.058:-.047;root.add(stem);
 const base=palette[k],white=0xfffaf6;
 function part(x,y,z,a,b,d,angle=0,color=base,power=.9,heart=false){
  const geo=new T.SphereGeometry(1,48,32),pos=geo.attributes.position;
  const uv=geo.attributes.uv,face=[],col=[],solid=new T.Color(color);
  const pow=v=>Math.sign(v)*Math.abs(v)**power;
  for(let j=0;j<pos.count;j++){
   let u=pow(pos.getX(j)),v=pow(pos.getY(j)),w=pow(pos.getZ(j));
   if(heart){
    u*=1+.18*v;
    v+=.25*Math.sin(Math.abs(u)*2.7)*Math.max(0,v)-.17*Math.exp(-Math.abs(u)*7)*Math.max(0,v);
   }
   const X=x+a*u*Math.cos(angle)-b*v*Math.sin(angle),Y=y-a*u*Math.sin(angle)-b*v*Math.cos(angle);
   pos.setXYZ(j,X,-Y,z+w*d);
   uv.setXY(j,X/1536,1-Y/2048);face.push(w);col.push(solid.r,solid.g,solid.b);
  }
  geo.setAttribute('facing',new T.Float32BufferAttribute(face,1));
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();
  body.add(new T.Mesh(geo,finish))
 }
 const pair=fn=>[-1,1].forEach(fn);
 if(k===0){
  part(765,1350,0,195,170,153);
  pair(s=>{
   part(765+s*175,1465,88,75,78,76);
   part(765+s*121,1330,115,62,83,63,-s*.65);
   part(765+s*182,703,-24,107,209,86,-s*.34);
  });
  part(765,1030,0,290,244,215,0,base,.84);
  pair(s=>part(620+s*54,805-s*22,128,56,46,48,.38,0xf5b6c6,.68));
  part(621,808,157,30,31,30,0,0xffbfd3)
 }else if(k===1){
  part(745,1324,0,392,262,269);part(411,1401,-120,133,85,97,.4);
  pair(s=>{
   part(866+s*214,1490-s*33,119,79,79,81,0,white);
   part(837+s*214,1264,175,94,171,109,-s*.61);
   part(758+s*177,1354-s*22,250,69,63,57,0,white);
   part(757+s*173,678-s*25,-17,111,134,90,-s*.56);
  });
  part(763,893,0,367,294,285,.09,base,.83);
  pair(s=>part(847+s*126,740-s*22,222,120,71,50,.13,0x0d0d15,.74));
 }else if(k===2){
  part(1032,1380,-100,127,199,100,-.73);
  part(765,1399,0,220,200,169);
  pair(s=>{
   part(765+s*241,1520,106,87,93,87);
   part(765+s*80,1479,129,72,140,74,-s*.16);
   part(765+s*245,683,-28,142,221,110,-s*.48);
   part(765+s*326,1040,5,92,75,90,s*.42)
  });
  part(765,939,0,368,316,270,0,base,.83)
 }else if(k===3){
  part(765,1463,0,185,142,147);
  pair(s=>{
   part(782+s*163,1537,67,100,73,83,0,base);
   part(843+s*136,1541,121,64,68,65,0,white);
   part(795+s*116,1420,127,54,98,59,-s*.63,white)
  });
  part(758,988,0,469,374,298,0,base,.94,true);
  part(815,1050,173,257,244,169,0,white);
 }else if(k===4){
  part(754,1350,0,260,172,180);
  pair(s=>{
   part(754+s*237,1312,0,64,130,89,s*.48);
   part(754+s*244,736,-22,92,152,87,-s*.72);
   part(866+s*120,1463-s*13,126,63,63,62,0,0xb7becf)
  });
  part(754,931,0,372,299,266,0,base,.83);
  pair(s=>{
   const rim=new T.Mesh(new T.TorusGeometry(126,10,12,64),new T.MeshStandardMaterial({color:0x78a6be,roughness:.25}));
   rim.position.set(754+s*169,-985,222);rim.rotation.y=s*.38;body.add(rim)
  });
  part(754,1052,263,39,44,36,0,0xffb2ac)
 }else{
  part(765,1417,0,246,150,177);
  pair(s=>{
   part(765+s*236,1370,4,60,111,70,s*.5);
   part(765+s*169,1500,133,88,97,82,0,white);
   part(765+s*64,1321,179,67,53,53,0,0xcdd8ff);
  });
  part(765,965,0,397,324,287,0,base,.83);
  part(760,1100,270,56,44,49,0,0xffad32);
  part(995,709,66,168,101,128,-.56,0x137ce4);
  part(986,738,136,195,27,131,-.59,0x137ce4);
  part(1069,612,66,31,28,30,0,0x137ce4)
 }
 return root
}
