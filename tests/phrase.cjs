const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const model=fs.readFileSync(__dirname+'/../src/index.template.html','utf8').match(/const Phrase = \{[\s\S]*?\n\};/)[0];
const P=vm.runInNewContext(model+'; Phrase');
const serial=v=>JSON.stringify(v);
let checks=0;
for(const count of [2,3,4])for(let preset=0;preset<3;preset++){
 const original=P.create(count,preset);
 assert.equal(original.at(-1).at(-1).pitch,0);
 for(let bar=0;bar<count;bar++)for(let beat=0;beat<4;beat++)for(const kind of ['quarter','eighth','half']){
  if(kind==='half'&&beat===3){assert.throws(()=>P.editBeat(original,bar,beat,kind));continue;}
  const before=serial(original),out=P.editBeat(original,bar,beat,kind);
  assert.equal(serial(original),before,'input remains intact');
  out.forEach(m=>assert.equal(m.reduce((t,n)=>t+n.d,0),4,'every bar remains 4 beats'));
  out.forEach((m,b)=>{if(b!==bar)assert.equal(serial(m),serial(original[b]),'other bars unchanged');});
  // Compare pitch coverage of every half-beat outside the replaced interval.
  const cells=m=>m.flatMap(n=>Array(n.d*2).fill(n.pitch));
  const a=cells(original[bar]),b=cells(out[bar]),end=beat+(kind==='half'?2:1);
  for(let i=0;i<8;i++)if(i<beat*2||i>=end*2)assert.equal(a[i],b[i],'unaffected beat pitch preserved');
  checks++;
 }
 for(const size of [2,3,4]){const resized=P.resize(original,size,preset);assert.equal(resized.length,size);assert.equal(resized.at(-1).at(-1).pitch,0);resized.forEach(m=>assert.equal(m.reduce((s,n)=>s+n.d,0),4));}
}
// Regression: splitting the second beat of a half note leaves its first beat intact.
let b=P.create(2,2);b[0][2].pitch=3;let e=P.editBeat(b,0,3,'eighth');assert.equal(e[0][2].pitch,3);assert.equal(e[0][2].d,1);assert.equal(serial(e[1]),serial(b[1]));
console.log(`${checks} beat edits passed; all bar lengths, isolation, resize and split checks passed.`);
