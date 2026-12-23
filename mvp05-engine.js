/* Roster Curator MVP 2005 PS2 editor, independent implementation.
   Format references: spy-jam/MVP05-Plus tools/saves/{rosters05.py,editor05.py,mvp05/FORMAT_NOTES.md}.
   Reconciled with PJ North's PS2 Jeter and Johnson controlled-save comparisons.
   Existing NCAA MAX archive codec is reused only for the outer container. */
(function(root){
'use strict';
const STEP=[0,10,20,30,40,50,55,60,65,70,75,80,85,90,95,99];
const POS=['SP','C','1B','2B','3B','SS','LF','CF','RF','DH','RP','OF','IF','UTIL'];
const PITCH=['None','Changeup','Curveball','Knuckleball','Screwball','Sinker','Slider','Splitter','Two-seam fastball','Cutter','Circle change','Forkball','Knuckle curve','Palmball','Slurve'];
// Slider and splitter bounds were confirmed in-game. All other additional-pitch
// bounds are conservative observed min/max values from PJ's original PS2 roster,
// not a claim about the complete range available in MVP's Edit Player screen.
const PITCH_VELOCITY_LIMITS={1:[60,87],2:[55,89],3:[47,74],4:[77,82],5:[80,93],6:[79,99],7:[78,91],8:[77,96],9:[77,94],10:[66,86],11:[75,86],12:[68,89],13:[66,87],14:[69,91]};
const SIZE=937160, HEAD=200, ROWS=3250, PR=1800, TAG=0xf58f3c1b, MARK=0xbeeff00d;
const check=(x,m)=>{if(!x)throw Error(m)}, view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
const u=(b,p)=>view(b).getUint32(p,true), w=(b,p,x)=>view(b).setUint32(p,x,true);
const str=(b,p,n)=>Array.from(b.subarray(p,p+n)).map(x=>String.fromCharCode(x)).join('').split('\0')[0].trim();
function bits(b,p,off,width){let v=0;for(let i=0;i<width;i++)v|=((b[p+((off+i)>>3)]>>((off+i)&7))&1)<<i;return v}
function put(b,p,off,width,value){for(let i=0;i<width;i++){let j=p+((off+i)>>3),m=1<<((off+i)&7);b[j]=(b[j]&~m)|((value>>i&1)?m:0)}}
const crcTable=Array.from({length:256},(_,i)=>{let x=i<<24;for(let j=0;j<8;j++)x=(x<<1)^((x>>>31)?0x04c11db7:0);return x>>>0});
function crc(b){if(b.length<4)return 0;let x=(view(b).getUint32(0,false)^0xffffffff)>>>0;for(let i=4;i<b.length;i++)x=((x<<8)|b[i])^crcTable[x>>>24];return (x^0xffffffff)>>>0}
function findWords(b,needle,start,end){let a=[];for(let p=start;p+4<=end;p++)if(b[p]===(needle&255)&&u(b,p)===needle)a.push(p);return a}
function layout(b){
 check(b.length===SIZE&&u(b,16)===HEAD&&u(b,20)===SIZE-HEAD,'Unsupported save. Use an MVP Baseball 2005 PS2 roster, not a dynasty or PC save.');
 check(crc(b.subarray(16,HEAD))===u(b,0)&&crc(b.subarray(HEAD))===u(b,4),'MVP save checksum mismatch.');
 let foot=findWords(b,MARK,HEAD,b.length).filter(p=>p+8<=b.length&&u(b,p+4)===p+4-HEAD);
 check(foot.length===1,'Could not verify roster stream footer.');
 for(let p=foot[0]+8;p<b.length;p++)check(b[p]===((p-HEAD)%2?0xbb:0x55),'Invalid roster padding.');
 const delta=foot[0]+4-HEAD-0xe4831;
 const primary=HEAD+0x1f581+delta;
 const left=primary+ROWS*60+4,right=left+ROWS*16+4;
 check(primary>0x10000&&right+ROWS*16<b.length&&[primary-4,left-4,right-4,right+ROWS*16].every(p=>u(b,p)===TAG),'Unknown PS2 player table layout.');
 let keyPos=findWords(b,ROWS,primary-42000,primary-ROWS*12).filter(p=>u(b,p+4)===ROWS);
 check(keyPos.length===1,'Cannot identify player ID list.');
 let keys=new Map(),rowKeys=new Array(ROWS);
 for(let i=0;i<ROWS;i++){let q=keyPos[0]+8+i*12,k=u(b,q),r=u(b,q+4);check(r<ROWS&&u(b,q+8)===r&&!keys.has(k)&&rowKeys[r]===undefined,'Invalid player key list.');keys.set(k,r);rowKeys[r]=k}
 // Find the pitching key list near the fixed end of the compact rating table.
 const pitchHeads=findWords(b,PR,right+ROWS*16,foot[0]).filter(p=>{
  let n=u(b,p+4);if(n<1||n>PR||p+8+PR*12+4+PR*20+4>b.length)return false;
  return u(b,p+8+PR*12+4+PR*20)===TAG;
 });
 check(pitchHeads.length===1,'Cannot verify pitching table.');
 let ph=pitchHeads[0],pitches=ph+8+PR*12+4, pitchKeys=new Map(), pitchRows=new Set(), count=u(b,ph+4);
 for(let i=0;i<PR;i++){let q=ph+8+i*12,k=u(b,q),r=u(b,q+4);if(!keys.has(k)||r>=PR||u(b,q+8)!==r)continue;if(pitchKeys.has(k))continue;pitchKeys.set(k,r);pitchRows.add(r)}
 check(pitchKeys.size>=count-2&&pitchRows.size===pitchKeys.size,'Invalid pitching key list.');
 return {primary,left,right,keys,rowKeys,pitches,pitchKeys,count,delta,footer:foot[0]};
}
function teams(b,L){
 const list=Array.from({length:126},(_,i)=>{let p=0x1944+60*i;return {id:i,abbr:str(b,p+24,4),city:str(b,p+28,16),name:str(b,p+4,20),level:i<30?'MLB':i<32?'All-Star':i<62?'AAA':i<92?'AA':i<122?'A':'Special',members:[]}});
 check(list.every(t=>t.abbr&&t.name&&t.city),'Team directory not recognized.');
 const starts=[],first=0x36c0,limit=L.primary-ROWS*12-2000;
 for(let p=first;p+192<limit;p++){if(b[p+10]!==0x55||b[p+11]!==0xbb)continue;if([1,2,3].every(j=>b[p+10+48*j]===0x55&&b[p+11+48*j]===0xbb)){starts.push(p);p+=191}}
 check(starts.length>=124&&starts.length<=126&&starts[0]===first,'Roster team blocks not recognized.');
 // The four bonus teams have variant blocks. Never infer their memberships from ambiguous layout.
 const regularMembers=new Set();
 for(let i=0;i<122;i++){
  let begin=starts[i],end=starts[i+1],n=u(b,begin+292);
  check(end-begin>=365&&end-begin<1400&&n<=25&&begin+300+n*4<=end,'Invalid roster membership block '+i+' ('+(end-begin)+', '+n+').');
  let members=[];
  for(let j=0;j<25;j++){let k=u(b,begin+192+4*j);if(k===0||k===0xffffffff)continue;check(L.keys.has(k),'Unknown roster member key.');members.push(k)}
  check(new Set(members).size===members.length,'Duplicate player in team block.');
  const mirror=new Set();
  for(let j=0;j<n;j++){let k=u(b,begin+300+4*j);if(k!==0&&k!==0xffffffff)mirror.add(k)}
  check(mirror.size===members.length&&members.every(k=>mirror.has(k)),'Team member lists disagree.');
  if(i!==30&&i!==31) for(let k of members){check(!regularMembers.has(k),'Player belongs to multiple regular teams.');regularMembers.add(k)}
  list[i].members=members;
 }
 return list;
}
const F=[
 ['jersey','Jersey number','primary',46,7,0,99],
 ['bunting','Bunting','primary',71,4,'step'],
 ['speed','Speed','primary',75,7,0,100],
 ['armStrength','Arm strength','primary',82,4,'step'],
 ['armAccuracy','Arm accuracy','primary',86,4,'step'],
 ['fielding','Fielding','primary',90,4,'step'],
 ['range','Range','primary',96,4,'step'],
 ['durability','Durability','primary',100,4,'step',null,'reference'],
 ['stealing','Stealing aggressiveness','primary',108,4,'step',null,'reference'],
 ['baserunning','Baserunning','primary',112,4,'step',null,'reference'],
 ['contactL','Contact vs LHP','left',0,7,0,100],
 ['powerL','Power vs LHP','left',7,7,0,100],
 ['contactR','Contact vs RHP','right',0,7,0,100],
 ['powerR','Power vs RHP','right',7,7,0,100]
].map(([key,label,table,bit,width,min,max,reference])=>({key,label,table,bit,width,min,max,reference}));
const PF=[
 {key:'stamina',label:'Stamina',table:'pitch',bit:0,width:7,min:1,max:99},
 {key:'pickoff',label:'Pickoff (test field)',table:'pitch',bit:7,width:4,min:'step',reference:'candidate'},
 {key:'fastballControl',label:'Fastball control',table:'pitch',bit:13,width:7,min:0,max:100},
 {key:'fastballVelocity',label:'Fastball velocity (mph)',table:'pitch',bit:20,width:7,min:77,max:101}
];
for(let i=2;i<=5;i++){
 let q=(i-2)*25;
 PF.push({key:'pitch'+i+'Movement',label:'Movement',table:'pitch',bit:32+q,width:4,min:'step',slot:i},
 {key:'pitch'+i+'Control',label:'Control',table:'pitch',bit:39+q,width:7,min:0,max:100,slot:i},
 {key:'pitch'+i+'Velocity',label:'Velocity (mph)',table:'pitch',bit:46+q,width:7,min:0,max:127,slot:i});
}
const FIELDS=[...F,...PF], byField=new Map(FIELDS.map(f=>[f.key,f]));
function address(L,row,key,table){if(table==='pitch'){let pr=L.pitchKeys.get(key);return pr===undefined?null:L.pitches+20*pr}return L[table]+row*(table==='primary'?60:16)}
function info(b,L,row,key,member){
 const p=L.primary+row*60;
 let first=str(b,p+31,12),last=str(b,p+43,16),position=bits(b,p,53,4),secondary=bits(b,p,57,4);
 let out={id:String(key),row,first,last,position,secondary,teams:member||[],pitchTypes:[],trajectories:[]};
 for(let f of FIELDS){let a=address(L,row,key,f.table);if(a===null)continue;let v=bits(b,a,f.bit,f.width);out[f.key]=f.min==='step'?STEP[v]:v}
 if(L.pitchKeys.has(key)){
  let a=address(L,row,key,'pitch');
  for(let i=0;i<4;i++){
   out.pitchTypes.push(bits(b,a,[27,53,78,103][i],4));out.trajectories.push(bits(b,a,36+i*25,3));
  }
  out.currentStamina=bits(b,a,135,7);
 }
 return out;
}
function readPayload(b){
 let L=layout(b),ts=teams(b,L),members=new Map();
 for(let t of ts)for(let k of t.members){if(!members.has(k))members.set(k,[]);members.get(k).push(t.id)}
 let players=[];
 for(let row=0;row<ROWS;row++){let k=L.rowKeys[row],p=info(b,L,row,k,members.get(k));
  if((p.first||p.last)&&(!(p.first==='Default'&&p.last==='Default')||p.teams.length))players.push(p);
 }
 return {layout:L,teams:ts,players};
}
function canEdit(p,f,experimental){
 if(f.reference&&!experimental)return false;
 if(f.table==='pitch'&&p.stamina===undefined)return false;
 if(f.slot&&(!p.pitchTypes[f.slot-2]||p.pitchTypes[f.slot-2]>=PITCH.length))return false;
 if(f.slot&&f.key.endsWith('Velocity')&&!PITCH_VELOCITY_LIMITS[p.pitchTypes[f.slot-2]])return false;
 return true;
}
function limits(p,f){
 if(f.slot&&f.key.endsWith('Velocity')) return PITCH_VELOCITY_LIMITS[p.pitchTypes[f.slot-2]]??null;
 return f.min==='step'?STEP:[f.min,f.max];
}
function editPayload(b,changes,experimental=false){
 // Transaction: validate in a private copy. Unchanged fields/bytes stay untouched.
 let model=readPayload(b),out=Uint8Array.from(b),m=new Map(model.players.map(p=>[p.id,p])),L=model.layout;
 let touched=new Set();
 for(let [id,fields] of changes){
  id=String(id);check(!touched.has(id),'Duplicate player ID '+id);touched.add(id);
  let p=m.get(id);check(p,'Unknown or blank player ID '+id);
  for(let [key,value] of Object.entries(fields)){
   if(key==='first'||key==='last'){
    if(value===p[key])continue;
    check(experimental,'Name editing requires experimental options.');
    let n=key==='first'?12:16,off=key==='first'?31:43;
    check(typeof value==='string'&&value.length<n&&[...value].every(c=>c.charCodeAt(0)>=32&&c.charCodeAt(0)<=255),'Name too long or unsupported characters: '+key);
    check(key!=='last'||value.trim(),'Last name cannot be blank.');
    let a=L.primary+p.row*60+off;out.fill(0,a,a+n);for(let i=0;i<value.length;i++)out[a+i]=value.charCodeAt(i);
    continue;
   }
   let f=byField.get(key);check(f,'Unknown field '+key);
   if(value===p[key])continue;
   check(canEdit(p,f,experimental),f.label+' is not enabled on this player.');
   let v=Number(value),a=address(L,p.row,Number(id),f.table),lim=limits(p,f);
   check(Number.isInteger(v)&&lim&&(f.min==='step'?lim.includes(v):v>=lim[0]&&v<=lim[1]),'Invalid '+f.label+' for '+p.first+' '+p.last);
   put(out,a,f.bit,f.width,f.min==='step'?STEP.indexOf(v):v);
   if(key==='stamina'){let cur=p.currentStamina;put(out,a,135,7,cur>=p.stamina?v:Math.min(cur,v))}
  }
 }
 w(out,4,crc(out.subarray(HEAD)));readPayload(out);return out;
}
function openArchive(bytes,archive){
 const a=archive.openSave(bytes,'');
 let files=a.files.filter(f=>f.data.length===SIZE&&u(f.data,16)===HEAD&&u(f.data,20)===SIZE-HEAD);
 check(a.format==='PSU'||a.format==='MAX','Only PS2 PSU/MAX roster archives are supported.');
 check(files.length===1&&/^BASLUS-21135R/i.test(a.directory||a.title),'Not a supported US MVP Baseball 2005 PS2 roster archive.');
 let payload=files[0].data, model=readPayload(payload);
 for(let [name,off] of [['title.ico',8],['icon.sys',12]]){let f=a.files.find(f=>f.name===name);check(f&&crc(f.data)===u(payload,off),'Save icon checksum mismatch.')}
 return {original:bytes,a,filename:files[0].name,payload,model};
}
function exportArchive(state,format,archive){
 const b=state.payload;readPayload(b);
 let files=state.a.files.map(f=>({name:f.name,data:f.name===state.filename?b:f.data}));
 let directory=state.a.directory||state.a.title,out;
 const enc=new TextEncoder(),putName=(buf,p,s,n)=>{let x=enc.encode(s);check(x.length>0&&x.length<n,'Archive name too long');buf.set(x,p)};
 if(format==='PSU'&&state.a.format==='PSU'){out=Uint8Array.from(state.original);let f=state.a.files.find(f=>f.name===state.filename);out.set(b,f.start)}
 else if(format==='PSU'){
  let size=1536+files.reduce((n,f)=>n+512+Math.ceil(f.data.length/1024)*1024,0);out=new Uint8Array(size);
  function entry(p,name,mode,n){view(out).setUint16(p,mode,true);w(out,p+4,n);putName(out,p+64,name,32);for(let k of [8,24]){out[p+k+4]=1;out[p+k+5]=1;view(out).setUint16(p+k+6,2026,true)}}
  entry(0,directory,0x8427,files.length+2);entry(512,'.',0x8427,0);entry(1024,'..',0x8427,0);let p=1536;
  for(let f of files){entry(p,f.name,0x8497,f.data.length);out.set(f.data,p+512);p+=512+Math.ceil(f.data.length/1024)*1024}
 }else if(format==='MAX'){
  let next=(p,n)=>((p+36+n+8+15)&~15)-8;
  let size=files.reduce((p,f)=>next(p,f.data.length),0),raw=new Uint8Array(size),p=0;
  for(let f of files){w(raw,p,f.data.length);putName(raw,p+4,f.name,32);raw.set(f.data,p+36);p=next(p,f.data.length)}
  let packed=archive.compress(raw);out=new Uint8Array(92+packed.length);out.set(enc.encode('Ps2PowerSave'));putName(out,16,directory,32);
  let title=state.a.format==='MAX'?state.a.title:'MVP 2005 Roster';putName(out,48,title.slice(0,31),32);w(out,80,packed.length+4);w(out,84,files.length);w(out,88,size);out.set(packed,92);w(out,12,archive.crc32(out,true))
 }else throw Error('Unsupported export format');
 let result=openArchive(out,archive);
 check(result.a.format===format&&result.a.files.length===files.length&&result.a.files.every((f,i)=>f.name===files[i].name&&f.data.length===files[i].data.length&&f.data.every((x,j)=>x===files[i].data[j])),'Export verification failed.');
 return out;
}
const api={STEP,POS,PITCH,F,PF,FIELDS,readPayload,editPayload,openArchive,exportArchive,canEdit,limits,crc};
if(typeof module!=='undefined')module.exports=api;else root.MVP05=api;
})(globalThis);
