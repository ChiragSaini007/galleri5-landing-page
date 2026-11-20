const fs=require('fs'), path=require('path');
const dir=path.join(__dirname,'..','..','dashboard','assets');
global.window={addEventListener(){}, open(){return null}};
global.document={addEventListener(){},getElementById(){return null},createElement(){return {style:{},appendChild(){},querySelector(){return null}}},body:{appendChild(){}},head:{appendChild(){}}};
global.localStorage={_d:{},getItem(k){return this._d[k]??null},setItem(k,v){this._d[k]=v}};
const G={};window.G5=G;
['data.js','charts.js','core.js','metrics.js','trends-data.js','llm-data.js','ui.js','creator-ai.js','insights.js','guide.js','alerts.js','exporter.js','merlin.js','miro-engine.js'].forEach(f=>{
  try{ new Function('window','document','localStorage','location',fs.readFileSync(path.join(dir,f),'utf8'))(window,document,localStorage,{hash:'',href:''}); }catch(e){ console.log('LOAD ERR',f,e.message); process.exit(1);} });
G.state.platform='ig'; G.state.range=30;
const strip=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const qs=JSON.parse(fs.readFileSync(path.join(__dirname,'questions.json'),'utf8'));
let ctx=null, bad=0;
qs.forEach(item=>{
  const q=typeof item==='string'?item:item.q, exp=typeof item==='string'?null:item.expect;
  if(item.reset) ctx=null;
  let r; try{ r=G.merlin.answer(q,{scope:'all',ctx}); }catch(e){ console.log('ERR  ',q,'=>',e.message, (e.stack||'').split('\n')[1]); bad++; return; }
  ctx=r.ctx;
  const ok = !exp || r.intent===exp;
  if(!ok) bad++;
  console.log((ok?'ok   ':'FAIL ')+q+'\n       ['+r.intent+']'+(exp&&!ok?' expected '+exp:'')+' '+strip(r.text).slice(0,150)+(r.scope?'  {'+r.scope.platform+','+r.scope.range+'}':'')+(r.note?' NOTE:'+r.note:''));
});
console.log('\nfailures:',bad,'of',qs.length); process.exit(bad?1:0);
