'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
class Element{
 constructor(tag){this.tag=tag;this.children=[];this.value='';this.textContent='';this.listeners={}}
 append(...n){this.children.push(...n)}
 replaceChildren(...n){this.children=n}
 add(o){this.children.push(o)}
 addEventListener(name,fn){this.listeners[name]=fn}
}
const controls=Object.fromEntries(['search','game','season','type','creator','format','sort','reset','count','results'].map(id=>[id,new Element(id)]));
controls.sort.value='new';
const ctx=vm.createContext({document:{getElementById:id=>controls[id],createElement:tag=>new Element(tag)},Option:class{constructor(text,value){this.textContent=text;this.value=value}},URLSearchParams,fetch(){throw Error('Network disabled')}});
(async()=>{
 vm.runInContext(read('archive-data.js'),ctx);
 assert.equal(JSON.stringify(ctx.RC_ARCHIVE_CATALOG),JSON.stringify(JSON.parse(read('archive.json'))));
 await vm.runInContext(read('archive.js'),ctx);
 const count=()=>controls.count.textContent, search=s=>{controls.search.value=s;controls.search.listeners.input()};
 assert.equal(count(),'2 save projects found');assert.equal(controls.results.children.length,2);
 const cards=controls.results.children, walk=n=>[n,...(n.children||[]).flatMap(walk)];
 const links=cards.flatMap(walk).filter(n=>n.tag==='a');
 assert.equal(links.filter(n=>n.href.startsWith('ncaa06.html?')).length,2);
 assert.equal(links.filter(n=>n.download).length,4);
 for(const n of links.filter(n=>n.download))assert(fs.statSync(path.join(root,n.href)).size>0);
 search('1995');assert.equal(count(),'1 save project found');
 search('PJ North');assert.equal(count(),'1 save project found');
 search('nothingmatches');assert.equal(count(),'0 save projects found');
 controls.reset.onclick();assert.equal(count(),'2 save projects found');
 controls.season.value='2005';controls.season.listeners.change();assert.equal(count(),'1 save project found');
 controls.reset.onclick();controls.format.value='PSU';controls.format.listeners.change();assert.equal(count(),'2 save projects found');
 controls.reset.onclick();controls.sort.value='desc';controls.sort.listeners.change();assert(controls.results.children[0].children[1].textContent.includes('2005'));
 // Test actual NCAA archive query path offline using exact embedded 1995 MAX.
 const html=read('ncaa06.html'),query=html.match(/<script>(\(async\(\)=>\{const q=new URLSearchParams\(location.search\);[^\n]+)<\/script>/)[1];
 let loaded=null,baseClicked=0;const c={baseLoad:{click(){baseClicked++}},file:{dispatchEvent(e){assert.equal(e.type,'change');loaded=this.files[0]}},status:{}};
 class Transfer{constructor(){this.files=[];this.items={add:f=>this.files.push(f)}}}
 const editor=vm.createContext({$:id=>c[id],location:{search:'?save=ncaa06-1995&version=1.0'},URLSearchParams,atob,Uint8Array,DataTransfer:Transfer,File,Event,fetch(){throw Error('Network disabled')}});
 vm.runInContext(read('archive-data.js'),editor);vm.runInContext(read('archive-save-data.js'),editor);
 await vm.runInContext(query,editor);
 assert(loaded,JSON.stringify(c.status));const bytes=Buffer.from(await loaded.arrayBuffer());
 assert.deepEqual(bytes,fs.readFileSync(path.join(root,'saves/NCAA06_1995_Roster_PJNorth_v1.0.max')));
 const A=require('../engine.js'),a=A.openSave(new Uint8Array(bytes),loaded.name),db=a.files.find(f=>f.data[0]===68&&f.data[1]===66);
 assert(A.dbChecks(db.data).every(c=>c.valid));
 editor.location.search='?save=ncaa06-2005&version=1.0';await vm.runInContext(query,editor);assert.equal(baseClicked,1);
 console.log('PASS: archive shows both projects with fetch blocked; search, filters, reset, sorting, four download links, and both offline editor routes work. The embedded 1995 MAX matches the source and passes database checks.');
})().catch(e=>{console.error(e);process.exit(1)})
