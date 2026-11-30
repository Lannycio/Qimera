import assert from 'node:assert/strict';
import vm from 'node:vm';

// Exercise the real application click handler and history, not just the article template.
export function checkCommunityReader({contextFor,source}){
  let checks=0;
  const boot=(kind,initial='/comunidad')=>{
    const file=kind==='file'||kind==='file-with-base'||kind==='standalone-file',standalone=kind==='standalone'||kind==='standalone-file',project=kind==='github-project';
    const C=contextFor(file?'file:':'https:',file?'':project?'lannycio.github.io':'localhost','{}','{}',standalone,project?'/qimera/':'/'),Q=C.Q,context=C.context;
    const location=new URL(file?'file:///Qimera/dist/index.html':project?'https://lannycio.github.io/qimera/':'https://localhost/'+(standalone?'Abrir_Qimera.html':''));
    if(Q.useHashRouter)location.hash='#'+initial;else location.pathname=Q.sitePath(initial);
    context.location=location;
    context.document.baseURI=kind==='file-with-base'||kind==='standalone-file'?new URL('/',location.href).href:location.href;
    let focus=0,scrolledComments='',metadata='';
    const events=new Map(),windowEvents=new Map(),nodes=new Map();
    const main={innerHTML:'',focus:()=>focus++},dialog={open:false,setAttribute:()=>{},addEventListener:()=>{}};
    nodes.set('main-content',main);nodes.set('window-dialog',dialog);
    context.document.getElementById=id=>nodes.get(id)||null;
    context.document.querySelector=()=>null;context.document.querySelectorAll=()=>[];
    context.document.addEventListener=(name,fn)=>events.set(name,fn);
    context.document.head={querySelector:()=>({setAttribute:()=>{}}),querySelectorAll:()=>metadata?[{remove:()=>{metadata='';}}]:[],insertAdjacentHTML:(position,html)=>{metadata=html;}};
    context.window.addEventListener=(name,fn)=>windowEvents.set(name,fn);
    context.window.matchMedia=()=>({matches:true});
    context.scrollY=0;context.window.scrollY=0;
    context.window.scrollTo=({top})=>{context.scrollY=top;context.window.scrollY=top;};
    context.requestAnimationFrame=fn=>fn();
    const stack=[{url:location.href,state:null}];let index=0;
    const historyURL=url=>{
      const resolved=new URL(url,context.document.baseURI);
      if(file&&resolved.pathname!==location.pathname)throw new DOMException('History cannot rewrite the path of a local file.','SecurityError');
      return resolved.href;
    };
    context.history={
      get state(){return stack[index].state;},
      replaceState:(state,title,url)=>{if(url)location.href=historyURL(url);stack[index]={url:location.href,state};},
      pushState:(state,title,url)=>{location.href=historyURL(url);stack.splice(++index);stack.push({url:location.href,state});},
      back:()=>{assert.ok(index>0);location.href=stack[--index].url;windowEvents.get('popstate')();}
    };
    // Host navigation/playlist/magazine painting is outside this Community regression.
    for(const name of ['renderHeader','renderFooter','renderPlaylist','renderTestMode','initMagazine','unmountMagazine','initMagazineDialogs'])Q[name]=()=>{};
    new vm.Script(source['app.js'],{filename:'app.js'}).runInContext(context);
    const click=(target,extra={})=>{let prevented=false;events.get('click')({target,button:0,metaKey:false,ctrlKey:false,shiftKey:false,altKey:false,preventDefault:()=>{prevented=true;},...extra});return prevented;};
    const link=href=>({id:'',getAttribute:()=>href,hasAttribute:key=>key==='data-route',closest:selector=>selector==='a[data-route]'?linkNode:selector==='a[href^="#"]'&&href.startsWith('#')?linkNode:null});
    let linkNode;
    const clickLink=(href,extra={})=>{linkNode=link(href);return click(linkNode,extra);};
    const back=()=>click({id:'',dataset:{back:'/comunidad'},closest(selector){return selector==='[data-back]'?this:null;}});
    const comments=article=>{
      const id='cm-comments-'+article.id;
      const details={id,open:false,matches:()=>true,querySelector:()=>null,scrollIntoView:()=>{scrolledComments=id;}};
      nodes.set(id,details);
      click({id:'',dataset:{communityReaderComments:article.id},closest(selector){return selector==='[data-community-reader-comments]'?this:null;}});
      return {open:details.open,target:scrolledComments};
    };
    return {Q,context,main,location,clickLink,back,comments,focus:()=>focus,depth:()=>index};
  };
  for(const kind of ['file','http','standalone','file-with-base','standalone-file','github-project']){
    const C=boot(kind),Q=C.Q;
    assert.equal(Q.currentPath,'/comunidad');assert.ok(C.main.innerHTML.includes('id="cm-feed"'));checks++;
    if(kind==='github-project'){assert.equal(Q.isDevelopment,false);assert.equal(Q.url('/comunidad'),'/qimera/comunidad');assert.equal(Q.sitePath('/assets/qimera-rosa.png'),'/qimera/assets/qimera-rosa.png');checks++;}
    for(const article of Q.communityArticles){
      const anchors=[...C.main.innerHTML.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>[\s\S]*?<\/a>/g)];
      const button=anchors.find(match=>match[0].includes('cm-official-read')&&match[1]===Q.url(article.path));
      assert.ok(button,kind+': visible Read article link');checks++;
      C.context.scrollY=720;C.context.window.scrollY=720;
      assert.equal(C.clickLink(button[1]),true);assert.equal(Q.currentPath,article.path);assert.equal(C.depth(),1);checks++;
      assert.ok(C.main.innerHTML.includes('cm-article-view'));assert.ok(C.main.innerHTML.includes('cm-official-post--full'));assert.ok(!C.main.innerHTML.includes('class="cm-layout"'));assert.ok(!C.main.innerHTML.includes('class="cm-hero"'));checks++;
      assert.ok(C.main.innerHTML.includes(Q.escape(article.question)));assert.ok(C.main.innerHTML.includes(Q.escape(article.blocks.at(-1).text)));assert.equal(C.context.scrollY,0);assert.ok(C.focus()>0);checks++;
      const conversation=C.comments(article);assert.equal(conversation.open,true);assert.equal(conversation.target,'cm-comments-'+article.id);checks++;
      C.back();assert.equal(Q.currentPath,'/comunidad');assert.equal(C.context.scrollY,720);assert.ok(C.main.innerHTML.includes('id="cm-feed"'));checks++;
      assert.equal(C.clickLink(Q.url(article.path),{ctrlKey:true}),false);assert.equal(Q.currentPath,'/comunidad');checks++;
      const direct=boot(kind,article.path);assert.equal(direct.Q.currentPath,article.path);assert.ok(direct.main.innerHTML.includes('cm-article-view'));assert.ok(direct.main.innerHTML.includes(direct.Q.escape(article.question)));checks++;
      direct.back();assert.equal(direct.Q.currentPath,'/comunidad');checks++;
    }
  }
  return checks;
}
