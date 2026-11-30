import {readFile,writeFile,readdir,cp} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import vm from 'node:vm';

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const source=path.join(root,'dist'),output=path.join(root,'github-pages');
const configured=process.env.QIMERA_BASE_PATH||'/';
if(!configured.startsWith('/')||configured.includes('..')||/[?#\\"<>]/.test(configured))throw new Error('Ruta base de GitHub Pages inválida.');
const basePath='/'+configured.split('/').filter(Boolean).join('/')+(configured.split('/').filter(Boolean).length?'/':'');
const siteURL=process.env.QIMERA_SITE_URL||'';
const origin=siteURL?new URL(siteURL).origin:'';
if(siteURL&&!/^https?:/.test(siteURL))throw new Error('La URL pública debe utilizar HTTP o HTTPS.');

await cp(source,output,{recursive:true});
const sandbox={window:{},location:{protocol:'https:',hostname:'pages-build.invalid'},localStorage:{getItem:()=>null},document:{documentElement:{hasAttribute:()=>false,getAttribute:name=>name==='data-qimera-base'?basePath:null}},Intl,URL,setTimeout,clearTimeout};
for(const file of ['content.js','state.js','components.js','community-data.js','community-articles-data.js','community-articles.js'])vm.runInNewContext(await readFile(path.join(source,file),'utf8'),sandbox);
const Q=sandbox.window.Qimera;
let pages=0;
async function prepare(dir){
  for(const entry of await readdir(dir,{withFileTypes:true})){
    const filename=path.join(dir,entry.name);
    if(entry.isDirectory()){await prepare(filename);continue;}
    if(entry.name!=='index.html')continue;
    let html=await readFile(filename,'utf8');
    const relative=path.relative(output,path.dirname(filename)).split(path.sep).filter(Boolean).join('/');
    const route=relative?'/'+relative:'/';
    html=html.replace('<html lang="es-CL">',`<html lang="es-CL" data-qimera-base="${Q.escape(basePath)}">`);
    html=html.replace(/\bhref="(\/(?!\/)[^"]*)"/g,(_,href)=>`href="${Q.escape(Q.sitePath(href))}"`);
    const article=Q.communityArticleForPath(route);
    if(article){
      html=html.replace(/<(?:meta|link)\b(?=[^>]*\bdata-community-article-meta\b)[^>]*>\r?\n?/gi,'')
        .replace(/<script\b(?=[^>]*\bdata-community-article-meta\b)[^>]*>[\s\S]*?<\/script>\r?\n?/gi,'')
        .replace('</head>',Q.communityArticleMetaTags(article,origin)+'\n</head>');
    }
    await writeFile(filename,html);pages++;
  }
}
await prepare(output);
await writeFile(path.join(output,'.nojekyll'),'');
console.log(JSON.stringify({output,basePath,siteURL:siteURL||'relative URLs',pages}));
