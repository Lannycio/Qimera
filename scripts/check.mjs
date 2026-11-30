import {checkCommunity} from './check-community.mjs';
import {checkCommunityArticles} from './check-community-articles.mjs';
import {checkCommunityReader} from './check-community-reader.mjs';
import {readFile,access,readdir} from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist=path.join(root,'dist');
const filenames=['content.js','state.js','components.js','home.js','expanded.js','revista-data.js','interviews-data.js','interviews-more-data.js','collaborators-data.js','revista.js','interviews.js','collection.js','cart.js','collaborators.js','account.js','account-subscription.js','community-data.js','community-articles-data.js','community-store.js','community-articles.js','community.js','app.js'];
const source={};
for(const f of filenames){source[f]=await readFile(path.join(dist,f),'utf8');new vm.Script(source[f],{filename:f});}
const contextFor=(protocol='file:',hostname='',stored='{}',communityStored='{}',standalone=false,basePath='/')=>{
  let memory=stored,communityMemory=communityStored;const events=[];const context={window:{},location:{protocol,hostname},localStorage:{getItem:key=>key==='qimera-community-v1'?communityMemory:memory,setItem:(key,value)=>{if(key==='qimera-community-v1')communityMemory=value;else memory=value;}},document:{documentElement:{hasAttribute:name=>standalone&&name==='data-qimera-standalone',getAttribute:name=>name==='data-qimera-base'?basePath:null},dispatchEvent:event=>events.push(event)},CustomEvent:class{constructor(type){this.type=type;}},Intl,URL,setTimeout,clearTimeout};
  vm.createContext(context);
  for(const f of filenames.filter(f=>f!=='app.js'))new vm.Script(source[f],{filename:f}).runInContext(context);
  context.window.Qimera.toast=()=>{};context.window.Qimera.openLoginDemo=()=>events.push('login');
  return {Q:context.window.Qimera,events,getStored:()=>memory,getCommunityStored:()=>communityMemory,context};
};
let checks=0;
const {Q,events}=contextFor();
assert.equal(Q.state.mode,'visitor');assert.equal(Q.plan().subscribed,false);checks++;
Q.toggleSaved('polera-grafica');assert.equal(Q.state.saved.length,0);assert.ok(events.includes('login'));checks++;
Q.setMode('registered');Q.toggleSaved('polera-grafica');assert.deepEqual([...Q.state.saved],['polera-grafica']);Q.toggleSaved('polera-grafica');assert.equal(Q.state.saved.length,0);checks++;
for(const mode of ['monthly','annual','premium','collector']){Q.setMode(mode);assert.equal(Q.plan().subscribed,true);checks++;}
for(const mode of ['premium','collector']){Q.setMode(mode);Q.simulateRenewal();assert.equal(Q.state.mode,'monthly');assert.equal(Q.plan().price,15000);assert.match(Q.state.renewalNotice,/extra físico no se repite/);checks++;}
Q.setMode('annual');Q.simulateRenewal();assert.equal(Q.state.mode,'annual');assert.equal(Q.plan().price,null);checks++;
const prod=contextFor('https:','qimera-inicio.example','{"mode":"collector"}').Q;assert.equal(prod.isDevelopment,false);assert.equal(prod.state.mode,'visitor');prod.setMode('premium');assert.equal(prod.state.mode,'visitor');checks++;
const tampered=contextFor('file:','','null').Q;assert.equal(tampered.state.mode,'visitor');checks++;
const html=Q.home();
const paths=new Set([...Q.content.pages.map(p=>p.path),...Q.interviewRoutes,...Q.collaboratorRoutes,...Q.communityRoutes,'/guardados',...Q.content.products.map(p=>'/coleccion/producto/'+p.id)]);
for(const match of html.matchAll(/\bhref="(#\/[^" ]*|\/[^" ]*)"/g)){const href=match[1].replace(/^#/,'');assert.ok(paths.has(href),`Missing route ${href}`);checks++;}
const assetPaths=new Set([...html.matchAll(/\bsrc="(assets\/[^" ]+)"/g)].map(m=>m[1]));
for(const match of source['components.js'].matchAll(/\bsrc=\\?"(assets\/[^" ]+)\\?"/g))assetPaths.add(match[1]);
for(const asset of assetPaths){await access(path.join(dist,asset));checks++;}
for(const p of Q.content.products){assert.ok(Number.isInteger(p.price)&&p.price>0);assert.ok(p.catalogueFolio>=43&&p.catalogueFolio<=46);}checks++;
for(const stylesheet of ['styles.css','home-layout.css','expanded.css','revista.css','compact.css','revista-layout.css','interviews.css','interviews-more.css','collection.css','collection-mockup.css','qimera-type.css','collaborators.css','ornaments.css','account.css','account-subscription.css','account-seal.css','community.css','community-mockup.css','community-articles.css']){
  const css=await readFile(path.join(dist,stylesheet),'utf8');assert.equal((css.match(/{/g)||[]).length,(css.match(/}/g)||[]).length);checks++;
}
// Physical pagination must include every cover and interior exactly once.
const D=Q.magazineData;
assert.equal(D.pages.length,72);assert.equal(D.objects.length,17);assert.equal(D.backstage.length,28);checks+=3;
for(const single of [false,true]){
  const seen=[];let n=0;
  while(true){
    const spread=[...Q.magazineSpread(n,single)];seen.push(...spread);
    const next=Q.magazineStep(n,1,single);
    if(next===n)break;
    assert.equal(Q.magazineStep(next,-1,single),n);checks++;
    n=next;
  }
  assert.deepEqual(seen,Array.from({length:72},(_,i)=>i));checks++;
}
for(const mode of ['visitor','registered','monthly','annual','premium','collector']){
  Q.setMode(mode);
  for(let n=0;n<72;n++){
    assert.equal(Q.magazineCanRead(n),n<D.sampleCount||Q.plan().subscribed);checks++;
    const leaf=Q.magazineLeafHTML(n),opening=leaf.match(/^<div class="([^"]+)">/);
    assert.ok(opening,'The page container must close its attributes before its content');
    const content=leaf.slice(opening[0].length,-6);
    assert.ok(opening[1].split(' ').includes('reader-leaf'));
    if(Q.magazineCanRead(n)){
      assert.ok(content.startsWith('<img '),'Readable pages must contain an image element');
      assert.ok(content.includes('src="'+D.pages[n].image+'"'));
    }else{
      assert.ok(!content.includes('<img '),'Locked pages must not contain paid images');
      assert.ok(content.includes('mag-access'));
    }
    checks++;
  }
  for(const invalid of [-1,72,NaN,'1',1.5]){assert.equal(Q.magazineCanRead(invalid),false);checks++;}
  const interviews=Q.interviewsPage(),backstage=Q.backstagePage();
  if(!Q.plan().subscribed){
    assert.ok(!backstage.includes('data-object='));assert.ok(!backstage.includes('data-gallery="2"'));assert.match(interviews,/Entrevistas completas para suscriptores/);checks+=3;
  }else{
    assert.equal((backstage.match(/data-object=/g)||[]).length,17);
    assert.equal((backstage.match(/data-gallery=/g)||[]).length,28);checks+=2;
  }
}
Q.setMode('visitor');
for(const html of [Q.magazinePage(),Q.interviewsPage(),Q.backstagePage()]){
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);checks++;
  for(const jump of html.matchAll(/data-mag-scroll="([^"]+)"/g)){
    assert.ok(ids.includes(jump[1]),`Missing magazine section ${jump[1]}`);checks++;
  }
  assert.ok(!/href="#(?!\/)/.test(html),'Local navigation must preserve the file router');checks++;
  for(const m of html.matchAll(/\bhref="(#\/[^" ]*|\/[^" ]*)"/g)){assert.ok(paths.has(m[1].replace(/^#/,'')));checks++;}
  for(const m of html.matchAll(/\bsrc="(assets\/[^" ]+)"/g))assetPaths.add(m[1]);
  assert.ok(!/data-icon="(?:left|right)"|[→←]/.test(html));checks++;
}
for(const collection of [D.pages,D.backstage,D.objects,D.interviews])for(const entry of collection){
  for(const key of ['image','thumb'])if(entry[key]){await access(path.join(dist,entry[key]));assetPaths.add(entry[key]);checks++;}
}
for(const c of D.chapters){assert.ok(c.page>=0&&c.page<72);checks++;}
for(const a of D.interviews)for(const n of a.pages){assert.ok(n>=0&&n<72);checks++;}
assert.match(source['app.js'],/carousel\.dataset\.carousel==='next'\?-step:step/);checks++;
// At 100% zoom the complete page/spread must fit the available width AND height.
for(const [width,height] of [[280,240],[335,400],[728,650],[940,310],[1180,590],[2400,1300]]){
  for(const pages of [1,2]){
    const fitted=Q.magazineFitWidth(width,height,pages);
    assert.ok(fitted>0&&fitted<=width);
    assert.ok(fitted/pages*842/595<=height+1);checks++;
  }
}
assert.equal(Q.magazineFitWidth(0,0),0);checks++;
// A wrapped toolbar must reduce the page area and keep the controls in view.
for(const [screen,controls] of [[568,210],[667,210],[844,210],[768,150],[1080,150],[375,160]]){
  const height=Q.magazineViewportHeight(screen,controls);
  assert.ok(height+controls+32<=screen);
  assert.ok(height>=140&&height<=690);checks++;
}
assert.ok(Q.magazineViewportHeight(667,230)<Q.magazineViewportHeight(667,150));checks++;
// Turning a physical leaf must pair its front with the correct reverse side.
for(const single of [false,true])for(let index=0;index<72;index++)for(const direction of [-1,1]){
  const before=[...Q.magazineSpread(index,single)],target=Q.magazineStep(index,direction,single),plan=Q.magazineTurnPlan(index,direction,single);
  if(target===before[0]){assert.equal(plan,null);checks++;continue;}
  const after=[...Q.magazineSpread(target,single)];
  assert.deepEqual([...plan.before],before);assert.deepEqual([...plan.after],after);
  assert.equal(plan.front,direction>0?before.at(-1):before[0]);
  assert.equal(plan.back,plan.viewPages===2?(direction>0?after[0]:after.at(-1)):null);
  assert.ok(plan.under.every(page=>page===null||page>=0&&page<72));
  if(plan.viewPages===2){
    assert.equal(plan.under[direction>0?1:0],after.length===2?after[direction>0?1:0]:null);
    assert.equal(plan.under[direction>0?0:1],before.length===2?before[direction>0?0:1]:null);
  }
  checks++;
}
// The moving crease conserves the sheet area, reflects the dragged corner,
// and ends with a complete, correctly aligned reverse face.
const polygonArea=points=>Math.abs(points.reduce((sum,a,i)=>{const b=points[(i+1)%points.length];return sum+a.x*b.y-b.x*a.y;},0))/2;
for(const width of [140,330,480])for(const lift of [-.1,0,.25]){
  const height=width*842/595,total=width*height;let previousArea=total;
  for(const progress of [0,.001,.1,.25,.5,.75,.99,1]){
    const fold=Q.magazinePageFold(progress,width,height,lift),r=fold.matrix;
    const reflect=a=>({x:r.a*a.x+r.c*a.y+r.e,y:r.b*a.x+r.d*a.y+r.f});
    assert.ok([...fold.front,...fold.back].every(point=>Number.isFinite(point.x)&&Number.isFinite(point.y)));
    assert.ok(Math.abs(polygonArea(fold.front)+polygonArea(fold.back)-total)<.001);
    assert.ok(polygonArea(fold.front)<=previousArea+.001);previousArea=polygonArea(fold.front);
    const corner=reflect({x:width,y:height});
    assert.ok(Math.hypot(corner.x-fold.corner.x,corner.y-fold.corner.y)<.001);
    const origin=reflect(reflect({x:0,y:0}));assert.ok(Math.hypot(origin.x,origin.y)<.001);
    if(progress===0){assert.equal(fold.back.length,0);assert.ok(Math.abs(polygonArea(fold.front)-total)<.001);}
    if(progress===1){
      assert.ok(polygonArea(fold.front)<.001);
      assert.ok(Math.abs(Math.min(...fold.back.map(point=>point.x))+width)<.001);
      assert.ok(Math.abs(Math.max(...fold.back.map(point=>point.x)))<.001);
    }
    checks++;
  }
}
const kony=D.interviews.find(a=>a.id==='kony-vera');
assert.equal(kony.name,'Kony Vera');assert.equal(kony.role,'Entrevista');assert.equal(kony.pending,true);assert.equal(kony.pages.length,0);checks++;
assert.ok(Q.magazinePage().includes('<strong>Kony Vera</strong><span>Entrevista</span>'));
assert.ok(!Q.interviewsPage().includes('data-interview="kony-vera"'));checks++;
assert.equal(D.credits.people.length,19);checks++;
const creditsHTML=Q.magazinePage();
assert.ok(!creditsHTML.includes('Scarlette'));checks++;
for(const person of D.credits.people){
  assert.ok(creditsHTML.includes(Q.escape(person.name)));
  assert.ok(person.roles.length&&person.roles.every(role=>creditsHTML.includes(Q.escape(role))));
  assert.ok(person.sourcePages.every(page=>D.pages[page]));checks++;
}
const responsive=await readFile(path.join(dist,'compact.css'),'utf8');
assert.ok(!/\bzoom\s*:|font-size\s*:\s*[0-9]+(?:px|%)/.test(responsive));checks++;
// The editorial pilot must retain every original answer, with paid content
// absent from visitor/registered markup and a stable route for every card.
const M=Q.interviewEditorial.lamestiza;
assert.equal(M.questions.length,12);assert.equal(new Set(M.questions.map(q=>q.id)).size,12);checks++;
for(const quote of M.quotes){
  assert.ok(M.questions.find(q=>q.id===quote.question).answer.join(' ').includes(quote.text));checks++;
}
for(const asset of [...Object.values(M.photos),Q.interviewEditorial['kony-vera'].image]){
  await access(path.join(dist,asset));assetPaths.add(asset);checks++;
}
for(const mode of ['visitor','registered','monthly','annual','premium','collector']){
  Q.setMode(mode);
  const page=Q.interviewPage('/revista/entrevistas/la-mestiza');
  assert.ok(page.includes('mestiza-editorial'));
  assert.ok(!page.includes('assets/revista/pagina-'),'La Mestiza must use editable text, not magazine page images');
  assert.ok(page.includes('href="'+Q.url('/revista/entrevistas')+'"'));
  assert.equal((page.match(/data-question=/g)||[]).length,Q.plan().subscribed?12:0);checks++;
  for(const question of M.questions){
    assert.equal(page.includes(Q.escape(question.question)),Q.plan().subscribed);
    for(const answer of question.answer)assert.equal(page.includes(Q.escape(answer)),Q.plan().subscribed);
    checks++;
  }
  const listing=Q.interviewsPage();
  for(const item of D.interviews){
    const route=Q.interviewPath(item.id);
    assert.ok(listing.includes('href="'+Q.url(route)+'"'));
    const article=Q.interviewPage(route);assert.ok(article&&article.includes(Q.escape(item.name)));
    if(!Q.plan().subscribed&&item.id!=='kony-vera')assert.ok(!article.includes('data-interview-page='));
    checks++;
  }
  const creator=Q.interviewPage('/revista/entrevistas/kony-vera');
  assert.ok(creator.includes('Creadora de Qimera')&&creator.includes('kony-vera.png'));
  assert.ok(!creator.includes('data-question=')&&creator.includes('próximamente'));checks++;
}
assert.equal(Q.interviewPage('/revista/entrevistas/no-existe'),null);checks++;
// The remaining originals are editable articles too; MiauMiau has a first-person
// profile in the source and must never acquire invented questions or an author.
for(const [id,count] of [['babyangel',7],['malvidal',10],['miaumiau',0],['yuichan',11]]){
  const editorial=Q.interviewEditorial[id];assert.equal(editorial.questions.length,count);checks++;
  assert.equal(new Set(editorial.questions.map(q=>q.id)).size,count);checks++;
  for(const quote of editorial.quotes){
    const original=quote.question==='introduction'?editorial.introduction.join(' '):editorial.questions.find(q=>q.id===quote.question).answer.join(' ');
    assert.ok(original.includes(quote.text));checks++;
  }
  for(const photo of editorial.photos){await access(path.join(dist,photo.src));assetPaths.add(photo.src);checks++;}
  for(const mode of ['visitor','registered','monthly','annual','premium','collector']){
    Q.setMode(mode);const page=Q.interviewPage(Q.interviewPath(id));
    assert.ok(page.includes('digital-'+id));assert.ok(!page.includes('assets/revista/pagina-')&&!page.includes('data-interview-page='));
    assert.equal((page.match(/data-question=/g)||[]).length,Q.plan().subscribed?count:0);checks++;
    for(const question of editorial.questions){
      assert.equal(page.includes(Q.escape(question.question)),Q.plan().subscribed);
      for(const answer of question.answer){assert.equal(page.includes(Q.escape(answer)),Q.plan().subscribed);assert.ok(!answer.includes('\\'));}
      checks++;
    }
    for(const paragraph of editorial.introduction){assert.equal(page.includes(Q.escape(paragraph)),Q.plan().subscribed);checks++;}
    for(const photo of editorial.photos)assert.equal(page.includes('src="'+photo.src+'"'),Q.plan().subscribed);
  }
}
assert.equal(Q.interviewEditorial.miaumiau.person,null);assert.equal(Q.interviewEditorial['kony-vera'].pending,true);checks++;
// Names and prices follow the original catalogue; sizes and availability remain pending.
assert.equal(Q.content.products.length,13);checks++;
assert.equal(new Set(Q.content.products.map(p=>p.id)).size,13);checks++;
const collectionDefaults={category:'todos',query:'',order:'collection',savedOnly:false};
assert.equal(Q.collectionFilterProducts(collectionDefaults).length,13);checks++;
for(const [category,count] of [['poleras',1],['camisas',1],['chaquetas',2],['faldas',3],['shorts',1],['vestidos',3],['accesorios',2]]){
  assert.equal(Q.collectionFilterProducts({...collectionDefaults,category}).length,count);checks++;
}
assert.deepEqual([...Q.collectionFilterProducts({...collectionDefaults,query:'TARTAN'}).map(p=>p.id)],['short-tartan','lazo-tartan']);checks++;
assert.deepEqual([...Q.collectionFilterProducts({...collectionDefaults,query:'  espirales  '}).map(p=>p.id)],['vestido-espirales']);checks++;
assert.equal(Q.collectionFilterProducts({...collectionDefaults,query:'no existe esta prenda'}).length,0);checks++;
assert.deepEqual([...Q.collectionFilterProducts({...collectionDefaults,maxPrice:13000}).map(p=>p.id)],['lazo-tartan','tote-qimera']);checks++;
assert.equal(Q.collectionFilterProducts({...collectionDefaults,maxPrice:0}).length,0);checks++;
assert.equal(Q.collectionFilterProducts({...collectionDefaults,maxPrice:Q.collectionPriceLimit()}).length,13);checks++;
const priceUp=Q.collectionFilterProducts({...collectionDefaults,order:'price-asc'}).map(p=>Q.productPrice(p));
assert.ok(priceUp.every((price,i)=>!i||price>=priceUp[i-1]));checks++;
const priceDown=Q.collectionFilterProducts({...collectionDefaults,order:'price-desc'}).map(p=>Q.productPrice(p));
assert.deepEqual([...priceDown],[...priceUp].reverse());checks++;
assert.equal(Q.collectionLooks.length,3);checks++;
for(const look of Q.collectionLooks){await access(path.join(dist,look.src));assetPaths.add(look.src);checks++;}
const byName=Q.collectionFilterProducts({...collectionDefaults,order:'name-asc'}).map(p=>p.name);
assert.deepEqual([...Q.collectionFilterProducts({...collectionDefaults,order:'name-desc'}).map(p=>p.name)],[...byName].reverse());checks++;
assert.deepEqual([...Q.collectionFilterProducts(collectionDefaults).map(p=>p.id)],[...Q.content.products.map(p=>p.id)]);checks++;
Q.setMode('registered');Q.state.saved=['polera-grafica'];
assert.deepEqual([...Q.collectionFilterProducts({...collectionDefaults,savedOnly:true}).map(p=>p.id)],['polera-grafica']);checks++;
assert.equal(Q.collectionFilterProducts({...collectionDefaults,savedOnly:true,category:'vestidos'}).length,0);checks++;
Q.setMode('visitor');assert.equal(Q.collectionFilterProducts({...collectionDefaults,savedOnly:true}).length,0);checks++;
Q.state.saved=[];
for(const p of Q.content.products){
  assert.ok(Number.isInteger(p.price)&&p.price>0);assert.equal(p.stock,undefined);assert.equal(p.sizes,undefined);assert.equal(p.exclusive,undefined);checks++;
  assert.equal(p.previewPrice,undefined);assert.equal(Q.productPrice(p),p.price);assert.equal(Q.referencePrice(p),false);checks++;
  assert.ok(Q.collectionCategories.some(c=>c[0]===p.category));
  for(const view of Q.collectionViews(p)){await access(path.join(dist,view.image));assetPaths.add(view.image);checks++;}
}
for(const id of ['chaqueta-rosa','chaqueta-negra']){
  const views=Q.collectionViews(Q.content.products.find(p=>p.id===id));
  assert.equal(views.length,2);assert.equal(views[0].label,'Frente');assert.equal(views[1].label,'Espalda');checks++;
}
for(const mode of ['visitor','registered','monthly','annual','premium','collector']){
  Q.setMode(mode);Q.collectionFilters={...collectionDefaults};
  const catalogue=Q.collectionPage(),exclusive=Q.collectionExclusivePage();
  assert.equal((catalogue.match(/data-collection-product=/g)||[]).length,13);checks++;
  assert.equal((catalogue.match(/data-cart-add=/g)||[]).length,13);assert.ok(catalogue.includes('Precios de Qimera#00 en CLP'));checks++;
  assert.equal((catalogue.match(/class="collection-feature-card/g)||[]).length,4);assert.ok(catalogue.includes('id="collection-look-dialog"')&&catalogue.includes('data-collection-toggle-filters'));checks++;
  assert.ok(catalogue.indexOf('class="collection-exclusive-band"')<catalogue.indexOf('class="collection-hero"'));checks++;
  assert.ok(!catalogue.includes('En construcción')&&!catalogue.includes('Comprar colección'));checks++;
  assert.equal(exclusive.includes('Tu acceso está activo.'),Q.plan().subscribed);
  assert.equal(exclusive.includes('Acceso con suscripción activa'),!Q.plan().subscribed);
  assert.equal(exclusive.includes('href="'+Q.url('/suscripcion')+'"'),!Q.plan().subscribed);checks++;
  for(const p of Q.content.products){
    const page=Q.collectionProductPage('/coleccion/producto/'+p.id);
    assert.ok(page.includes('data-collection-detail="'+p.id+'"')&&page.includes('data-collection-zoom'));
    assert.ok(page.includes(Q.escape(p.description))&&page.includes('Tallas y disponibilidad por confirmar.'));
    assert.ok(page.includes(Q.money(p.price))&&page.includes('Precio en Qimera#00'));
    for(const view of Q.collectionViews(p))assert.ok(page.includes('src="'+view.image+'"'));
    assert.ok(page.includes('data-cart-add="'+p.id+'"')&&!page.includes('Comprar ahora'));checks++;
  }
  for(const page of [catalogue,exclusive,...Q.content.products.map(p=>Q.collectionProductPage('/coleccion/producto/'+p.id))]){
    const ids=[...page.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length);
    for(const m of page.matchAll(/\bhref="(#\/[^" ]*|\/[^" ]*)"/g))assert.ok(paths.has(m[1].replace(/^#/,'')),m[1]);
    for(const m of page.matchAll(/\bsrc="(assets\/[^" ]+)"/g))assetPaths.add(m[1]);
    checks++;
  }
}
assert.equal(Q.collectionProductPage('/coleccion/producto/no-existe'),null);checks++;
Q.collectionFilters={...collectionDefaults,query:'<img onerror=alert(1)>'};
assert.ok(!Q.collectionPage().includes('value="<img'));checks++;
Q.collectionFilters={...collectionDefaults};
assert.ok(!Q.home().includes('magazine-eye'));checks++;
assert.ok(Q.home().includes('clipPath id="qimera-hero-cutout"'));checks++;
checks+=checkCommunity({contextFor,paths,assetPaths});
checks+=await checkCommunityArticles({contextFor,root});
checks+=checkCommunityReader({contextFor,source});
for(const asset of assetPaths)await access(path.join(dist,asset));
// Cart totals, repeat additions, validation and persistence must work for visitors.
const cartContext=contextFor(),C=cartContext.Q;
assert.equal(C.cartCount(),0);assert.equal(C.cartTotal(),0);checks++;
assert.ok(C.cartPage().includes('Tu próxima mezcla empieza aquí.'));checks++;
for(const [id,quantity] of [['no-existe',1],['polera-grafica',0],['polera-grafica',-1],['polera-grafica',1.5],['polera-grafica',100],['polera-grafica',NaN]]){assert.equal(C.addToCart(id,quantity),false);assert.equal(C.cartCount(),0);checks++;}
assert.equal(C.addToCart('polera-grafica'),true);assert.equal(C.cartCount(),1);assert.equal(C.cartTotal(),28990);checks++;
assert.equal(C.addToCart('polera-grafica',2),true);assert.equal(C.state.cart.length,1);assert.equal(C.cartCount(),3);assert.equal(C.cartTotal(),86970);checks++;
C.addToCart('lazo-tartan');C.setCartQuantity('polera-grafica',2);
assert.equal(C.cartCount(),3);assert.equal(C.cartTotal(),66970);checks++;
assert.ok(cartContext.events.some(event=>event.type==='qimera:cart'));checks++;
const restored=contextFor('file:','',cartContext.getStored()).Q;
assert.equal(restored.cartCount(),3);assert.equal(restored.cartTotal(),66970);checks++;
for(const quantity of [0,-2,1.2,100,NaN,Infinity,'2']){assert.equal(C.setCartQuantity('polera-grafica',quantity),false);assert.equal(C.cartTotal(),66970);checks++;}
const cartHTML=C.cartPage();
assert.equal((cartHTML.match(/data-cart-row=/g)||[]).length,2);assert.ok(cartHTML.includes('data-cart-review')&&cartHTML.includes('Precios de Qimera#00'));assert.ok(cartHTML.includes('No se ha realizado ningún pedido ni cobro.'));checks++;
assert.ok(!/<input[^>]+(?:card|credit|payment)/.test(cartHTML));checks++;
C.setCartQuantity('polera-grafica',99);const capped=C.cartTotal();assert.equal(C.addToCart('polera-grafica'),false);assert.equal(C.cartTotal(),capped);checks++;
assert.equal(C.removeFromCart('polera-grafica'),true);assert.equal(C.cartCount(),1);assert.equal(C.cartTotal(),8990);checks++;
assert.equal(C.removeFromCart('polera-grafica'),false);C.removeFromCart('lazo-tartan');assert.equal(C.cartCount(),0);assert.equal(C.cartTotal(),0);checks++;
const malformedCart=contextFor('file:','',JSON.stringify({cart:[null,{id:'no-existe',quantity:3},{id:'polera-grafica',quantity:2},{id:'polera-grafica',quantity:3},{id:'lazo-tartan',quantity:0},{id:'tote-qimera',quantity:'2'},{id:'camisa-grafica',quantity:100}]})).Q;
assert.equal(malformedCart.state.cart.length,1);assert.equal(malformedCart.cartCount(),5);assert.equal(malformedCart.cartTotal(),144950);checks++;
for(const mode of ['visitor','registered','monthly','annual','premium','collector']){
  const K=contextFor().Q;K.setMode(mode);assert.equal(K.addToCart('tote-qimera'),true);assert.equal(K.cartTotal(),12990);checks++;
  const page=K.cartPage();const ids=[...page.matchAll(/(?:^|\s)id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);checks++;
  for(const m of page.matchAll(/\bhref="(#\/[^" ]*|\/[^" ]*)"/g))assert.ok(paths.has(m[1].replace(/^#/,'')));checks++;
}
assert.ok(!Q.magazinePage().includes('class="ink-eye'));assert.ok(Q.magazinePage().includes('mag-intro-ornament'));checks++;
// Colaboradores follows the supplied list, with public identity and gated archive.
const CD=Q.collaboratorsData;
assert.equal(CD.people.length,22);assert.equal(new Set(CD.people.map(p=>p.id)).size,22);checks++;
assert.equal(Q.collaboratorRoutes.length,22);assert.equal(new Set(Q.collaboratorRoutes).size,22);checks++;
assert.equal(CD.people.filter(p=>p.kind==='marca').length,5);checks++;
assert.ok(!CD.people.some(p=>p.name==='Scarlette'||p.id==='emilia'||p.id==='kt'));checks++;
for(const [id,count] of [['todos',22],['moda',5],['produccion',2],['fotografia',2],['diseno',2],['modelo',8],['maquillaje',2],['backstage',2]]){
  assert.equal(Q.collaboratorFilter({category:id,order:'edition'}).length,count);checks++;
}
const ascending=Q.collaboratorFilter({category:'todos',order:'name-asc'}).map(p=>p.name);
assert.deepEqual([...Q.collaboratorFilter({category:'todos',order:'name-desc'}).map(p=>p.name)],[...ascending].reverse());checks++;
const directoryIds=[];
for(let page=1;page<=4;page++){
  Q.collaboratorState={category:'todos',order:'edition',page};const html=Q.collaboratorsPage();
  directoryIds.push(...[...html.matchAll(/data-collaborator="([^"]+)"/g)].map(m=>m[1]));
  assert.equal((html.match(/data-collaborator=/g)||[]).length,page===4?4:6);checks++;
  assert.ok(!html.toLowerCase().includes('colaborador destacado')&&!html.toLowerCase().includes('buscar por'));checks++;
}
assert.deepEqual(directoryIds,[...CD.people.map(p=>p.id)]);checks++;
Q.collaboratorState={category:'todos',order:'edition',page:1};
for(const person of CD.people){
  assert.ok(person.roles.length&&person.categories.every(id=>CD.categories.some(c=>c.id===id)));
  assert.match(person.handle,/^[a-zA-Z0-9._]+$/);
  assert.ok(person.avatar&&person.avatar.x>=0&&person.avatar.y>=0&&person.avatar.x+person.avatar.size<=person.avatar.width&&person.avatar.y+person.avatar.size<=person.avatar.height);
  await access(path.join(dist,person.avatar.src));assetPaths.add(person.avatar.src);checks++;
  assert.equal(Q.collaboratorTitle(Q.collaboratorPath(person.id)),person.name);checks++;
  for(const photo of person.gallery){await access(path.join(dist,photo.src));assetPaths.add(photo.src);checks++;}
}
assert.equal(Q.collaboratorPath('no-existe'),null);assert.equal(Q.collaboratorProfilePage('/colaboradores/no-existe'),null);checks++;
for(const mode of ['visitor','registered','monthly','annual','premium','collector']){
  Q.setMode(mode);
  for(const person of CD.people){
    const html=Q.collaboratorProfilePage(Q.collaboratorPath(person.id));
    assert.ok(html.includes(Q.escape(person.name))&&html.includes('https://www.instagram.com/'+encodeURIComponent(person.handle)+'/'));checks++;
    assert.equal((html.match(/data-collab-photo=/g)||[]).length,Q.plan().subscribed?person.gallery.length:0);checks++;
    if(!Q.plan().subscribed)for(const photo of person.gallery)assert.ok(!html.includes('src="'+photo.src+'"'));
    if(person.interviewPending){assert.ok(html.includes('está en preparación.'));assert.ok(!html.includes('data-question='));checks++;}
    for(const m of html.matchAll(/\bhref="(#\/[^" ]*|\/[^" ]*)"/g))assert.ok(paths.has(m[1].replace(/^#/,'')),m[1]);
    const ids=[...html.matchAll(/(?:^|\s)id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);checks++;
  }
  const application=Q.collaboratorApplicationPage();assert.ok(application.includes('id="collab-application-form"')&&application.includes('No envía tus datos'));checks++;
}
const proposalContext=contextFor(),proposalResult={hidden:true,innerHTML:'',scrollIntoView:()=>{},focus:()=>{}};
proposalContext.context.document.getElementById=()=>proposalResult;
proposalContext.context.FormData=class{constructor(form){this.fields=form.fields;}get(key){return this.fields[key];}};
let prevented=false;
const proposalFields={name:'Proyecto <img src=x onerror=alert(1)>',email:'proyecto@example.com',discipline:'Modelo',portfolio:'',message:'Una idea para compartir y colaborar con Qimera. </textarea><script>alert(1)</script>'};
assert.equal(proposalContext.Q.collaboratorSubmit({target:{id:'collab-application-form',reportValidity:()=>true,fields:proposalFields},preventDefault:()=>{prevented=true;}}),true);
assert.equal(prevented,true);assert.equal(proposalResult.hidden,false);assert.ok(!proposalResult.innerHTML.includes('<script>alert')&&!proposalResult.innerHTML.includes('<img src=x'));assert.ok(proposalResult.innerHTML.includes('&lt;script&gt;'));checks++;
const draft=Q.collaboratorProposalText({name:'Nombre',email:'correo@example.com',discipline:'Modelo',portfolio:'',message:'Mi idea.'});assert.ok(draft.includes('\n\nNombre')&&draft.includes('No enviado.'));checks++;
Q.collaboratorState={category:'todos',order:'edition',page:1};
// The catalogue names and prices come from the printed catalogue, folios 43–46.
const officialCatalogue={
 'polera-grafica':['Polera Fuck The Clean Look',28990], 'falda-cuadros':['Falda Heart',35990],
 'short-tartan':['Short Redcore',40990], 'vestido-patchwork':['Vestido Qimera',38990],
 'chaqueta-rosa':['Poleron Q · Rosa',30990], 'chaqueta-negra':['Poleron Q · Negro',30990],
 'lazo-tartan':['Cinta Redcore',8990], 'camisa-grafica':['Camisa Freak Star',30990],
 'tote-qimera':['Totebag Qimera',12990], 'vestido-espirales':['Vestido Kaos',27990],
 'falda-collage':['Falda Girl Weird',25990], 'vestido-floral':['Vestido Lolipop',33990],
 'falda-plisada':['Falda Fairy',17990]
};
for(const [id,[name,price]] of Object.entries(officialCatalogue)){const product=Q.content.products.find(p=>p.id===id);assert.equal(product.name,name);assert.equal(product.price,price);checks++;}
// Public collaborator excerpts must match a source quote; full photos remain gated.
for(const person of CD.people.filter(person=>person.excerpt)){
 const editorial=Q.interviewEditorial[person.interviewId],quote=person.excerpt;
 assert.ok(editorial.quotes.some(source=>source.text===quote.text&&source.question===quote.question));
 Q.setMode('visitor');const html=Q.collaboratorProfilePage(Q.collaboratorPath(person.id));assert.ok(html.includes(Q.escape(quote.text))&&html.includes(Q.escape(quote.author)));checks++;
}
assert.equal(CD.editions.length,1);assert.equal(CD.editions[0].id,'qimera-00');checks++;
assert.equal(Q.collaboratorFilter({category:'todos',order:'edition',edition:'no-existe'}).length,0);checks++;
assert.equal(Q.collaboratorFilter({category:'moda',order:'edition',edition:'qimera-00'}).length,5);checks++;
// Profile editing validates input, escapes rendered values, persists independently of subscription and preserves the cart.
const accountContext=contextFor(),A=accountContext.Q;
assert.equal(A.updateProfile({name:'Nombre',username:'nombre'}).ok,false);checks++;
A.setMode('registered');A.addToCart('tote-qimera');A.toggleSaved('polera-grafica');
for(const values of [{name:'',username:'usuario'},{name:'x'.repeat(61),username:'usuario'},{name:'Nombre',username:'<script>'},{name:'Nombre',username:'ab'},{name:'Nombre',username:'usuario',bio:'x'.repeat(241)},{name:'Nombre',username:'usuario',avatar:'javascript:alert(1)'},{name:'Nombre',username:'usuario',avatar:'data:image/svg+xml;base64,PHN2Zz4='}]){assert.equal(A.updateProfile(values).ok,false);checks++;}
assert.equal(A.updateProfile({name:'<img src=x onerror=alert(1)>',username:'qimera.user',bio:'<script>alert(1)</script>',avatar:''}).ok,true);checks++;
let profileHTML=A.accountPage('/mi-cuenta');assert.ok(profileHTML.includes('&lt;img src=x')&&profileHTML.includes('&lt;script&gt;'));assert.ok(!profileHTML.includes('<img src=x')&&!profileHTML.includes('<script>alert'));checks++;
const accountRestored=contextFor('file:','',accountContext.getStored()).Q;assert.equal(accountRestored.state.profile.username,'qimera.user');assert.equal(accountRestored.cartTotal(),12990);assert.ok(accountRestored.state.saved.includes('polera-grafica'));checks++;
accountRestored.setMode('collector');assert.equal(accountRestored.state.profile.username,'qimera.user');accountRestored.simulateRenewal();assert.equal(accountRestored.state.mode,'monthly');assert.equal(accountRestored.state.profile.username,'qimera.user');checks++;
const unsafeStored=contextFor('file:','',JSON.stringify({mode:'registered',profile:{name:123,username:'\" onmouseover=alert(1)',bio:[],avatar:'javascript:alert(1)'}})).Q;
assert.equal(unsafeStored.state.profile.name,'');assert.equal(unsafeStored.state.profile.username,'tu-perfil');assert.equal(unsafeStored.state.profile.bio,'');assert.equal(unsafeStored.state.profile.avatar,'');checks++;
const writeFailure=contextFor().Q;writeFailure.setMode('registered');const beforeProfile=writeFailure.state.profile;writeFailure.persist=()=>false;assert.equal(writeFailure.updateProfile({name:'Nombre',username:'nombre'}).ok,false);assert.equal(writeFailure.state.profile,beforeProfile);checks++;
for(const mode of ['visitor','registered','monthly','annual','premium','collector']){
 A.setMode(mode);
 for(const route of A.accountRoutes){
  assert.ok(paths.has(route));const html=A.accountPage(route);assert.ok(html&&!html.includes('En construcción'));checks++;
  const ids=[...html.matchAll(/(?:^|\s)id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);checks++;
  for(const m of html.matchAll(/\bhref="(#\/[^" ]*|\/[^" ]*)"/g))assert.ok(paths.has(m[1].replace(/^#/,'')),m[1]);
  for(const m of html.matchAll(/(?:src|href)="(assets\/[^" ]+)"/g))assetPaths.add(m[1]);
  if(mode==='visitor')assert.ok(!html.includes('account-edit-form')&&!html.includes('data-account-signout'));
 }
 const overview=A.accountPage('/mi-cuenta');assert.equal(overview.includes('Suscriptor activo'),A.plan().subscribed);checks++;
 const subscriptionHTML=A.plan().member?A.accountPage('/mi-cuenta/suscripcion'):A.subscriptionPage();
 assert.ok(subscriptionHTML.includes('La suscripción es opcional.')&&subscriptionHTML.includes('Muro Qimera es gratuito.'));assert.ok(subscriptionHTML.includes('$15.000 CLP/mes'));assert.ok(!subscriptionHTML.includes('Edición Sola'));checks++;
}
assert.equal(A.accountPage('/mi-cuenta/no-existe'),null);checks++;
const productionAccount=contextFor('https:','qimera.example','{"mode":"collector"}').Q;
assert.ok(!productionAccount.subscriptionPage().includes('data-account-plan'));assert.equal(productionAccount.updateProfile({name:'Nombre',username:'nombre'}).ok,false);checks++;
// Choosing and cancelling a subscription require confirmation; managing only reveals choices.
const subscriptionContext=contextFor(),S=subscriptionContext.Q;
S.setMode('registered');S.updateProfile({name:'Mi nombre',username:'mi.perfil',bio:'Mi presentación'});S.addToCart('tote-qimera');S.toggleSaved('polera-grafica');
let subscriptionDialogOpen=false,subscriptionScrolled=false,subscriptionFocused=false;
const subscriptionNodes={
 'account-subscription-dialog':{showModal:()=>{subscriptionDialogOpen=true;},close:()=>{subscriptionDialogOpen=false;}},
 'account-subscription-dialog-body':{innerHTML:''},
 'account-plans':{hidden:true,scrollIntoView:()=>{subscriptionScrolled=true;}},
 'subscription-selection-title':{focus:()=>{subscriptionFocused=true;}}
};
subscriptionContext.context.document.getElementById=id=>subscriptionNodes[id]||null;
subscriptionContext.context.window.matchMedia=()=>({matches:true});
const subscriptionClick=(selector,node={})=>S.accountClick({target:{id:'',closest:query=>query===selector?node:null}});
for(const mode of ['monthly','annual','premium','collector']){
 S.setMode('registered');
 const choices=S.accountPage('/mi-cuenta/suscripcion');
 assert.ok(!/<section id="account-plans"[^>]*\shidden/.test(choices));assert.ok(!choices.includes('data-account-cancel'));checks++;
 assert.equal(subscriptionClick('[data-account-plan]',{dataset:{accountPlan:mode}}),true);
 assert.equal(S.state.mode,'registered');assert.equal(subscriptionDialogOpen,true);checks++;
 const terms=subscriptionNodes['account-subscription-dialog-body'].innerHTML;
 assert.ok(terms.includes('No contrata un plan ni genera un cobro.'));
 if(mode==='premium'||mode==='collector')assert.ok(terms.includes('$15.000 CLP/mes')&&terms.includes('un mes'));
 if(mode==='annual')assert.ok(terms.includes('Precio anual por confirmar.'));checks++;
 subscriptionClick('[data-account-confirm-plan]',{dataset:{accountConfirmPlan:mode}});
 assert.equal(S.state.mode,mode);assert.equal(subscriptionDialogOpen,false);checks++;
 const active=S.accountPage('/mi-cuenta/suscripcion');
 assert.ok(/<section id="account-plans"[^>]*\shidden/.test(active));assert.ok(active.includes('data-account-cancel'));checks++;
 const attrs={};subscriptionNodes['account-plans'].hidden=true;subscriptionScrolled=false;subscriptionFocused=false;
 subscriptionClick('[data-account-change-plan]',{setAttribute:(name,value)=>{attrs[name]=value;}});
 assert.equal(attrs['aria-expanded'],'true');assert.equal(subscriptionNodes['account-plans'].hidden,false);assert.ok(subscriptionScrolled&&subscriptionFocused);assert.equal(S.state.mode,mode);checks++;
 subscriptionClick('[data-account-cancel]');assert.equal(S.state.mode,mode);assert.equal(subscriptionDialogOpen,true);checks++;
 subscriptionNodes['account-subscription-dialog'].close();assert.equal(S.state.mode,mode);checks++;
 subscriptionClick('[data-account-cancel]');subscriptionClick('[data-account-confirm-cancel]');
 assert.equal(S.state.mode,'registered');assert.equal(subscriptionDialogOpen,false);checks++;
 assert.equal(S.state.profile.username,'mi.perfil');assert.equal(S.cartTotal(),12990);assert.ok(S.state.saved.includes('polera-grafica'));checks++;
}
const subscriptionRestored=contextFor('file:','',subscriptionContext.getStored()).Q;
assert.equal(subscriptionRestored.state.mode,'registered');assert.equal(subscriptionRestored.state.profile.username,'mi.perfil');assert.equal(subscriptionRestored.cartTotal(),12990);checks++;
// The mockup renderer is confined to the subscription view; other account pages keep their HTML.
for(const mode of ['visitor','registered','monthly','annual','premium','collector']){
 S.setMode(mode);const renderer=S.profileSubscriptionPage;
 const otherRoutes=S.accountRoutes.filter(route=>route!=='/mi-cuenta/suscripcion');
 const before=otherRoutes.map(route=>S.accountPage(route));const guestSubscription=S.subscriptionPage();
 delete S.profileSubscriptionPage;
 assert.deepEqual(otherRoutes.map(route=>S.accountPage(route)),before);checks++;
 if(mode==='visitor'){assert.equal(S.subscriptionPage(),guestSubscription);checks++;}
 S.profileSubscriptionPage=renderer;
}
// Profile form uses the same state model and keeps user input as text.
const formContext=contextFor();formContext.Q.setMode('registered');let accountPrevented=false,navigated='';
formContext.context.FormData=class{constructor(form){this.form=form;}get(key){return this.form.fields[key];}};
formContext.Q.navigate=path=>{navigated=path;};
assert.equal(formContext.Q.accountSubmit({target:{id:'account-edit-form',reportValidity:()=>true,fields:{name:'Mi nombre',username:'mi.perfil',bio:'Mi presentación'}},preventDefault:()=>{accountPrevented=true;}}),true);
assert.ok(accountPrevented);assert.equal(navigated,'/mi-cuenta');assert.equal(formContext.Q.state.profile.name,'Mi nombre');checks++;
for(const asset of assetPaths)await access(path.join(dist,asset));
// New modules may only replace Entrevistas, preserving the other page outputs.
// A rejected photo must never discard the last valid preview or restore a removed avatar.
const photoContext=contextFor(),F=photoContext.Q,photoNodes={
 'account-edit-error':{textContent:'',hidden:true},'account-avatar-preview':{innerHTML:''},'account-photo':{value:''}
};
F.setMode('registered');F.navigate=()=>{};
photoContext.context.document.getElementById=id=>photoNodes[id]||null;
photoContext.context.FileReader=class{readAsDataURL(file){this.result=file.data;this.onload();}};
photoContext.context.Image=class{set src(value){this.onload();}};
photoContext.context.FormData=class{constructor(form){this.form=form;}get(key){return this.form.fields[key];}};
const newAvatar='data:image/png;base64,AAAA',oldAvatar='data:image/png;base64,BBBB';
F.state.profile.avatar=oldAvatar;F.accountPage('/mi-cuenta/editar');
const fileInput={id:'account-photo',files:[{type:'image/png',size:3,data:newAvatar}],isConnected:true,value:'photo.png'};
F.accountChange({target:fileInput});assert.ok(photoNodes['account-avatar-preview'].innerHTML.includes(newAvatar));checks++;
fileInput.files=[{type:'text/plain',size:2,data:'invalid'}];F.accountChange({target:fileInput});assert.equal(photoNodes['account-edit-error'].hidden,false);checks++;
const photoForm={id:'account-edit-form',reportValidity:()=>true,fields:{name:'Mi nombre',username:'mi.perfil',bio:''}};
F.accountSubmit({target:photoForm,preventDefault:()=>{}});assert.equal(F.state.profile.avatar,newAvatar);checks++;
F.accountPage('/mi-cuenta/editar');F.accountClick({target:{closest:selector=>selector==='[data-account-remove-photo]'?{}:null}});
fileInput.files=[{type:'image/png',size:1048577}];F.accountChange({target:fileInput});F.accountSubmit({target:photoForm,preventDefault:()=>{}});assert.equal(F.state.profile.avatar,'');checks++;
const oldContext=contextFor();
const original={window:{},location:{protocol:'file:',hostname:''},localStorage:{getItem:()=>null,setItem:()=>{}},document:{documentElement:{hasAttribute:()=>false},dispatchEvent:()=>{}},CustomEvent:class{constructor(type){this.type=type;}},Intl};
vm.createContext(original);
for(const file of ['content.js','state.js','components.js','home.js','expanded.js','revista-data.js','revista.js'])new vm.Script(source[file]).runInContext(original);
const oldQ=original.window.Qimera;oldQ.toast=()=>{};
for(const mode of ['visitor','monthly']){
  oldQ.setMode(mode);oldContext.Q.setMode(mode);
  for(const method of ['home','magazinePage','backstagePage']){assert.equal(oldContext.Q[method](),oldQ[method]());checks++;}
}
console.log(JSON.stringify({result:'passed',checks,syntax:filenames.length,homeRoutes:'resolved',assets:assetPaths.size,readerPages:72,backstagePhotos:28,objectsPhotos:17,pagination:'spread and single-page round trips passed',access:'all six modes and invalid pages checked',productionTestPanel:'disabled',renewal:'premium and collector -> monthly at 15000 CLP',browserQA:'See docs/revision-revista.md'},null,2));
