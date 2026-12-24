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
