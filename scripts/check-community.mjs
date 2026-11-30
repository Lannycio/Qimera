import assert from 'node:assert/strict';

export function checkCommunity({contextFor,paths,assetPaths}){
  let checks=0;
  const C=contextFor(),Q=C.Q,S=Q.communityStore;
  const values={category:'looks',text:'Mi primera mezcla #looks',link:''};
  assert.equal(S.posts().length,7);assert.equal(S.addPost(values).ok,false);assert.equal(S.toggle('saved','ejemplo-look').ok,false);assert.equal(S.addComment('ejemplo-look','Hola').ok,false);checks++;
  for(const mode of ['registered','monthly','annual','premium','collector']){
    Q.setMode(mode);const created=S.addPost({...values,text:'Una idea de '+mode});assert.equal(created.ok,true);
    assert.equal(S.addComment(created.id,'Una conversación gratuita.').ok,true);assert.equal(S.toggle('liked',created.id).ok,true);assert.equal(S.toggle('saved',created.id).ok,true);checks++;
  }
  Q.setMode('registered');Q.updateProfile({name:'Mi nombre',username:'mi.comunidad',bio:'Diseño y creación'});Q.addToCart('tote-qimera');Q.toggleSaved('polera-grafica');
  assert.equal(Q.plan().subscribed,false);assert.equal(S.addPost({...values,text:'También puedo publicar sin suscripción.'}).ok,true);checks++;
  const stored=C.getCommunityStored();Q.setMode('monthly');Q.setMode('registered');assert.equal(C.getCommunityStored(),stored);checks++;
  const restored=contextFor('file:','',C.getStored(),C.getCommunityStored()).Q;
  assert.equal(restored.communityStore.posts().length,S.posts().length);assert.equal(restored.state.profile.username,'mi.comunidad');assert.equal(restored.cartTotal(),12990);assert.ok(restored.state.saved.includes('polera-grafica'));checks++;
  const fixedNow=Date.now(),FixedDate=class extends Date{constructor(...args){super(...(args.length?args:[fixedNow]));}static now(){return fixedNow;}};
  const collision=contextFor();collision.context.Date=FixedDate;collision.Q.setMode('registered');const first=collision.Q.communityStore.addPost(values);
  const collisionReload=contextFor('file:','',collision.getStored(),collision.getCommunityStored());collisionReload.context.Date=FixedDate;const second=collisionReload.Q.communityStore.addPost(values);
  assert.notEqual(first.id,second.id);assert.equal(collisionReload.Q.communityStore.snapshot().posts.length,2);checks++;
  assert.equal(S.updatePost('ejemplo-look',values).ok,false);assert.equal(S.deletePost('ejemplo-look').ok,false);assert.equal(S.toggle('unknown','ejemplo-look').ok,false);assert.equal(S.toggle('saved','missing-post').ok,false);checks++;
  for(const bad of [
    {...values,text:'',link:''},{...values,text:'x'.repeat(1501)},{...values,category:'sin-categoria'},
    {...values,link:'javascript:alert(1)'},{...values,link:'https://name:password@example.com/'},
    {...values,image:{src:'data:image/svg+xml;base64,AAAA',alt:'imagen'}},
    {...values,image:{src:'data:image/png;base64,AAAA',alt:''}}
  ]){assert.equal(S.addPost(bad).ok,false);checks++;}
  assert.equal(S.safeLink('https://example.com/archivo'), 'https://example.com/archivo');assert.equal(S.safeLink('mailto:a@example.com'),'');checks++;
  const own=S.addPost({...values,text:'Texto original',image:{src:'data:image/png;base64,AAAA',alt:'Descripción de mi imagen'}});
  assert.equal(own.ok,true);assert.equal(S.updatePost(own.id,{...values,text:'Texto editado'}).ok,true);assert.equal(S.getPost(own.id).image,undefined);assert.equal(S.getPost(own.id).edited,true);checks++;
  const comment=S.addComment(own.id,'Comentario inicial');assert.equal(comment.ok,true);assert.equal(S.updateComment(comment.id,'Comentario editado').ok,true);assert.equal(S.comments(own.id)[0].text,'Comentario editado');checks++;
  assert.equal(S.updateComment(comment.id,' '.repeat(3)).ok,false);assert.equal(S.addComment('missing-post','Hola').ok,false);assert.equal(S.addComment(own.id,'x'.repeat(501)).ok,false);checks++;
  S.toggle('saved',own.id);S.toggle('liked',own.id);S.deletePost(own.id);assert.equal(S.getPost(own.id),null);assert.equal(S.comments(own.id).length,0);assert.ok(!S.snapshot().saved.includes(own.id)&&!S.snapshot().liked.includes(own.id));checks++;
  const proposal=S.saveParticipation({title:'Una propuesta',text:'Una idea para una próxima edición.',link:'https://example.com/trabajo'});assert.equal(proposal.ok,true);assert.equal(S.snapshot().participations[0].status,'draft');assert.equal(S.deleteParticipation(proposal.id).ok,true);checks++;
  assert.equal(S.saveParticipation({title:'',text:'Idea'}).ok,false);assert.equal(S.saveParticipation({title:'Idea',text:'texto',link:'javascript:alert(1)'}).ok,false);checks++;
  // Browser storage failure must leave all previously saved records unchanged.
  const before=JSON.stringify(S.snapshot()),write=C.context.localStorage.setItem;C.context.localStorage.setItem=()=>{throw new Error('quota');};
  assert.equal(S.addPost(values).ok,false);assert.equal(S.addComment('ejemplo-look','No debe guardarse.').ok,false);assert.equal(S.toggle('saved','ejemplo-proyecto').ok,false);assert.equal(S.saveParticipation({title:'Idea',text:'Propuesta'}).ok,false);assert.equal(JSON.stringify(S.snapshot()),before);checks++;
  C.context.localStorage.setItem=write;
  // The Muro's saved posts and product selections have separate storage.
  S.reset();assert.equal(S.posts().length,7);assert.equal(Q.cartTotal(),12990);assert.ok(Q.state.saved.includes('polera-grafica'));assert.equal(Q.state.profile.username,'mi.comunidad');checks++;
  const now=new Date().toISOString();
  const untrusted=JSON.stringify({posts:[{id:'p-malicioso',author:'otro',category:'arte',text:'<img src=x onerror=alert(1)>',createdAt:now,link:'javascript:alert(1)',image:{src:'data:image/svg+xml;base64,AAAA',alt:'x'}},{id:'bad id',category:'arte',text:'No',createdAt:now},{id:'p-future',category:'looks',text:'No',createdAt:'2999-01-01T00:00:00Z'}],comments:[{id:'c-script',postId:'p-malicioso',text:'<script>alert(1)</script>',createdAt:now},{id:'c-lost',postId:'missing',text:'No',createdAt:now}],liked:['missing','p-malicioso','p-malicioso'],saved:['p-malicioso'],participations:[{id:'r-draft',title:'<script>x</script>',text:'Mi propuesta',createdAt:now,status:'sent'}]});
  const hostile=contextFor('file:','','{"mode":"registered"}',untrusted).Q;
  assert.equal(hostile.communityStore.snapshot().posts.length,1);assert.equal(hostile.communityStore.getPost('p-malicioso').author,'self');assert.equal(hostile.communityStore.getPost('p-malicioso').link,'');assert.equal(hostile.communityStore.getPost('p-malicioso').image,undefined);assert.equal(hostile.communityStore.snapshot().comments.length,1);assert.equal(hostile.communityStore.snapshot().liked.length,1);assert.equal(hostile.communityStore.snapshot().participations[0].status,'draft');checks++;
  const hostileHTML=hostile.communityPage('/comunidad/publicacion/p-malicioso');assert.ok(hostileHTML.includes('&lt;img src=x')&&hostileHTML.includes('&lt;script&gt;'));assert.ok(!hostileHTML.includes('<img src=x')&&!hostileHTML.includes('<script>alert'));checks++;
  for(const input of ['null','[]','{invalid']){assert.equal(contextFor('file:','','{}',input).Q.communityStore.posts().length,7);checks++;}
  const production=contextFor('https:','qimera.example','{"mode":"collector"}',untrusted).Q;
  assert.equal(production.communityStore.posts().length,7);assert.equal(production.communityStore.addPost(values).ok,false);assert.equal(production.communityStore.toggle('liked','ejemplo-look').ok,false);assert.equal(production.communityStore.reset().ok,false);checks++;
  const nestedPage=contextFor('https:','qimera.example');nestedPage.context.location.href='https://qimera.example/comunidad';const nestedHTML=nestedPage.Q.communityPage('/comunidad');
  assert.ok(nestedHTML.includes('href="https://qimera.example/comunidad#cm-wall-source"'));assert.ok(nestedHTML.includes("url('https://qimera.example/comunidad#cm-wall-bust-cut')"));checks++;
  // Every public view is readable in all six modes, without follower counts or subscription gates.
  for(const mode of ['visitor','registered','monthly','annual','premium','collector']){
    Q.setMode(mode);
    for(const route of Q.communityRoutes){
      const html=Q.communityPage(route);assert.ok(html);assert.ok(Q.communityTitle(route));assert.ok(paths.has(route));checks++;
      const ids=[...html.matchAll(/(?:^|\s)id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,route);checks++;
      assert.ok(!/data-follow|seguidores|En construcción/.test(html));checks++;
      for(const match of html.matchAll(/\bhref="(#\/[^" ]*|\/[^" ]*)"/g)){const target=match[1].replace(/^#/,'');assert.ok(paths.has(target)||Q.communityTitle(target),target);}
      for(const match of html.matchAll(/(?:src|href)="(assets\/[^" ]+)"/g))assetPaths.add(match[1]);
    }
    const wall=Q.communityPage('/comunidad');assert.equal(wall.includes('id="cm-compose"'),Q.plan().member);assert.ok(wall.includes('Muro Qimera gratuito'));checks++;
  }
  assert.equal(Q.communityPage('/comunidad/no-existe'),null);assert.equal(Q.communityPage('/comunidad/perfil/no-existe'),null);assert.equal(Q.communityPage('/comunidad/publicacion/no-existe'),null);checks++;
  // A valid attachment survives rejection of a later file; no partial write may discard the draft.
  const photoContext=contextFor(),P=photoContext.Q;P.setMode('registered');
  const fields={text:{value:'Mi imagen'},category:{value:'looks'},link:{value:''},alt:{value:'Descripción de la imagen'},photo:{value:'foto.png'}};
  const errorNode={textContent:'',hidden:true},previewNode={innerHTML:''},altNode={hidden:true,querySelector:()=>({required:false})};
  const form={id:'cm-compose',dataset:{},matches:selector=>selector==='[data-community-post-form]',reportValidity:()=>true,querySelector:selector=>({'[data-cm-error]':errorNode,'[data-cm-photo-preview]':previewNode,'[data-cm-alt]':altNode}[selector]||null),elements:{namedItem:name=>fields[name]}};
  const input={files:[{type:'image/png',size:4,data:'data:image/png;base64,AAAA'}],isConnected:true,value:'foto.png',matches:selector=>selector==='[data-community-photo]',closest:()=>form};
  photoContext.context.document.getElementById=()=>null;photoContext.context.document.querySelector=()=>null;photoContext.context.document.querySelectorAll=()=>[];
  photoContext.context.FormData=class{constructor(form){this.form=form;}get(name){return this.form.elements.namedItem(name)?.value||'';}};
  photoContext.context.FileReader=class{readAsDataURL(file){this.result=file.data;this.onload();}};
  photoContext.context.Image=class{naturalWidth=300;naturalHeight=400;set src(value){this.onload();}};
  P.communityChange({target:input});assert.ok(previewNode.innerHTML.includes('data:image/png;base64,AAAA'));checks++;
  input.files=[{type:'text/plain',size:2}];P.communityChange({target:input});assert.equal(errorNode.hidden,false);assert.ok(previewNode.innerHTML.includes('data:image/png;base64,AAAA'));checks++;
  const save=photoContext.context.localStorage.setItem;photoContext.context.localStorage.setItem=()=>{throw new Error('quota');};
  P.communitySubmit({target:form,preventDefault:()=>{}});assert.equal(fields.text.value,'Mi imagen');assert.ok(previewNode.innerHTML.includes('AAAA'));assert.equal(P.communityStore.snapshot().posts.length,0);checks++;
  photoContext.context.localStorage.setItem=save;P.communitySubmit({target:form,preventDefault:()=>{}});
  assert.equal(P.communityStore.snapshot().posts[0].image.src,'data:image/png;base64,AAAA');assert.equal(fields.text.value,'');assert.equal(previewNode.innerHTML,'');checks++;
  const readers=[];photoContext.context.FileReader=class{readAsDataURL(file){this.result=file.data;readers.push(this);}};
  input.files=[{type:'image/png',size:4,data:'data:image/png;base64,BBBB'}];P.communityChange({target:input});P.communityUnmount();readers[0].onload();assert.equal(previewNode.innerHTML,'');checks++;
  // Destructive actions are staged in the dialog until the user confirms them.
  const dialogContext=contextFor(),G=dialogContext.Q;G.setMode('registered');const post=G.communityStore.addPost(values);let open=false;
  const nodes={'cm-dialog':{open:false,close:()=>{open=false;},showModal:()=>{open=true;},querySelector:()=>null},'cm-dialog-title':{textContent:''},'cm-dialog-body':{innerHTML:''}};
  dialogContext.context.document.getElementById=id=>nodes[id]||null;
  const click=(selector,node={})=>({target:{id:'',closest:query=>query===selector?node:null}});
  G.communityClick(click('[data-community-delete-post]',{dataset:{communityDeletePost:post.id}}));assert.ok(open);assert.ok(G.communityStore.getPost(post.id));checks++;
  G.communityClick(click('[data-community-confirm-delete]'));assert.equal(G.communityStore.getPost(post.id),null);assert.equal(open,false);checks++;
  return checks;
}
