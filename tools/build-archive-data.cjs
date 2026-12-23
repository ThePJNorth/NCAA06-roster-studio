/* Rebuild offline browser assets whenever archive.json or a bundled save changes.
   Run: node tools/build-archive-data.cjs from the extracted project. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),catalog=JSON.parse(fs.readFileSync(path.join(root,'archive.json'),'utf8'));
if(!Array.isArray(catalog))throw Error('Invalid archive catalog');
const saved=Object.create(null);
for(const project of catalog){
 for(const version of project.versions){
  for(const f of version.files){
   if(!/^saves\/[A-Za-z0-9_.-]+\.(max|psu)$/i.test(f.path))throw Error('Invalid save path: '+f.path);
   const bytes=fs.readFileSync(path.join(root,f.path));
   if(bytes.length!==f.bytes)throw Error('Catalog size mismatch: '+f.path);
  }
  if(project.editor!=='ncaa06')continue;
  // Original 2005 v1.0 already resides directly inside ncaa06.html.
  if(project.id==='ncaa06-2005'&&version.version==='1.0')continue;
  let f=version.files.find(f=>f.format==='MAX'||f.format==='PSU');
  if(f)saved[f.path]=fs.readFileSync(path.join(root,f.path)).toString('base64');
 }
}
fs.writeFileSync(path.join(root,'archive-data.js'),'/* Generated from archive.json — run tools/build-archive-data.cjs after updates. */\nglobalThis.RC_ARCHIVE_CATALOG='+JSON.stringify(catalog)+';\n');
fs.writeFileSync(path.join(root,'archive-save-data.js'),'/* Generated bundled archive save data for offline NCAA 06 imports. */\nglobalThis.RC_ARCHIVE_SAVES='+JSON.stringify(saved)+';\n');
console.log('Prepared '+catalog.length+' archive projects and '+Object.keys(saved).length+' additional offline editor saves.');
