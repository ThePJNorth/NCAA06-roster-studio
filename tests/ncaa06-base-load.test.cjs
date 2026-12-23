// Verifies the embedded original save, the actual button handler and both query entry paths.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(dir,'ncaa06.html'),'utf8'),orig=fs.readFileSync(path.join(dir,'saves/ncaa06-2005.max'));
const encoded=html.match(/<script id="ncaa06BaseRoster" type="application\/octet-stream">([A-Za-z0-9+/=]+)<\/script>/)[1];
assert.deepEqual(Buffer.from(encoded,'base64'),orig);
const A=require('../engine.js');
const a=A.openSave(new Uint8Array(orig),'ncaa06-2005.max'),db=a.files.find(f=>f.data[0]===68&&f.data[1]===66);
assert.equal(a.format,'MAX');assert.equal(A.readDB(db.data).players.length,7685);assert(A.dbChecks(db.data).every(c=>c.valid));
const handler=html.match(/\$\('baseLoad'\)\.onclick=\(\)=>\{[^\n]+/)[0];
const query=html.match(/<script>(\(async\(\)=>\{const q=new URLSearchParams\(location.search\);[^\n]+)<\/script>/)[1];
let fired=0,allow=true,loaded=[],controls={baseLoad:{click(){this.onclick()}},file:{dispatchEvent(e){assert.equal(e.type,'change');fired++;loaded.push(this.files[0])}},ncaa06BaseRoster:{textContent:encoded},status:{}};
class Transfer{constructor(){this.files=[];this.items={add:f=>this.files.push(f)}}}
const ctx=vm.createContext({$:id=>controls[id],db:null,confirm:()=>allow,atob,Uint8Array,DataTransfer:Transfer,File,Event,URLSearchParams,location:{search:''},fetch(){throw Error('Network disabled');}});
vm.runInContext(handler,ctx);
(async()=>{
 controls.baseLoad.click();assert.equal(fired,1);
 ctx.location.search='?base=1';await vm.runInContext(query,ctx);assert.equal(fired,2);
 ctx.location.search='?save=ncaa06-2005&version=1.0';await vm.runInContext(query,ctx);assert.equal(fired,3);
 for(const file of loaded){assert.equal(file.name,'ncaa06-2005.max');assert.deepEqual(Buffer.from(await file.arrayBuffer()),orig)}
 ctx.db={};allow=false;controls.baseLoad.click();assert.equal(fired,3);
 const home=fs.readFileSync(path.join(dir,'index.html'),'utf8');assert(!home.includes('Choose a game →'));assert(home.indexOf('Browse saves →')>home.indexOf('href="mvp05.html"'));assert(home.includes('id="editors"'));assert(home.includes('href="mvp05.html"'));
 console.log('PASS: identical embedded MAX; 7,685 players and all DB checks valid; button, base URL and archive URL use same bytes with fetch blocked; cancel confirmed; homepage navigation valid.');
})().catch(e=>{console.error(e);process.exit(1)});
