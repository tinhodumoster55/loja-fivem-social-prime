// Plataforma Vila Jacuí (revenda) — visual claro/verde, logo e app/PWA.
// Dono fixo: valterb021@gmail.com. Jogador compra sem cadastro, pelo Discord.
const https=require('https');
const SRC='https://raw.githubusercontent.com/tinhodumoster55/loja-fivem-social-prime/5b32e65/server.js';
let tries=0;
function patch(code){
  const P=[
    ["role:db.users.length===0?'owner':'customer'","role:email==='valterb021@gmail.com'?'owner':'customer'"],
    ['O primeiro e-mail cadastrado vira o dono da plataforma. 👑','Crie sua conta de cliente/lojista para montar sua loja.'],
    ['settings:db.settings,pixPlano:PIX_PLANO}','settings:db.settings,pixPlano:PIX_PLANO,products:db.products.filter(function(p){return db.stores.some(function(s){return s.id===p.storeId})}).map(function(p){const s=db.stores.find(function(x){return x.id===p.storeId});return Object.assign({},p,{storeName:s.name,storeSlug:s.slug,storeLogo:s.logo||""})})}'],
    ["if(url==='/api/order'&&req.method==='POST'){const u=user(req);if(!u)return send(res,401,{error:'Faça login para comprar.'});const b=await body(req);","if(url==='/api/order'&&req.method==='POST'){const u=user(req);const b=await body(req);if(!u&&!String(b.discord||'').trim())return send(res,400,{error:'Informe seu Discord para comprar, sem precisar de cadastro.'});"],
    ['buyer:u.email,items:b.items||[],total,coupon',"buyer:u?u.email:String(b.discord||'').trim(),discord:String(b.discord||'').trim(),gameId:String(b.gameId||'').trim(),items:b.items||[],total,coupon"],
    ["function buy(el){if(!me){openAuth('register');alert('Cadastre-se ou entre para comprar.');return}",'function buy(el){'],
    ['draw()}',"draw();var pb=document.getElementById('pixBody');var dIn=document.createElement('input');dIn.id='discordIn';dIn.placeholder='Seu Discord (@usuario ou ID) — sem cadastro';dIn.value=localStorage.getItem('vj_discord')||'';pb.insertBefore(dIn,pb.children[1]);var gIn=document.createElement('input');gIn.id='gameIdIn';gIn.placeholder='Seu ID no jogo (para entrega do VIP/item)';pb.insertBefore(gIn,pb.children[2])}"],
    ["body:JSON.stringify({storeId:curStore.id,items:[item],coupon:val('couponIn')})","body:JSON.stringify({storeId:curStore.id,items:[item],coupon:val('couponIn'),discord:val('discordIn'),gameId:val('gameIdIn')})"],
    ["b.onclick=function(){api('/api/order'","b.onclick=function(){if(!val('discordIn').trim()){alert('Informe seu Discord para vincular a compra, sem cadastro.');return}localStorage.setItem('vj_discord',val('discordIn').trim());api('/api/order'"],
    ['function openStore(slug){api(','function openStore(slug){return api('],
    ['load();var qs=',"function renderShowcase(list){var g=document.getElementById('showGrid');if(!g)return;g.innerHTML=list.map(function(p){return '<div class=\"card\"><div class=\"thumb\">'+(p.storeLogo?'<img src=\"'+p.storeLogo+'\" alt=\"Logo da loja\">':'🎮')+'</div><span class=\"badge\">'+esc(p.category)+'</span><h3>'+esc(p.name)+'</h3><p class=\"muted\">'+esc(p.desc)+'</p><p class=\"muted\">🏪 '+esc(p.storeName)+'</p>'+(p.oldPrice>p.price?'<div class=\"muted\" style=\"text-decoration:line-through\">'+money(p.oldPrice)+'</div>':'')+'<div class=\"price\">'+money(p.price)+'</div><br><button data-slug=\"'+esc(p.storeSlug)+'\" data-n=\"'+esc(p.name)+'\" data-p=\"'+p.price+'\" onclick=\"buyShowcase(this)\">Comprar via Pix</button></div>'}).join('')||'<div class=\"card\"><h3>Nenhum item ativo ainda</h3><p class=\"muted\">Quando um lojista cadastrar itens, eles aparecem aqui para os jogadores.</p></div>'} function buyShowcase(el){openStore(el.dataset.slug).then(function(){buy({dataset:{n:el.dataset.n,p:el.dataset.p}})})} function initShowcase(){var sec=document.createElement('section');sec.id='destaques';sec.innerHTML='<h2>🛍️ Itens em destaque</h2><p class=\"muted\">Carros, armas e VIP das lojas — compre sem cadastro, só informar seu Discord.</p><div class=\"grid\" id=\"showGrid\"></div>';var lojas=document.getElementById('lojas');if(lojas&&lojas.parentNode)lojas.parentNode.insertBefore(sec,lojas);api('/api/public').then(function(j){renderShowcase(j.products||[])})} initShowcase();load();var qs="]
  ];
  P.forEach(function(pair){code=code.split(pair[0]).join(pair[1])});
  return code;
}
function boot(){
  https.get(SRC,function(res){
    let code='';res.on('data',function(c){code+=c});
    res.on('end',function(){
      if(res.statusCode!==200||code.length<10000){retry();return}
      eval(patch(code));
    });
  }).on('error',retry);
}
function retry(){tries++;if(tries>10){console.error('Falha ao carregar a plataforma');process.exit(1)}setTimeout(boot,3000)}
boot();

// Vitrine do jogador: planos/criar loja só na área do lojista (?lojista=1) ou logado.
// Loja Vila Jacuí + VIP Mensal são recriados ao republicar e voltam ao dono ao recadastrar valterb021@gmail.com.
const patchBase=patch;
patch=function(code){code=patchBase(code);const Q=[
[`const hash=`,`if(!db.stores.some(function(s){return s.slug==='vila-jacui'})){db.stores.push({id:9001,ownerId:'seed-owner',name:'Vila Jacuí',slug:'vila-jacui',desc:'Loja oficial Vila Jacuí. Compre seu VIP e itens, pague via Pix e receba no jogo.',logo:'',whatsapp:'',frase:'Carros, armas e VIP da Vila Jacuí',aviso:'',mpPix:'socialprimebr12@gmail.com',mpEmail:'socialprimebr12@gmail.com'});if(!db.products.some(function(p){return p.id===9002}))db.products.push({id:9002,storeId:9001,name:'VIP Mensal',desc:'VIP por 30 dias com benefícios exclusivos na cidade.',category:'VIP',price:29.9,oldPrice:0,delivery:'',active:true});save()}const hash=`],
[`db.users.push(u);save();`,`db.users.push(u);if(email==='valterb021@gmail.com')db.stores.forEach(function(s){if(s.ownerId==='seed-owner')s.ownerId=u.id});save();`],
[`frase:'Crie sua própria loja de produtos digitais FiveM.'`,`frase:'Carros, armas e VIP da Vila Jacuí. Compre via Pix, sem cadastro, só com seu Discord.'`],
[`<nav><a href="#planos">Planos</a><a href="#lojas">Lojas</a><a href="#como">Como funciona</a><a href="#minha-loja">Painel</a></nav>`,`<nav><a href="#destaques">Itens</a><a href="#lojas">Lojas</a><a class="lojistaOnly" style="display:none" href="#planos">Planos</a><a class="lojistaOnly" style="display:none" href="#como">Como funciona</a><a class="lojistaOnly" style="display:none" href="#minha-loja">Painel</a></nav>`],
[`<section id="planos">`,`<section id="planos" class="lojistaOnly" style="display:none">`],
[`<section id="como">`,`<section id="como" class="lojistaOnly" style="display:none">`],
[` — Plataforma de lojas FiveM. Pix dos planos: socialprimebr12@gmail.com`,` — Carros, armas e VIP. Compre via Pix.`],
[`initShowcase();load();`,`initShowcase();load();playerView();setInterval(playerView,700);function playerView(){var loj=location.search.indexOf('lojista')>-1||location.hash==='#lojista'||(typeof me!=='undefined'&&!!me);document.querySelectorAll('.lojistaOnly').forEach(function(e){e.style.display=loj?'':'none'});if(loj)return;document.querySelectorAll('a,button').forEach(function(e){var t=(e.textContent||'').trim();if(t==='Ver planos'||t==='Criar minha loja'||t==='Planos'||t==='Como funciona'||t==='Contratar'||t==='Assinar')e.style.display='none'});var aa=document.getElementById('authArea');if(aa&&!document.getElementById('lojLink')){aa.querySelectorAll('button').forEach(function(b){b.style.display='none'});var l=document.createElement('a');l.id='lojLink';l.href='/?lojista=1';l.textContent='Área do lojista';l.style.cssText='font-size:13px;color:#64748b;text-decoration:none';aa.appendChild(l)}var bb=document.getElementById('bottomBar');if(bb&&bb.textContent.indexOf('Criar minha loja')>-1){bb.innerHTML='<button onclick="location.hash=\'#destaques\'">🛍️ Itens</button><button onclick="location.hash=\'#lojas\'">🏪 Lojas</button>'}}`]
];Q.forEach(function(pair){code=code.split(pair[0]).join(pair[1])});return code};

const patchQ=patch;
patch=function(code){code=patchQ(code);code=code.replace(/var bb=document[\s\S]*?Lojas<\/button>'\}\}/,'}');code=code.split('if(loj)return;').join("var ml=document.getElementById('minha-loja');if(ml)ml.style.display=loj?'':'none';if(loj)return;document.querySelectorAll('h1,p,span').forEach(function(e){var t=e.textContent||'';if(t.indexOf('Crie sua própria loja')>-1)e.textContent='Carros, armas e VIP da Vila Jacuí';else if(t.indexOf('Contrate um plano')===0)e.textContent='Escolha seu item, pague via Pix e receba no jogo. Sem cadastro: é só informar seu Discord na compra.';else if(t.indexOf('PLATAFORMA DE LOJAS FIVEM')>-1)e.textContent='🛍️ LOJA VILA JACUÍ'});");return code};
