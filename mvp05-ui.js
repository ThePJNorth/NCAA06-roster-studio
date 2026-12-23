(function(){
'use strict';
const M=window.MVP05,A=window.MAX,$=id=>document.getElementById(id);
let state=null,selected=null,page=0,dirty=new Set(),pending=null;
const PAGE=50;
const safe=(s)=>String(s??'');
function status(msg,error=false,id='status'){let n=$(id);n.textContent=msg;n.className='status '+(error?'error':'ok')}
const el=(tag,text,klass)=>{let n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(klass)n.className=klass;return n};
function clear(n){n.replaceChildren()}
function download(data,name,type){let url=URL.createObjectURL(new Blob([data],{type}));let a=el('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function current(){return state?.model.players.find(p=>p.id===selected)}
function refreshModel(){state.model=M.readPayload(state.payload);$('editCount').textContent=dirty.size.toLocaleString()}
function teamLabel(p){let id=p.teams.find(i=>i<30||i>=32&&i<122)??p.teams[0];return id===undefined?'—':state.model.teams[id].abbr}
function affiliation(p){return p.teams.length?p.teams.map(i=>state.model.teams[i].city+' '+state.model.teams[i].name+' ('+state.model.teams[i].level+')').join(' · '):'No regular team identified'}
function fillTeams(){
 let old=$('team').value,lv=$('level').value;clear($('team'));$('team').append(new Option('All teams',''));
 for(let t of state.model.teams.filter(t=>t.id<122&&(!lv||lv===t.level)))$('team').append(new Option(t.city+' '+t.name+' · '+t.level,t.id));
 if([...$('team').options].some(x=>x.value===old))$('team').value=old;
}
function renderList(){
 if(!state)return;
 let q=$('query').value.toLowerCase().trim(),lv=$('level').value,tm=$('team').value,po=$('position').value;
 let players=state.model.players.filter(p=>(!q||(p.first+' '+p.last+' '+p.id).toLowerCase().includes(q))&&(!po||String(p.position)===po)&&(!tm||p.teams.includes(Number(tm)))&&(!lv||lv==='unassigned'?!lv||!p.teams.some(i=>i<30||i>=32&&i<122):p.teams.some(i=>state.model.teams[i].level===lv)));
 players.sort((a,b)=>a.last.localeCompare(b.last)||a.first.localeCompare(b.first)||a.row-b.row);
 let max=Math.max(0,Math.ceil(players.length/PAGE)-1);page=Math.min(page,max);
 $('resultCount').textContent=players.length.toLocaleString()+' results';$('pageLabel').textContent=(page+1)+' / '+(max+1);$('prev').disabled=page===0;$('next').disabled=page===max;
 clear($('players'));
 for(let p of players.slice(page*PAGE,(page+1)*PAGE)){let tr=el('tr');if(p.id===selected)tr.className='selected';let a=el('td'),button=el('button',(p.first+' '+p.last).trim());button.type='button';button.onclick=()=>{selected=p.id;renderList();renderPlayer()};a.append(button);tr.append(a,el('td',teamLabel(p)),el('td',M.POS[p.position]||'?'),el('td',p.jersey));$('players').append(tr)}
}
function group(label){let g=el('div',undefined,'group');g.append(el('h3',label));let f=el('div',undefined,'fields');g.append(f);$('fields').append(g);return f}
function addControl(container,p,f){
 let editable=M.canEdit(p,f,$('experimental').checked),label=el('label',f.label,editable?'':'readonly'),input;
 let v=p[f.key],lim=M.limits(p,f);
 if(f.min==='step'&&editable){input=el('select');for(let x of M.STEP)input.append(new Option(x,x));input.value=v}
 else {input=el('input');input.type='number';input.value=v??'';if(editable&&lim){input.min=Math.min(lim[0],v);input.max=Math.max(lim[1],v);input.step='1';input.required=true}}
 input.name=f.key;input.disabled=!editable;
 if(!editable){
  let reason=f.reference&&!$('experimental').checked?'Preview field — enable preview editing above.':'Read-only — supported range or pitch not verified.';
  input.title=reason;label.append(el('small',reason));
 }
 label.append(input);
 if(editable&&f.slot&&f.key.endsWith('Velocity')&&![6,7].includes(p.pitchTypes[f.slot-2])){
  let hint=el('small','Preview range: '+lim[0]+'–'+lim[1]+' mph');hint.title='Conservative range observed in the original PS2 roster; in-game limits still need confirmation.';label.append(hint);
 }
 container.append(label)
}
function renderPlayer(){
 let p=current();$('empty').hidden=!!p;$('editForm').hidden=!p;if(!p)return;
 $('playerName').textContent=(p.first+' '+p.last).trim();$('playerInfo').textContent=affiliation(p)+' · '+(M.POS[p.position]||'Unknown')+' · Secondary: '+(p.secondary===p.position?'None':M.POS[p.secondary]||'Unknown')+' · ID '+p.id;
 clear($('fields'));let g=group('Player information');
 for(let key of ['first','last']){let l=el('label',key==='first'?'First name':'Last name'),i=el('input');i.value=p[key];i.name=key;i.maxLength=key==='first'?11:15;i.disabled=!$('experimental').checked;l.append(i);g.append(l)}
 addControl(g,p,M.F[0]);
 g=group('Hitting');for(let f of M.F.filter(f=>/^(contact|power|bunting)/.test(f.key)))addControl(g,p,f);
 g=group('Fielding & running');for(let f of M.F.filter(f=>!(/^(contact|power|bunting|jersey)/.test(f.key))))addControl(g,p,f);
 if(p.stamina!==undefined){
  g=group('Pitching');for(let f of M.PF.filter(f=>!f.slot))addControl(g,p,f);
  let gOuter=el('div',undefined,'group');gOuter.append(el('h3','Additional pitches'));$('fields').append(gOuter);
  p.pitchTypes.forEach((type,i)=>{if(!type)return;let h=el('div',undefined,'pitchHeader'),code=p.trajectories[i],trajectory=type===6&&code===2?'2-to-8':type===7&&code===4?'12-to-6':'code '+code;h.append(el('span','Pitch '+(i+2)+' · '+(M.PITCH[type]||'Unknown')),el('small','Trajectory: '+trajectory));gOuter.append(h);let f=el('div',undefined,'fields');gOuter.append(f);for(let rating of M.PF.filter(x=>x.slot===i+2))addControl(f,p,rating)})
 }
}
function resetPreview(){pending=null;$('applyCSV').disabled=true;$('csvStatus').textContent='';$('csvFile').value=''}
function update(changes){state.payload=M.editPayload(state.payload,changes,$('experimental').checked);for(let [id,c] of changes)if(Object.keys(c).length)dirty.add(String(id));resetPreview();refreshModel();renderList();renderPlayer()}
$('saveFile').onchange=async()=>{let f=$('saveFile').files[0];if(!f)return;if(state&&dirty.size&&!confirm('Discard the current unsaved editing session?')){$('saveFile').value='';return}try{
 status('Reading and validating save…');state=M.openArchive(new Uint8Array(await f.arrayBuffer()),A);state.sourceName=f.name;selected=null;page=0;dirty=new Set();resetPreview();
 $('studio').hidden=false;$('exportMAX').disabled=$('exportPSU').disabled=false;$('playerCount').textContent=state.model.players.length.toLocaleString();$('teamCount').textContent='120';$('pitchCount').textContent=state.model.layout.pitchKeys.size.toLocaleString();$('editCount').textContent='0';
 $('query').value=$('level').value=$('position').value='';fillTeams();renderList();renderPlayer();status('Loaded '+f.name+' · '+state.a.format+' · internal checksums verified.');
 }catch(e){status(e.message,true)}};
 for(let [id,fmt] of [['exportPSU','PSU'],['exportMAX','MAX']])$(id).onclick=()=>{try{status('Building and validating '+fmt+'…');setTimeout(()=>{try{let b=M.exportArchive(state,fmt,A);download(b,state.sourceName.replace(/\.[^.]+$/,'')+'-RC-v0704.'+fmt.toLowerCase(),'application/octet-stream');status('Exported '+fmt+' · archive and game checksums verified. Keep your original save.')}catch(e){status(e.message,true)}},20)}catch(e){status(e.message,true)}};
 for(let s of ['query','level','team','position'])$(s).addEventListener(s==='query'?'input':'change',()=>{page=0;if(s==='level')fillTeams();renderList()});
 $('experimental').onchange=()=>{resetPreview();renderPlayer()};
 $('prev').onclick=()=>{page--;renderList()};$('next').onclick=()=>{page++;renderList()};
 $('resetPlayer').onclick=renderPlayer;
 for(let i=0;i<=10;i++)$('position').append(new Option(M.POS[i],i));
 $('editForm').onsubmit=e=>{e.preventDefault();let p=current();if(!p)return;try{let c={};for(let [k,v] of new FormData(e.target)){let value=k==='first'||k==='last'?v:Number(v);if(value!==p[k])c[k]=value}if(!Object.keys(c).length){status('No changes to apply.');return}update([[p.id,c]]);status('Applied '+Object.keys(c).length+' field changes to '+p.first+' '+p.last+'. Export whenever you are ready.')}catch(e){status(e.message,true)}};
 const head=['PlayerID','first','last','Team','Position',...M.FIELDS.map(f=>f.key)];
 const csvCell=v=>'"'+safe(v).replaceAll('"','""')+'"';
 function parseCSV(s){let a=[],r=[],v='',q=false;for(let i=0;i<s.length;i++){let c=s[i];if(q){if(c==='"'){if(s[i+1]==='"'){v+='"';i++}else q=false}else v+=c}else if(c==='"'&&v==='')q=true;else if(c===','){r.push(v);v=''}else if(c==='\n'){r.push(v.replace(/\r$/,''));a.push(r);r=[];v=''}else v+=c}if(q)throw Error('Unterminated quoted CSV field');if(r.length||v){r.push(v.replace(/\r$/,''));a.push(r)}return a.filter(r=>r.some(v=>v!==''))}
 $('exportCSV').onclick=()=>{let rows=[head,...state.model.players.map(p=>[p.id,p.first,p.last,teamLabel(p),M.POS[p.position]||'',...M.FIELDS.map(f=>f.slot&&!p.pitchTypes[f.slot-2]?'':p[f.key]??'')])];download('\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n')+'\r\n','MVP2005-Players.csv','text/csv;charset=utf-8')};
 $('csvFile').onchange=async()=>{pending=null;$('applyCSV').disabled=true;let f=$('csvFile').files[0];if(!f)return;try{
 let rows=parseCSV((await f.text()).replace(/^\uFEFF/,'')),h=rows.shift();if(!h||!h.includes('PlayerID')||new Set(h).size!==h.length||h.some(k=>!head.includes(k)))throw Error('Invalid CSV headers. Start with Export all players CSV.');
 let map=new Map(state.model.players.map(p=>[p.id,p])),seen=new Set(),changes=[];for(let row of rows){if(row.length!==h.length)throw Error('CSV row has wrong number of columns.');let rec=Object.fromEntries(h.map((k,i)=>[k,row[i]])),id=rec.PlayerID.trim(),p=map.get(id);if(seen.has(id))throw Error('Duplicate PlayerID '+id);seen.add(id);if(!p)throw Error('Unknown PlayerID '+id);let c={};for(let k of h){if(['PlayerID','Team','Position'].includes(k)||rec[k]==='')continue;let v=['first','last'].includes(k)?rec[k]:Number(rec[k]);if(!['first','last'].includes(k)&&!/^\d+$/.test(rec[k].trim()))throw Error('Invalid numeric value for '+k+' on '+id);if(v!==p[k])c[k]=v}if(Object.keys(c).length)changes.push([id,c])}
 if(!changes.length){status('No changes found.',false,'csvStatus');return}M.editPayload(state.payload,changes,$('experimental').checked);pending=changes;$('applyCSV').disabled=false;status('Preview: '+changes.length+' player records, '+changes.reduce((n,[,c])=>n+Object.keys(c).length,0)+' fields. No changes applied yet.',false,'csvStatus');
 }catch(e){status(e.message,true,'csvStatus')}};
 $('applyCSV').onclick=()=>{if(!pending)return;try{let n=pending.length;update(pending);status('Applied CSV to '+n+' players.',false,'csvStatus');status('CSV changes applied. Export the save when ready.')}catch(e){status(e.message,true,'csvStatus')}};
})();
