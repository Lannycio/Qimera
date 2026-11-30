import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export async function generateCommunityArticles(){
  const {articles}=JSON.parse(await readFile(path.join(root,'content/community-articles.json'),'utf8'));
  const source=`/* Texto íntegro del Word. Editar content/community-articles.json y regenerar. */
(() => {
  'use strict';
  const Q=window.Qimera,D=Q.communityData;
  const articles=${JSON.stringify(articles,null,2)};
  Q.communityArticles=articles;
  Q.communityArticleForPath=path=>articles.find(article=>article.path===path)||null;
  D.authors.push({id:'qimera',username:'qimera',name:'Qimera',initial:'Q',photo:'assets/qimera-simbolo.png',official:true,bio:'Revista, moda, identidad y cultura editorial. Las publicaciones oficiales de Qimera en el Muro.'});
  for(const article of articles)D.categories.push([article.categoryId,article.category]);
  D.posts.unshift(...articles.map(article=>({id:article.id,articleId:article.id,path:article.path,title:article.title,author:'qimera',category:article.categoryId,text:article.description,createdAt:article.published,example:false,official:true,image:article.image})));
  Q.communityRoutes.push('/comunidad/perfil/qimera',...articles.map(article=>article.path));
})();
`;
  await writeFile(path.join(root,'dist/community-articles-data.js'),source);
  return articles;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const articles=await generateCommunityArticles();console.log(`Artículos oficiales: ${articles.length}`);
}
