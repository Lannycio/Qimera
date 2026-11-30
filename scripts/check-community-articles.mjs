import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';

export async function checkCommunityArticles({contextFor,root}){
  let checks=0;
  const fixture=JSON.parse(await readFile(path.join(root,'content/community-articles.json'),'utf8'));
  const C=contextFor(),Q=C.Q,S=Q.communityStore;
  assert.equal(fixture.articles.length,3);assert.equal(Q.communityArticles.length,3);checks++;
  assert.equal(JSON.stringify(Q.communityArticles),JSON.stringify(fixture.articles));checks++;
  assert.equal(S.posts().filter(post=>post.official).length,3);assert.equal(S.posts().filter(post=>post.example).length,4);checks++;
  assert.equal(S.getPost('ejemplo-arte'),null);assert.equal(Q.communityData.authors.find(author=>author.id==='qimera').name,'Qimera');checks++;
  const wall=Q.communityPage('/comunidad');
  for(const article of fixture.articles){
    assert.ok(wall.includes(Q.escape(article.title)));assert.ok(wall.includes(Q.escape(article.description)));assert.ok(wall.includes('href="#'+article.path+'"'));checks++;
    assert.ok(wall.includes('data-community-comment-toggle="'+article.id+'"'));assert.ok(wall.includes('datetime="2026-11-29"'));checks++;
    assert.equal(article.blocks.filter(block=>block.type==='h2').length,4);assert.ok(article.blocks.every(block=>['h2','p'].includes(block.type)));checks++;
    for(const mode of ['visitor','registered','monthly','annual','premium','collector']){
      Q.setMode(mode);const html=Q.communityPage(article.path);
      assert.ok(html.includes('<h1 class="cm-official-title"'));assert.equal((html.match(/<h1\b/g)||[]).length,1);checks++;
      assert.ok(html.includes('cm-article-view'));assert.ok(!html.includes('class="cm-layout"'));assert.ok(!html.includes('class="cm-hero"'));assert.ok(html.includes('cm-official-post--full'));assert.ok(html.includes('Conversación (0)'));assert.ok(html.includes(Q.escape(article.question)));checks++;
      assert.equal(html.includes('data-community-comment-form="'+article.id+'"'),mode!=='visitor');checks++;
      for(const block of article.blocks){assert.ok(html.includes(`<${block.type}>${Q.escape(block.text)}</${block.type}>`));checks++;}
      assert.ok(!html.includes('H2/H3 principales del artículo:'));assert.ok(!html.includes('Palabra clave principal:'));checks++;
    }
    const metadata=Q.communityArticleMetadata(article,'https://qimera.example');
    assert.equal(metadata.title,article.metaTitle);assert.equal(metadata.description,article.metaDescription);assert.equal(metadata.canonical,'https://qimera.example'+article.path);checks++;
    assert.equal(metadata.schema['@type'],'BlogPosting');assert.equal(metadata.schema.author.name,'Qimera');assert.equal(metadata.schema.articleSection,article.category);checks++;
    assert.ok(metadata.schema.articleBody.endsWith(article.question));assert.ok(metadata.keywords.includes(article.keyword));checks++;
    assert.equal(S.updatePost(article.id,{text:'No autorizado',category:'looks'}).ok,false);assert.equal(S.deletePost(article.id).ok,false);checks++;
  }
  // Official posts use the same persistence and comment actions as all other Muro entries.
  const article=fixture.articles[0],single={innerHTML:'',querySelectorAll:()=>[],contains:()=>false};
  C.context.document.getElementById=id=>id==='cm-single-post'?single:null;
  C.context.document.querySelector=()=>null;C.context.document.querySelectorAll=()=>[];
  Q.currentPath=article.path;Q.communityPage(article.path);Q.setMode('registered');
  const comment=S.addComment(article.id,'Quiero conservar mi revista favorita.');assert.equal(comment.ok,true);checks++;
  Q.communityStateChanged();assert.ok(single.innerHTML.includes('cm-official-post--full'));assert.ok(single.innerHTML.includes(article.blocks.at(-1).text));assert.ok(single.innerHTML.includes('Quiero conservar mi revista favorita.'));checks++;
  assert.equal(S.toggle('saved',article.id).ok,true);assert.equal(S.toggle('liked',article.id).ok,true);checks++;
  const restored=contextFor('file:','',C.getStored(),C.getCommunityStored()).Q;
  assert.equal(restored.communityStore.comments(article.id)[0].text,'Quiero conservar mi revista favorita.');assert.ok(restored.communityStore.snapshot().saved.includes(article.id));checks++;
  assert.equal(S.updateComment(comment.id,'Mi comentario corregido.').ok,true);assert.equal(S.deleteComment(comment.id).ok,true);assert.equal(S.comments(article.id).length,0);checks++;
  Q.communityPage('/comunidad');Q.communityClick({target:{id:'',closest:selector=>selector==='[data-community-category]'?{dataset:{communityCategory:article.categoryId}}:null}});
  const filtered=Q.communityPage('/comunidad');assert.ok(filtered.includes(Q.escape(article.title)));assert.ok(!filtered.includes(Q.escape(fixture.articles[1].title)));checks++;
  // Client-side SEO is replaced on article navigation and removed on departure.
  let description='',inserted='',marked=[];
  C.context.location.origin='https://qimera.example';C.context.location.protocol='https:';
  C.context.document.head={querySelectorAll:()=>marked,querySelector:()=>({setAttribute:(key,value)=>{description=value;}}),insertAdjacentHTML:(position,html)=>{inserted=html;marked=[{remove:()=>{inserted='';marked=[];}}];}};
  for(const entry of fixture.articles){Q.updateCommunityArticleMetadata(entry.path);assert.equal(C.context.document.title,entry.metaTitle);assert.equal(description,entry.metaDescription);assert.ok(inserted.includes('https://qimera.example'+entry.path));assert.ok(!inserted.includes('static-build.invalid'));checks++;}
  Q.updateCommunityArticleMetadata('/coleccion');assert.equal(inserted,'');assert.ok(description.startsWith('Qimera. Moda, arte'));checks++;
  const production=contextFor('https:','qimera.example').Q;
  for(const entry of fixture.articles){assert.ok(production.communityPage(entry.path).includes(production.escape(entry.question)));assert.equal(production.communityStore.addComment(entry.id,'Hola').ok,false);checks++;}
  return checks;
}
