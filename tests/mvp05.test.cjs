/* Run: node tests/mvp05.test.cjs /path/to/roster.psu-or-max
   The private test fixture is provided by the operator, not distributed. */
const assert=require('node:assert/strict'),fs=require('node:fs'),M=require('../mvp05-engine.js'),A=require('../engine.js');
const path=process.argv[2];assert(path,'Pass a US PS2 MVP 2005 roster archive to test.');
const bytes=new Uint8Array(fs.readFileSync(path)),s=M.openArchive(bytes,A),before=s.payload.slice(),model=s.model;
assert.equal(model.layout.keys.size,3250);assert.equal(model.teams.filter(t=>['MLB','AAA','AA','A'].includes(t.level)).length,120);
const bat=model.players.find(p=>p.jersey>=0&&p.jersey<=99&&p.position!==0&&p.position!==10),pitch=model.players.find(p=>p.stamina>=1&&p.stamina<=99);
assert(bat&&pitch);
const changed=M.editPayload(before,[[bat.id,{contactR:bat.contactR===65?66:65}],[pitch.id,{stamina:pitch.stamina===72?73:72}]],true);
const data=M.readPayload(changed);
assert.equal(data.players.find(p=>p.id===bat.id).contactR,bat.contactR===65?66:65);
const p=data.players.find(p=>p.id===pitch.id);
assert.equal(p.stamina,pitch.stamina===72?73:72);assert(p.currentStamina<=p.stamina);
assert.deepEqual(data.teams,model.teams);
for(const orig of model.players.filter(p=>p.id!==bat.id&&p.id!==pitch.id))assert.deepEqual(data.players.find(p=>p.id===orig.id),orig);
assert.deepEqual(M.editPayload(before,[]),before);
assert.throws(()=>M.editPayload(before,[[bat.id,{contactR:555}]],true));
assert.throws(()=>M.editPayload(before,[[bat.id,{contactR:55}],[bat.id,{contactR:66}]],true));
let invalid=before.slice();invalid[500]^=1;assert.throws(()=>M.readPayload(invalid),/checksum/i);
for(let format of ['PSU','MAX']) {
 let archive=M.exportArchive({...s,payload:changed},format,A),result=M.openArchive(archive,A);
 assert.deepEqual(result.payload,changed);
 console.log('PASS',format,'export and reopen',archive.length,'bytes');
}
assert.deepEqual(s.payload,before);
console.log('PASS key mapping, transactional edits, checksum rejection, no-op, unrelated players and team membership preserved.');
