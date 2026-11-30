import {readFile,writeFile,mkdir,cp} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {generateCommunityArticles} from './generate-community-articles.mjs';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist=path.join(root,'dist');
const mime={'.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.otf':'font/otf','.ttf':'font/ttf','.woff2':'font/woff2','.svg':'image/svg+xml'};
const assetData=new Map();
async function inlineAssets(text){
  const names=[...new Set([...text.matchAll(/assets\/[\w@.\/-]+\.(?:png|webp|jpg|jpeg|otf|ttf|woff2|svg)/g)].map(m=>m[0]))];
  for(const name of names){
    if(!assetData.has(name)){const b=await readFile(path.join(dist,name));assetData.set(name,`data:${mime[path.extname(name)]};base64,${b.toString('base64')}`);}
    text=text.replaceAll(name,assetData.get(name));
  }
  return text;
}
await generateCommunityArticles();
let index=await readFile(path.join(dist,'index.html'),'utf8');
const sandbox={window:{},location:{protocol:'https:',hostname:'static-build.invalid'},localStorage:{getItem:()=>null},document:{documentElement:{hasAttribute:()=>false}},Intl,URL,setTimeout,clearTimeout};
vm.runInNewContext(await readFile(path.join(dist,'content.js'),'utf8'),sandbox);
for(const file of ['revista-data.js','interviews-data.js','interviews-more-data.js','collaborators-data.js','community-data.js','community-articles-data.js','state.js','components.js','community-store.js','community-articles.js','community.js'])vm.runInNewContext(await readFile(path.join(dist,file),'utf8'),sandbox);
const routes=[...sandbox.window.Qimera.content.pages.map(p=>p.path),...sandbox.window.Qimera.interviewRoutes,...sandbox.window.Qimera.collaboratorRoutes,...sandbox.window.Qimera.communityRoutes,'/guardados',...sandbox.window.Qimera.content.products.map(p=>'/coleccion/producto/'+p.id)].filter((p,i,all)=>p!=='/'&&all.indexOf(p)===i);
for(const route of routes){
  const dir=path.join(dist,route.slice(1));await mkdir(dir,{recursive:true});
  const Q=sandbox.window.Qimera,article=Q.communityArticleForPath(route);
  let html=index;
  if(article){
    html=html.replace(/<title>[^<]*<\/title>/,`<title>${Q.escape(article.metaTitle)}</title>`)
      .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${Q.escape(article.metaDescription)}">`)
      .replace('</head>',Q.communityArticleMetaTags(article)+'\n</head>')
      .replace('Activa JavaScript para explorar Qimera y probar sus interacciones.','Puedes leer este artículo completo. Activa JavaScript para usar los comentarios y las interacciones del Muro.');
  }
  if(article||route==='/comunidad')html=html.replace('<main id="main-content" tabindex="-1"></main>',`<main id="main-content" tabindex="-1">${Q.communityPage(route)}</main>`);
  await writeFile(path.join(dir,'index.html'),html);
}
if(process.argv.includes('--static-only')){console.log(JSON.stringify({staticRoutes:routes.length,output:dist}));process.exit(0);}
let standalone=index.replace('<html lang="es-CL">','<html lang="es-CL" data-qimera-standalone>');
standalone=standalone.replace(/  <base[^>]+>\r?\n/,'').replace(/  <script>if\(location.protocol[^\n]+\n/,'').replace(/  <link rel="preload"[^>]+>\r?\n/,'');
for(const stylesheet of ['styles.css','home-layout.css','expanded.css','revista.css','compact.css','revista-layout.css','interviews.css','interviews-more.css','collection.css','collection-mockup.css','qimera-type.css','collaborators.css','ornaments.css','account.css','account-subscription.css','account-seal.css','community.css','community-mockup.css','community-articles.css']){
  standalone=standalone.replace(`  <link rel="stylesheet" href="${stylesheet}">`,`  <style>${await inlineAssets(await readFile(path.join(dist,stylesheet),'utf8'))}</style>`);
}
const scripts=[];
for(const file of ['content.js','state.js','components.js','home.js','expanded.js','revista-data.js','interviews-data.js','interviews-more-data.js','collaborators-data.js','revista.js','interviews.js','collection.js','cart.js','collaborators.js','account.js','account-subscription.js','community-data.js','community-articles-data.js','community-store.js','community-articles.js','community.js','app.js']){
  let source=await readFile(path.join(dist,file),'utf8');
  if(file==='content.js'){
    for(const product of sandbox.window.Qimera.content.products)source=source.replaceAll(product.image,assetData.has(product.image)?assetData.get(product.image):await inlineAssets(product.image));
  }
  source=await inlineAssets(source);
  scripts.push(`<script>\n${source.replace(/<\/script/gi,'<\\/script')}\n</script>`);
}
standalone=standalone.replace(/  <script defer[^>]+><\/script>\r?\n/g,'');
standalone=standalone.replace('</body>',scripts.join('\n')+'\n</body>');
standalone=await inlineAssets(standalone);
assert.ok(!/<base\b/i.test(standalone),'El HTML independiente no debe conservar una base externa.');
const exportedScripts=[...standalone.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
assert.equal(exportedScripts.length,scripts.length,'Cada módulo debe cargarse una sola vez.');
for(const [index,match] of exportedScripts.entries()){
  assert.ok(!/\bsrc\s*=/.test(match[1]),'El HTML independiente no debe solicitar scripts externos.');
  new vm.Script(match[2],{filename:`exported-module-${index}.js`});
}
await writeFile(path.join(root,'Abrir_Qimera.html'),standalone);
console.log(JSON.stringify({standalone:path.join(root,'Abrir_Qimera.html'),bytes:Buffer.byteLength(standalone),staticRoutes:routes.length,embeddedAssets:assetData.size}));
