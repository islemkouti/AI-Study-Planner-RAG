// Banc apparié du rendu réel, sans navigateur ni modification de la page.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const crypto=require('node:crypto'),ts=require('typescript'),R=require('react'),jsx=require('react/jsx-runtime');
const render=require('react-dom/server').renderToStaticMarkup;
const read=f=>fs.readFileSync(f,'utf8'),json=f=>JSON.parse(read(f));
const dir='src/app/(student)/studyverify/';
const page=read(dir+'page.tsx'),source=read(dir+'EvidenceInspector.tsx');
const snippet=(a,b)=>{const i=page.indexOf(a),j=page.indexOf(b,i);assert(i>=0&&j>i);return page.slice(i,j)};
const app=source+'\nconst url=x=>x;\n'+snippet('const citationList =','</ul>;')+'</ul>;'+
  '\nexport function Article({turn,inspectorEnabled,request}){const index=0;return ('+
  page.slice(page.lastIndexOf('<article',page.indexOf('{turn.question}')),page.indexOf('</article>',page.indexOf('{turn.question}')))+'</article>)}';
const js=ts.transpileModule(app,{compilerOptions:{module:ts.ModuleKind.CommonJS,
  jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2020}}).outputText;
let states,n,click;
const hooks={...R,useState(init){let i=n++;return [states[i]??init,v=>{states[i]=v}]}};
const runtime={...jsx,jsx(t,p,k){if(t==='button')click=p.onClick;return jsx.jsx(t,p,k)}};
const mod={};
new Function('exports','require',js)(mod,id=>id==='react'?hooks:id==='react/jsx-runtime'?runtime:require(id));
const chunks=json('livraison/cache/chunks.json'),qs=json('corpus/questions.json');
const checks=json('corpus/integrite.json');
assert.equal(crypto.createHash('sha256').update(fs.readFileSync('corpus/questions.json')).digest('hex'),checks.questions);
assert.equal(chunks.length,161);
const rows={};
async function trial(name,turn,passages) {
  for(const enabled of [false,true]){
    states=[];click=null;
    const request=async url=>passages[url.slice('documents/'.length)]??[];
    function draw(){n=0;return render(R.createElement(mod.Article,{turn,inspectorEnabled:enabled,request}))}
    let html=draw();
    if(click){await click();html=draw()}
    const v=(((rows[name]??={})[enabled?'on':'off'])??={n:0,alerts:0,ids:0,context:0,links:0,exact:0});
    v.n++;
    v.alerts+=Number(html.includes('Anomalie détectée'));
    v.ids+=Number(html.includes(' / '+turn.citations[0].passage_id+'<'));
    v.context+=Number(html.includes('Lire le passage complet'));
    v.links+=Number(html.includes('href="documents/'));
    v.exact+=Number(html.includes('Présence textuelle vérifiée'));
  }
}
(async()=>{
 let total=0;
 const seen=new Set(),unique=new Set();
 for(const q of qs){
  assert.equal(q.jeu,'dev');
  for(const e of q.preuves){
   total++;
   const list=chunks.filter(([d])=>d===e.doc_id).map(([,p])=>p);
   const hit=list.find(p=>(e.page?p.page===e.page:Number(p.location.split(' ').at(-1))===e.ligne)&&p.text.includes(e.extrait));
   if(!hit)continue;
   seen.add(q.id);unique.add(JSON.stringify(e));
   const ref={source:'1',document:e.doc_id,document_id:e.doc_id,passage_id:hit.id,quote:e.extrait,page:hit.page,location:hit.location};
   const turn={question:q.question,status:'answered',answer:e.extrait+' [1]',citations:[ref]};
   for(const [name,diff] of Object.entries({exact:{},extrait:{quote:e.extrait+' ⟦altéré⟧'},
    passage:{passage_id:'absent-000'},localisation:hit.page?{page:hit.page+1}:{location:'inconnue'}}))
     await trial(name,{...turn,citations:[{...ref,...diff}]},{[e.doc_id]:list});
   await trial('renvoi',{...turn,answer:'[2]'},{[e.doc_id]:list});
  }
 }
 assert.equal(total,71);assert(seen.size);
 await trial('contre_exemple',{question:'Heure ?',answer:'Départ à 14 h [1]',status:'answered',citations:[
  {document:'Fictif',document_id:'x',source:'1',passage_id:'p1',page:1,quote:'Départ à midi.'}]},
  {x:[{id:'p1',page:1,text:'Départ à midi.'}]});
 const result={preuves:total,questions:seen.size,preuves_distinctes:unique.size,rows};
 const dest=process.argv[2]||'resultats/inspecteur';
 fs.mkdirSync(dest,{recursive:true});
 fs.writeFileSync(path.join(dest,'mesures.json'),JSON.stringify(result,null,2));
 const labels=['Lien documentaire','Identifiants visibles','Accès au passage','Contrôle exact réussi','Alertes sur défauts'];
 const values=['links','ids','context','exact','alerts'].map(k=>['off','on'].map(s=>{
 const cases=k==='alerts'?['extrait','passage','localisation','renvoi']:['exact'];
 return [cases.reduce((n,x)=>n+rows[x][s][k],0),cases.reduce((n,x)=>n+rows[x][s].n,0)]}));
 fs.writeFileSync(path.join(dest,'comparaison.csv'),'indicateur,sans,avec,total\n'+values.map(([a,b],i)=>[labels[i],a[0],b[0],a[1]].join(',')).join('\n')+'\n');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="850" height="440" font-family="Arial" fill="#102842"><rect width="100%" height="100%" fill="#f6f9fc"/><text x="25" y="38" font-size="23" font-weight="bold">Evidence Inspector · essais appariés DEV</text><text x="25" y="65">Sans (gris) / avec vérification (vert) · nombre de cas</text>'+
 values.map((pair,i)=>'<text x="25" y="'+(109+62*i)+'">'+labels[i]+'</text>'+pair.map(([v,d],j)=>{
 const y=85+62*i+21*j;
 return '<rect x="250" y="'+y+'" height="15" width="'+(450*v/d)+'" fill="'+(j?'#00786f':'#78889c')+'"/><text x="715" y="'+(y+13)+'">'+v+' / '+d+'</text>'
 }).join('')).join('')+'<text x="25" y="415">Contrôle technique après clic simulé · aucune mesure de compréhension humaine</text></svg>';
 fs.writeFileSync(path.join(dest,'comparaison.svg'),svg);
 console.log(result.questions,result.preuves_distinctes,JSON.stringify(rows));
})().catch(e=>{console.error(e.name,e.stack.split('\n').filter(l=>l.includes('inspecteur.cjs')).slice(0,2));process.exitCode=1});
