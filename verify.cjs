const fs=require('fs'),assert=require('assert'),crypto=require('crypto');
function signature(file){
 const b=fs.readFileSync(file),len=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+len));
 assert.equal(b.length,b.readUInt32LE(8));
 const hash=i=>{const v=j.bufferViews[i],start=28+len+(v.byteOffset||0);return crypto.createHash('sha256').update(b.subarray(start,start+v.byteLength)).digest('hex')};
 const attr=i=>hash(j.accessors[i].bufferView);
 return [j.nodes,j.meshes.map(m=>m.primitives.map(p=>{
 const map=j.materials[p.material].pbrMetallicRoughness?.baseColorTexture;
 return [Object.values(p.attributes).map(attr),p.indices===undefined?null:attr(p.indices),map?hash(j.images[j.textures[map.index].source].bufferView):null]
 }))];
}
for(const id of ['cream','tube','red','blue','serum','mist']){
 const ref=signature('models/'+id+'-original.glb');
 const idx=ref[0].find(n=>n.name==="Back ID").mesh;
 assert.deepStrictEqual(signature("models/"+id+"-metallic.glb"),ref);
 const soft=signature("models/"+id+"-softtoy.glb");
 // Embroidered back has a distinct stitched border.
 assert.notEqual(soft[1][idx][0][2],ref[1][idx][0][2]);
 soft[1][idx][0][2]=ref[1][idx][0][2];assert.deepStrictEqual(soft,ref);
 console.log(id,'matched');
}
