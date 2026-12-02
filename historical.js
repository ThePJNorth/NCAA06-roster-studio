(function(root){
const M=typeof module==='object'?require('./engine.js'):root.MAX;
const csv=(headers,rows)=>[headers,...rows].map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
function build(bytes,text,players,opt={}){
 const normalize=typeof module==='object'?require('./historical-source.js'):root.normalizeHistorical; const source=normalize(text,opt); text=source.text;
 const rows=M.parseCSV(text),h=M.csvHeader(rows); if(!h||new Set(h).size!==h.length||!['Team','Position','FirstName','LastName','Overall'].every(k=>h.includes(k)))throw Error('Required columns: Team, Position, FirstName, LastName, Overall');
 const key=(t,p)=>JSON.stringify([t.trim().toLowerCase(),p.trim().toUpperCase()]); const groups=new Map(),slots=new Map(),cut=[],missing=[],assign=[],out=[];
 const parsed=M.readDB(bytes),fields=parsed.tables.find(t=>t.name==='PLAY').fields;
 const limits=['PF','PL'].map(s=>fields.filter(f=>new RegExp('^'+s+'[0-9]{2}$').test(f.name)).length);
 const clean=(v,n)=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z.\-'@±]/g,'').trim().slice(0,n).trim();
 const ratingFields=M.retroHeaders.slice(11,29); const allowed=['FirstName','LastName','JerseyNumber','Class','HeightInches','WeightLbs','RedshirtRaw',...ratingFields,...(opt.appearance===false?[]:['SkinTone','HairColor','HairStyle'])];
 for(const p of players){let k=key(p.teamName,String(p.posName));if(!slots.has(k))slots.set(k,[]);slots.get(k).push(p);}
 for(const [i,r] of rows.entries()){if(r.length!==h.length)throw Error('Wrong column count at row '+(i+2));let o=Object.fromEntries(h.map((k,j)=>[k,r[j].trim()]));if(!o.Team||!o.Position||!o.FirstName||!o.LastName||!/^\d+$/.test(o.Overall)||+o.Overall>99)throw Error('Invalid required value at row '+(i+2));o.sourceRow=i+2;let k=key(o.Team,o.Position);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o);}
 const cutRow=(o,reason)=>[o.sourceRow,o.Team,o.Position,o.FirstName,o.LastName,o.Overall,reason];
 for(const [k,g] of groups){g.sort((a,b)=>+b.Overall-+a.Overall||a.sourceRow-b.sourceRow);let s=(slots.get(k)||[]).sort((a,b)=>b.POVR-a.POVR||a.id-b.id);for(let i=0;i<g.length;i++){let o=g[i],p=s[i];if(!p){cut.push(cutRow(o,s.length?'Position capacity':'No matching team/position'));continue;}let v={PlayerID:p.id,Team:p.teamName,Position:p.posName,Overall:p.POVR};for(const f of allowed)v[f]=o[f]??'';v.FirstName=clean(v.FirstName,limits[0]);v.LastName=clean(v.LastName,limits[1]);if(!v.FirstName||!v.LastName)throw Error('Unsupported name at source row '+o.sourceRow);for(const f of ratingFields){if(v[f]==='')continue;if(!/^\d+$/.test(v[f])||+v[f]>99)throw Error('Invalid '+f+' at source row '+o.sourceRow);v[f]=M.ratingValues.reduce((a,b)=>Math.abs(b-+v[f])<Math.abs(a-+v[f])?b:a);}
 if(opt.neckpads&&['FB','LOLB','MLB','ROLB'].includes(p.posName))v.Neckpad=assign.length%2?'Extended':'Neck Roll';
 out.push(M.retroHeaders.map(f=>v[f]??''));assign.push([p.id,p.teamName,p.posName,p.first+' '+p.last,p.POVR,o.FirstName+' '+o.LastName,o.Overall,v.FirstName+' '+v.LastName,o.sourceRow]);}}
 const used=new Set(assign.map(r=>r[0]));for(const p of players)if(!used.has(p.id))missing.push([p.id,p.teamName,p.posName,p.first,p.last,p.POVR]);
 const R=typeof module==='object'?require('./recalc.js'):root.Recalc;
 const raw=source.format==='Raw PS3 PLAY CSV';
 let capped=0;
 if(raw){const keys='PSPD PACC PAWR PAGI PSTR PTHP PTHA PCTH PCAR PBTK PTAK PPBK PRBK PJMP PKPR PKAC PSTA PINJ'.split(' ');const byID=new Map(players.map(p=>[p.id,p]));for(const row of out){const p=byID.get(+row[0]);const cap=p.posName==='FB'?90:p.posName==='TE'?94:null;if(!cap)continue;const q={...p};keys.forEach((k,i)=>q[k]=+row[11+i]);let changed=false;const order=['PRBK','PPBK','PAWR','PBTK','PSTR','PACC','PCAR','PCTH','PSPD','PAGI'];while(R.estimate(q)>cap){let best=null;for(const k of order){const i=M.ratingValues.indexOf(q[k]);if(i<=0)continue;const n=M.ratingValues[i-1],score=R.estimate({...q,[k]:n});if(!best||score<best.score)best={k,n,score};}if(!best)throw Error('Cannot enforce rating ceiling');q[best.k]=best.n;changed=true;}if(changed){capped++;keys.forEach((k,i)=>row[11+i]=q[k]);}}}
 const importCSV=csv(M.retroHeaders,out),result=M.importRetro(bytes,importCSV,players);
 if(raw)result.bytes=R.apply(result.bytes,M.readDB(result.bytes).players.filter(p=>used.has(p.id)).map(p=>p.row));
 const after=M.readDB(result.bytes),beforeByRow=new Map(parsed.players.map(p=>[p.row,p])),t=parsed.tables.find(t=>t.name==='PLAY');const nameKey=p=>JSON.stringify([p.team,p.first.toLowerCase(),p.last.toLowerCase()]);const counts=ps=>{const m=new Map();for(const p of ps){const k=nameKey(p);m.set(k,(m.get(k)||0)+1);}return m;};const oldCounts=counts(parsed.players);const duplicates=[];for(const [k,n] of counts(after.players))if(n>1&&n>(oldCounts.get(k)||0))duplicates.push(k);if(after.players.length!==parsed.players.length)throw Error('Roster size changed');for(const p of after.players){const old=beforeByRow.get(p.row);if(!old||old.id!==p.id||old.position!==p.position)throw Error('Roster identity changed');if(!used.has(p.id)){const start=t.start+p.row*t.stride;for(let j=start;j<start+t.stride;j++)if(bytes[j]!==result.bytes[j])throw Error('Unfilled slot changed: '+p.id);}}

 return {source,result,capped,duplicates,assignedIDs:[...used],assigned:assign.length,cut:cut.length,missing:missing.length,importCSV,assignments:csv(['PlayerID','Team','Position','OriginalPlayer','OriginalOverall','HistoricalPlayer','HistoricalOverall','ImportedPlayer','SourceRow'],assign),cuts:csv(['SourceRow','Team','Position','FirstName','LastName','Overall','Reason'],cut),missingCSV:csv(['PlayerID','Team','Position','FirstName','LastName','Overall'],missing)};
}
if(typeof module==='object')module.exports=build;else root.buildHistorical=build;
})(globalThis);
