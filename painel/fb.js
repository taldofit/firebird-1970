/* Firebird 1970 · ponte do painel no GitHub Pages
   Troca o banco de dados do Claude por pacotes estáticos:
   - proprietário: dados/dono.json, cifrado com a senha (AES-GCM, chave PBKDF2), guardada só nesta aba;
   - público (?ref): dados/publico.json, só as referências de montagem.
   Mídias abertas ficam em m/, as privadas (comprovantes, contratos, documentos) em p/, cifradas. */
(function(){
  var PUB=/[?&]ref\b/.test(location.search);
  if(PUB&&location.hash!=='#ref')history.replaceState(null,'',location.pathname+location.search+'#ref');
  var BASE='../';
  var D=null,K=null,PRIV={},EXT={},PDIR='p/';
  function b64(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})}
  function sair(){try{sessionStorage.removeItem('fb-sessao')}catch(e){}location.replace(BASE)}
  async function abrir(p,senha){
    var e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(senha),'PBKDF2',false,['deriveKey']);
    var c=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(p.salt),iterations:p.it,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['decrypt']);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(p.iv)},c,b64(p.ct))));
  }
  var BUL=false;
  function renderFin(){var box=document.getElementById('finBox');if(!box||!D||!D.fin)return;var F=D.fin;
    var R=function(v){return v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})},E=function(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
    var dd=function(d){return d.split('-').reverse().join('/')};
    var dc=function(a){return a&&a.length?'<div class="dcs">'+a.map(function(x){return '<a href="data:,fb/'+x[0]+'" target="_blank" rel="noopener"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/></svg>'+E(x[1])+'</a>'}).join('')+'</div>':''};
    var N=F.contratos.filter(function(c){return c.neg}),C=F.contratos.filter(function(c){return !c.neg}),tot=0,pg=0,ap=0;C.forEach(function(c){tot+=c.total;pg+=c.pago;ap+=c.apagar});
    var pagos=F.pagamentos.reduce(function(a,p){return a+p.valor},0);
    var nome={};C.forEach(function(c){nome[c.id]=c.nome});N.forEach(function(c){nome[c.id]=c.nome});nome.comissao='Comissão Buligon';nome.aquisicao='Aquisição de peças';nome.outros='Serviços e fretes';
    var card=function(c){var pp=c.total?Math.round(c.pago/c.total*100):0;return '<article class="fc"><h4>'+E(c.nome)+'</h4><small>'+E(c.quem)+' · '+E(c.ref)+'</small>'+(c.neg?'<span class="tg">em negociação · fora dos totais</span>':'')+'<div class="fc-n"><div><small>'+(c.neg?'Orçado':'Total')+'</small><b>'+R(c.total)+'</b></div><div><small>Pago</small><b>'+R(c.pago)+'</b></div><div><small>A pagar</small><b>'+R(c.apagar)+'</b></div></div><div class="fc-b"><span>Pago</span><i class="pg"><u style="width:'+pp+'%"></u></i><span>'+pp+'%</span>'+(c.medicao!=null?'<span>Medição</span><i><u style="width:'+c.medicao+'%"></u></i><span>'+c.medicao+'%</span>':'')+'</div>'+(c.obs?'<p>'+E(c.obs)+'</p>':'')+dc(c.docs)+'</article>'};
    var g=function(k,t){var a=F.contratos.filter(function(c){return c.grupo===k});return a.length?'<div class="fn-g"><h3>'+t+'</h3><div class="fn-l">'+a.map(card).join('')+'</div></div>':''};
    var P=F.pagamentos.slice().sort(function(a,b){return b.data.localeCompare(a.data)});
    box.innerHTML='<div class="fn-k"><div><small>Total contratado</small><b>'+R(tot)+'</b><em>'+C.length+' contratos</em></div><div><small>Pago nos contratos</small><b>'+R(pg)+'</b><em>'+(tot?Math.round(pg/tot*100):0)+'% do contratado</em></div><div><small>A pagar</small><b>'+R(ap)+'</b><em>saldos dos contratos</em></div><div><small>Comissão Buligon (5%)</small><b>'+R(F.comissao.pago)+'</b><em>paga · prevista '+R(F.comissao.apagar)+'</em></div></div>'
      +g('buligon','Contratos via Buligon · com comissão de 5%')+g('agv','AGV Custom · contrato direto, sem comissão')+g('neg','Em negociação · ainda não contratado')
      +'<div class="fn-g"><h3>Pagamentos · '+P.length+'</h3><div class="fp">'+P.map(function(p){return '<div class="fp-r"><time>'+dd(p.data)+'</time><div><b>'+E(p.d)+'</b><small>'+E(nome[p.c]||'')+(p.fora?'<span class="tg">compra direta, fora da comissão</span>':'')+'</small></div><span class="v">'+R(p.valor)+'</span>'+dc(p.docs)+'</div>'}).join('')+'<div class="fp-t"><span>Total pago desde 13/10/2026</span><span>'+R(pagos)+'</span></div></div></div>';
  }

  function marcarBul(){var f=function(){document.body.classList.add('bul');renderFin();var h=location.hash;if(!/^#(serv|fin2|linha|ficha|ref)$/.test(h)){history.replaceState(null,'',location.pathname+'#serv');var a=document.querySelector('#tabs a[href="#serv"]');if(a)a.click()}};if(document.body)f();else document.addEventListener('DOMContentLoaded',f)}
  var carregar=(async function(){
    if(PUB){
      var r=await fetch(BASE+'dados/publico.json',{cache:'no-cache'});var j=await r.json();
      EXT=j.ext||{};D={desp:[],ev:[],ficha:[],ref:j.ref,serv:[]};return D;
    }
    var s=null;try{s=sessionStorage.getItem('fb-sessao')}catch(e){}
    if(!s){sair();throw 0}
    var pf=null;try{pf=sessionStorage.getItem('fb-perfil')}catch(e){}
    var ordem=pf==='buligon'?['buligon','dono']:['dono','buligon'];D=null;
    for(var i=0;i<ordem.length&&!D;i++){var p=await (await fetch(BASE+'dados/'+ordem[i]+'.json',{cache:'no-cache'})).json();try{D=await abrir(p,s)}catch(e){}}
    if(!D){sair();throw 0}
    if(D.perfil==='buligon'){BUL=true;if(D.k2){K=await crypto.subtle.importKey('raw',b64(D.k2),'AES-GCM',false,['decrypt']);PDIR='b/';(D.priv2||[]).forEach(function(i){PRIV[i]=1})}D.desp=D.desp||[];D.ev=D.ev||[];D.ficha=D.ficha||[];D.serv=D.serv||[];EXT=D.ext||{};marcarBul();return D}
    if(D.perfil!=='dono'){sair();throw 0}
    EXT=D.ext||{};(D.priv||[]).forEach(function(i){PRIV[i]=1});
    K=await crypto.subtle.importKey('raw',b64(D.k),'AES-GCM',false,['decrypt']);
    if(document.body)renderFin();else document.addEventListener('DOMContentLoaded',renderFin);
    return D;
  })();
  carregar.then(function(){var t=function(){var st=document.getElementById('status');if(!st)return;if(/salvos/.test(st.textContent))st.textContent='Somente leitura · as atualizações são feitas pelo Claude.';else setTimeout(t,300)};t()},function(){});
  /* mídias: o painel escreve "data:,fb/<id>"; aqui viram endereços reais (ou arquivos decifrados) */
  var cache={};
  function url(id){
    if(!PRIV[id])return Promise.resolve(BASE+'m/'+id+'.'+(EXT[id]||'jpg'));
    if(cache[id])return cache[id];
    return cache[id]=fetch(BASE+PDIR+id+'.bin').then(function(r){return r.arrayBuffer()}).then(function(b){
      b=new Uint8Array(b);return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},K,b.slice(12));
    }).then(function(d){var t={pdf:'application/pdf',jpg:'image/jpeg',png:'image/png',webp:'image/webp',mp4:'video/mp4'}[EXT[id]]||'';return URL.createObjectURL(new Blob([d],{type:t}))});
  }
  var PFX='data:,fb/';
  function idDe(v){return decodeURIComponent(String(v).slice(PFX.length))}
  function trocar(el){
    ['src','href','poster'].forEach(function(a){var v=el.getAttribute&&el.getAttribute(a);if(v&&v.indexOf(PFX)===0){var id=idDe(v);el.setAttribute(a,'');carregar.then(function(){return url(id)}).then(function(u){el.setAttribute(a,u)})}});
  }
  function varrer(n){if(n.nodeType!==1)return;trocar(n);n.querySelectorAll&&n.querySelectorAll('[src^="data:,fb/"],[href^="data:,fb/"],[poster^="data:,fb/"]').forEach(trocar)}
  new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='attributes')trocar(m.target);else m.addedNodes.forEach(varrer)})})
    .observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','href','poster']});
  var abre=window.open;
  window.open=function(u){if(typeof u==='string'&&u.indexOf(PFX)===0){var w=abre.call(window,'about:blank','_blank');var id=idDe(u);carregar.then(function(){return url(id)}).then(function(x){if(w)w.location.href=x;else location.href=x});return w}return abre.apply(window,arguments)};
  /* banco de dados só de leitura, no formato que o painel espera */
  function snap(a){return{docs:a.map(function(x){return{id:x.id,data:function(){return x}}}),metadata:{fromCache:false}}}
  var db={
    collection:function(c){return{onSnapshot:function(f,err){carregar.then(function(d){f(snap(c==='despesas'?d.desp:c==='eventos'?d.ev:[]))},function(){err&&err()})},doc:function(){return{set:async function(){},delete:async function(){}}},add:async function(){}}},
    doc:function(p){return{onSnapshot:function(f){carregar.then(function(d){var v=p.indexOf('referencia')>=0?d.ref:p.indexOf('servicos')>=0?(d.serv?{itens:d.serv}:null):{items:d.ficha};f({exists:!!v,data:function(){return v},metadata:{fromCache:false}})})},set:async function(){}}}
  };
  window.claude={use:async function(n){
    if(n==='db')return db;
    if(n==='user')return{canEdit:async function(){return false}};
    if(n==='assets')return{upload:async function(){throw new Error('somente leitura')}};
    if(n==='downloads')return{save:async function(o){var a=document.createElement('a');a.href=URL.createObjectURL(o.data);a.download=o.filename;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},2000)}};
    return null;
  }};
  document.addEventListener('DOMContentLoaded',function(){
    if(PUB){document.body.classList.add('pub');addEventListener('load',function(){[60,400,900].forEach(function(t){setTimeout(function(){scrollTo(0,0)},t)})})}
    var nav=document.getElementById('tabs');
    if(nav){var a=document.createElement('a');a.href=BASE;a.className='sair';a.textContent=PUB?'Voltar ao início':'Sair';a.onclick=function(e){e.preventDefault();sair()};nav.appendChild(a)}
  });
})();
