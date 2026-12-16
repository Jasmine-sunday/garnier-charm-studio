import * as T from 'three';
export const specs={
 cream:['DRY TOUCH','Dry Touch Cream',1.76,0,'#ffe4ed'],
 tube:['SUPERUV','Cooling Water Gel Sunscreen',1.03,-.1,'#d3ecfa'],
 mist:['UV MIST','UV Mist Spray',.78,-.54,'#30333a'],
 red:['RUBY HEART','Micellar Cleansing Water',1.34,-.48,'#ffe4e4'],
 blue:['ROYAL MOON','Micellar Cleansing Water',1.28,-.48,'#dee9ff'],
 serum:['VITAMIN C GOLD','Vitamin C Serum Dropper',.96,-.74,'#fff0b8']
};
export function backLabel(root,finish,text='',portable=false){
 const id=root.name,[name,subtitle,width,center,tint]=specs[id],soft=finish==='softtoy';
 let panel=root.getObjectByName('Back ID');
 if(!panel){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=608;
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  const mat=new T.MeshStandardMaterial({map,roughness:soft?.94:.52,metalness:finish==='metallic'?.22:0});
  if(!portable){mat.emissiveMap=map;mat.emissive.setScalar(finish==="metallic"?.15:.49)}
  const geo=new T.PlaneGeometry(width,width*608/1024,80,16),p=geo.attributes.position;
  const lift=soft&&!portable?.096:.008;
  for(let i=0;i<p.count;i++){
    const x=-p.getX(i),y=center+p.getY(i);
    let z=.61;
    if(id!=='cream'){
      const t=(y+1.29)/3.06;
      const r=id==='tube'?.703+.115*t+.14*t**6-.05*Math.exp(-155*t):{red:.97,blue:.9,serum:.67-(y+1.7)*.005/1.92,mist:.522}[id];
      const d=id==='tube'?.69*(1-t**2.2)+.05*t:['blue','red'].includes(id)?r*.72:r;
      z=d*Math.sqrt(1-(x/r)**2);
    }
    p.setXYZ(i,x,y,-z-lift);
  }
  geo.computeVertexNormals();panel=new T.Mesh(geo,mat);panel.name='Back ID';panel.renderOrder=8;root.add(panel);
 }
 const map=panel.material.map,c=map.image.getContext('2d'),ink=id==='mist'?'#fafafa':'#192d29';
 c.fillStyle=tint;c.fillRect(0,0,1024,608);
 c.strokeStyle=ink;c.lineWidth=5;c.setLineDash(soft?[16,9]:[]);c.strokeRect(19,19,986,570);
 c.textAlign='center';c.textBaseline='middle';
 function line(s,y,size,bold=true){c.font=(bold?'700 ':'400 ')+size+'px Arial';c.fillStyle=ink;c.fillText(s,512,y,896)}
 line('GARNIER SKIN NATURALS',105,54);line(text.trim()||name,216,71);line(subtitle,288,43,false);
 c.beginPath();c.moveTo(130,349);c.lineTo(894,349);c.lineWidth=3;c.stroke();
 line('COLLECTOR BAG CHARM',462,49);
 if(soft){
  c.save();c.globalAlpha=.09;c.strokeStyle=ink;c.lineWidth=2;c.setLineDash([]);
  for(let i=-608;i<1024;i+=8){c.beginPath();c.moveTo(i,0);c.lineTo(i+608,608);c.stroke()}c.restore()
 }
 map.needsUpdate=true;panel.userData.backID=text;
}
