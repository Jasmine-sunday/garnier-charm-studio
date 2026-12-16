import cream from './upload/bunny-pink.webp';
import mist from './upload/cat-black.webp';
import tube from './upload/owl-lightblue.webp';
import red from './upload/heart-red.webp';
import blue from './upload/penguin-royalblue.webp';
import serum from './upload/fox-yellow.webp';
export const characters={cream,mist,tube,red,blue,serum};
// Source bounds, hanging-loop exclusion contour, then placement in label UV pixels.
const layout={
 cream:[[450,490,630,1060],'M700 670 H831 L816 793 Q767 787 730 795 L703 731 Z',268,294,153,300],
 mist:[[275,520,935,1105],'M665 420 H850 V601 Q750 598 665 609 Z',200,334,341,414],
 serum:[[330,470,870,1160],'M667 430 H858 V631 Q755 619 667 632 Z',219,341,300,400],
 red:[[260,565,990,1060],'M674 455 H855 V607 Q802 625 768 648 Q726 621 674 603 Z',258,309,369,396],
 tube:[[370,595,770,955],'M673 480 H836 V640 Q756 629 673 643 Z',350,542,357,443],
 blue:[[340,575,845,1030],'M686 490 H858 L827 615 L823 648 Q755 642 686 650 Z',246,318,365,445]
};
export function applyCharacter(ctx,id,art,photo){
 const {width:w,height:h}=ctx.canvas;
 const [[x,y,sw,sh],loop,cx,t,dw,dh]=layout[id];
 ctx.save();
 if(id==='mist')ctx.drawImage(photo,565,1205,w,2,0,302,w,h-302);
 else if(id==='cream'||id==='tube'){
   const pink=id==='cream',start=pink?274:506;
   const g=ctx.createLinearGradient(0,start,0,h);
   const color=pink?'238,218,225':'219,237,249';
   g.addColorStop(0,'rgba('+color+',0)');
   g.addColorStop(.1,'rgb('+color+')');
   g.addColorStop(.83,pink?'#efdbe4':'#c9e4f7');
   g.addColorStop(1,pink?'#ead4dd':'rgba(183,218,246,0)');
   ctx.fillStyle=g;ctx.fillRect(0,start,w,h-start);
 }else ctx.clearRect(0,{red:295,blue:298,serum:330}[id],w,h);
 ctx.translate(cx-dw/2,t);ctx.scale(dw/sw,dh/sh);ctx.translate(-x,-y);
 const mask=new Path2D(loop);mask.rect(0,0,art.width,art.height);
 ctx.clip(mask,'evenodd');ctx.imageSmoothingQuality='high';
 ctx.drawImage(art,0,0);ctx.restore();
}
