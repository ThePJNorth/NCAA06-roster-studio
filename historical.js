(function(root){
const M=typeof module==='object'?require('./engine.js'):root.MAX;
const csv=(headers,rows)=>[headers,...rows].map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
function build(bytes,text,players){
 const rows=M.parseCSV(text),h=M.csvHeader(rows); if(!h||new Set(h).size!==h.length||!['Team','Position','FirstName','LastName','Overall'].every(k=>h.includes(k)))throw Error('Required columns: Team, Position, FirstName, LastName, Overall');
 const key=(t,p)=>JSON.stringify([t.trim().toLowerCase(),p.trim().toUpperCase()]); const groups=new Map(),slots=new Map(),cut=[],missing=[],assign=[],out=[];
 const parsed=M.readDB(bytes),fields=parsed.tables.find(t=>t.name==='PLAY').fields; if(parsed.tables.some(t=>t.name==='TEAM'))throw Error('Historical builder supports standalone rosters only');
 const limits=['PF','PL'].map(s=>fields.filter(f=>new RegExp('^'+s+'[0-9]{2}$').test(f.name)).length);
 const clean=(v,n)=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z.\-'@±]/g,'').trim().slice(0,n).trim();
 const ratingFields=M.retroHeaders.slice(11,29); const allowed=['FirstName','LastName','JerseyNumber','Class','HeightInches','WeightLbs',...ratingFields];
 for(const p of players){let k=key(p.teamName,String(p.posName));if(!slots.has(k))slots.set(k,[]);slots.get(k).push(p);}
 for(const [i,r] of rows.entries()){if(r.length!==h.length)throw Error('Wrong column count at row '+(i+2));let o=Object.fromEntries(h.map((k,j)=>[k,r[j].trim()]));if(!o.Team||!o.Position||!o.FirstName||!o.LastName||!/^\d+$/.test(o.Overall)||+o.Overall>99)throw Error('Invalid required value at row '+(i+2));o.sourceRow=i+2;let k=key(o.Team,o.Position);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o);}
 const cutRow=(o,reason)=>[o.sourceRow,o.Team,o.Position,o.FirstName,o.LastName,o.Overall,reason];
 for(const [k,g] of groups){g.sort((a,b)=>+b.Overall-+a.Overall||a.sourceRow-b.sourceRow);let s=(slots.get(k)||[]).sort((a,b)=>b.POVR-a.POVR||a.id-b.id);for(let i=0;i<g.length;i++){let o=g[i],p=s[i];if(!p){cut.push(cutRow(o,s.length?'Position capacity':'No matching team/position'));continue;}let v={PlayerID:p.id,Team:p.teamName,Position:p.posName,Overall:p.POVR};for(const f of allowed)v[f]=o[f]??'';v.FirstName=clean(v.FirstName,limits[0]);v.LastName=clean(v.LastName,limits[1]);if(!v.FirstName||!v.LastName)throw Error('Unsupported name at source row '+o.sourceRow);for(const f of ratingFields){if(v[f]==='')continue;if(!/^\d+$/.test(v[f])||+v[f]>99)throw Error('Invalid '+f+' at source row '+o.sourceRow);v[f]=M.ratingValues.reduce((a,b)=>Math.abs(b-+v[f])<Math.abs(a-+v[f])?b:a);}
 out.push(M.retroHeaders.map(f=>v[f]??''));assign.push([p.id,p.teamName,p.posName,p.first+' '+p.last,p.POVR,o.FirstName+' '+o.LastName,o.Overall,v.FirstName+' '+v.LastName,o.sourceRow]);}}
 const used=new Set(assign.map(r=>r[0]));for(const p of players)if(!used.has(p.id))missing.push([p.id,p.teamName,p.posName,p.first,p.last,p.POVR]);
 const importCSV=csv(M.retroHeaders,out),result=M.importRetro(bytes,importCSV,players);
 return {result,assignedIDs:[...used],assigned:assign.length,cut:cut.length,missing:missing.length,importCSV,assignments:csv(['PlayerID','Team','Position','OriginalPlayer','OriginalOverall','HistoricalPlayer','HistoricalOverall','ImportedPlayer','SourceRow'],assign),cuts:csv(['SourceRow','Team','Position','FirstName','LastName','Overall','Reason'],cut),missingCSV:csv(['PlayerID','Team','Position','FirstName','LastName','Overall'],missing)};
}
if(typeof module==='object')module.exports=build;else root.buildHistorical=build;
})(globalThis);
