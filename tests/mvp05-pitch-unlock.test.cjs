// Usage: node tests/mvp05-pitch-unlock.test.cjs /path/to/PJ-roster.max [baseline]
const assert=require('node:assert/strict'),fs=require('node:fs'),M=require('../mvp05-engine.js'),A=require('../engine.js');
const s=M.openArchive(new Uint8Array(fs.readFileSync(process.argv[2])),A);
const orig=s.payload.slice(),p=s.model.players.find(p=>p.id==='4294246885');
assert.equal(p.first+' '+p.last,'Randy Johnson');
const fields=Object.fromEntries(M.PF.map(f=>[f.key,f]));
const expected={stamina:96,fastballControl:96,fastballVelocity:95,pitch2Movement:99,pitch2Control:92,pitch2Velocity:89,pitch3Movement:60,pitch3Control:74,pitch3Velocity:89,pitch4Movement:40,pitch4Control:73,pitch4Velocity:81,pitch5Movement:60,pitch5Control:65,pitch5Velocity:89};
if(process.argv[3]==='baseline') for(const [k,v] of Object.entries(expected))assert.equal(p[k],v,k);
const edits={stamina:72,fastballControl:82,fastballVelocity:97,pitch2Movement:70,pitch2Control:67,pitch2Velocity:88,pitch3Movement:80,pitch3Control:59,pitch3Velocity:86,pitch4Movement:55,pitch4Control:78,pitch4Velocity:83,pitch5Movement:75,pitch5Control:70,pitch5Velocity:92};
for(const k of Object.keys(edits))assert(M.canEdit(p,fields[k],false),k+' not unlocked');
const out=M.editPayload(orig,[[p.id,edits]],false);
let re=M.readPayload(out),q=re.players.find(q=>q.id===p.id);
for(const [k,v] of Object.entries(edits))assert.equal(q[k],v,k);
assert(q.currentStamina<=q.stamina);
assert.deepEqual(q.pitchTypes,p.pitchTypes);assert.deepEqual(q.trajectories,p.trajectories);
assert.deepEqual(re.teams,s.model.teams);
for(const r of s.model.players) if(r.id!==p.id)assert.deepEqual(re.players.find(o=>o.id===r.id),r);
const row=s.model.layout.pitches+20*s.model.layout.pitchKeys.get(Number(p.id));
for(let i=0;i<orig.length;i++)if(i<4||i>=8&&!(i>=row&&i<row+20))assert.equal(orig[i],out[i],'Unexpected byte change at '+i);
for(const k of ['pickoff']) {
 assert(!M.canEdit(p,fields[k],false),k+' unlocked unexpectedly');
 assert(M.canEdit(p,fields[k],true),k+' experimental field unavailable');
}
assert.deepEqual(M.limits(p,fields.pitch4Velocity),[60,87]);
assert.deepEqual(M.limits(p,fields.pitch5Velocity),[77,96]);
assert.throws(()=>M.editPayload(orig,[[p.id,{pitch4Velocity:88}]],false),/invalid/i);
assert.throws(()=>M.editPayload(orig,[[p.id,{pitch5Velocity:97}]],false),/invalid/i);
// Every recognized active pitch type supports its associated ratings in every slot.
const tested=new Set(),slotTests=new Set();
for(const player of s.model.players)for(const f of M.PF.filter(f=>f.slot)){
 const t=player.pitchTypes[f.slot-2];
 if(t>0&&t<M.PITCH.length){assert(M.canEdit(player,f,false),player.id+' '+f.key);tested.add(t);slotTests.add(f.slot)}
 else assert(!M.canEdit(player,f,false));
}
assert.equal(tested.size,14);assert.equal(slotTests.size,4);
// Edit one velocity for each type, including rare pitch types. Combine edits for
// players with multiple selected pitches so the transaction has unique IDs.
const changesById=new Map(),seenTypes=new Set();
for(const player of s.model.players)for(const f of M.PF.filter(f=>f.slot&&f.key.endsWith('Velocity'))){
 const t=player.pitchTypes[f.slot-2];
 if(!M.canEdit(player,f,false)||seenTypes.has(t))continue;
 const [min,max]=M.limits(player,f),value=player[f.key]===min?max:min;
 assert.notEqual(value,player[f.key]);
 if(!changesById.has(player.id))changesById.set(player.id,{});
 changesById.get(player.id)[f.key]=value;
 seenTypes.add(t)
}
assert.equal(seenTypes.size,14);
const allTypes=M.readPayload(M.editPayload(orig,[...changesById],false));
for(const player of s.model.players){
 const edited=allTypes.players.find(q=>q.id===player.id);
 assert.deepEqual(edited.pitchTypes,player.pitchTypes);
 assert.deepEqual(edited.trajectories,player.trajectories);
 if(changesById.has(player.id))assert.deepEqual(edited,{...player,...changesById.get(player.id)});
 else assert.deepEqual(edited,player);
}
assert.deepEqual(allTypes.teams,s.model.teams);
assert.throws(()=>M.editPayload(orig,[[p.id,{pickoff:p.pickoff===75?80:75}]],false),/not enabled/);
assert.throws(()=>M.editPayload(orig,[[p.id,{pitch2Movement:71}]],false),/invalid/i);
assert.throws(()=>M.editPayload(orig,[[p.id,{pitch3Velocity:92}]],false),/invalid/i);
const rr=s.model.players.find(p=>p.id==='4294246893');
assert.equal(rr.first+' '+rr.last,'Mariano Rivera');
const mr=s.model.players.find(p=>p.first==='Mumba'&&p.last==='Rivera');assert(mr);
const rrout=M.readPayload(M.editPayload(orig,[[rr.id,{stamina:47}]],false));
assert.equal(rrout.players.find(p=>p.id===rr.id).stamina,47);
assert.deepEqual(rrout.players.find(p=>p.id===mr.id),mr);
for(const format of ['PSU','MAX'])assert.deepEqual(M.openArchive(M.exportArchive({...s,payload:out},format,A),A).payload,out);
console.log('PASS: Johnson fifteen fields unlocked by default; all 14 additional pitch types validated; exact ratings; guarded fields, validation, Rivera IDs, all unrelated records and byte ranges preserved; MAX/PSU roundtrip.');
