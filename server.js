const http=require('http'),fs=require('fs'),crypto=require('crypto'),path=require('path');
const PORT=process.env.PORT||3000,DB=path.join(__dirname,'db.json'),PIX='socialprimebr12@gmail.com';
let db={users:[],orders:[],products:[]};try{db=Object.assign(db,JSON.parse(fs.readFileSync(DB,'utf8')))}catch(e){}
const save=()=>{try{fs.writeFileSync(DB,JSON.stringify(db,null,2))}catch(e){}};
const hash=(p,s)=>crypto.scryptSync(p,s,32).toString('hex');
const sessions={};
const defaults=[
{id:1,n:'Script de Empregos Completo',c:'Scripts',p:49.9,old:89.9,e:'💼',d:'Sistema de empregos, salários e progressão para seu servidor.'},
{id:2,n:'Pack de Carros Importados',c:'Veículos',p:34.9,old:59.9,e:'🏎️',d:'Veículos otimizados, handling ajustado e sons personalizados.'},
{id:3,n:'Mapa Favela Premium',c:'Mapas',p:79.9,old:129.9,e:'🗺️',d:'MLO detalhado, interiores e performance otimizada.'},
{id:4,n:'HUD Moderna Neon',c:'Scripts',p:24.9,old:44.9,e:'✨',d:'HUD de vida, colete, fome, sede e velocidade.'},
{id:5,n:'Sistema de Celular',c:'Scripts',p:59.9,old:99.9,e:'📱',d:'Apps, banco, mensagens, fotos e chamadas.'},
{id:6,n:'Pack de Roupas Exclusivas',c:'Roupas',p:19.9,old:39.9,e:'👕',d:'Roupas e acessórios exclusivos para personagens.'},
{id:7,n:'Base Roleplay Pronta',c:'Bases',p:149.9,old:249.9,e:'🏙️',d:'Base completa configurada para abrir sua cidade.'},
{id:8,n:'Anti-Cheat Avançado',c:'Proteção',p:69.9,old:119.9,e:'🛡️',d:'Proteção contra cheats, exploits e injeções.'}];
function send(res,code,obj,extra){res.writeHead(code,Object.assign({'Content-Type':'application/json; charset=utf-8'},extra||{}));res.end(JSON.stringify(obj))}
function body(req){return new Promise(r=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>{try{r(JSON.parse(d||'{}'))}catch(e){r({})}})})}
function user(req){const m=(req.headers.cookie||'').match(/sid=([a-f0-9]+)/);return m&&sessions[m[1]]?db.users.find(u=>u.id===sessions[m[1]]):null}
const pub=u=>u?{id:u.id,name:u.name,email:u.email,role:u.role}:null;
const server=http.createServer(async(req,res)=>{
 const url=req.url.split('?')[0];
 if(url==='/api/products')return send(res,200,{products:defaults.concat(db.products),pix:PIX});
 if(url==='/api/me')return send(res,200,{user:pub(user(req))});
 if(url==='/api/register'&&req.method==='POST'){const b=await body(req),email=String(b.email||'').trim().toLowerCase();
  if(!b.name||email.indexOf('@')<1||String(b.pass||'').length<6)return send(res,400,{error:'Preencha nome, e-mail válido e senha com 6+ caracteres.'});
  if(db.users.some(u=>u.email===email))return send(res,400,{error:'Este e-mail já está cadastrado. Faça login.'});
  const salt=crypto.randomBytes(16).toString('hex');
  const u={id:Date.now(),name:String(b.name),email,salt,pass:hash(String(b.pass),salt),role:db.users.length===0?'owner':'customer',created:new Date().toISOString()};
  db.users.push(u);save();const sid=crypto.randomBytes(24).toString('hex');sessions[sid]=u.id;
  return send(res,200,{user:pub(u)},{'Set-Cookie':'sid='+sid+'; Path=/; HttpOnly; Max-Age=2592000'});}
 if(url==='/api/login'&&req.method==='POST'){const b=await body(req),email=String(b.email||'').trim().toLowerCase();
  const u=db.users.find(x=>x.email===email);
  if(!u||u.pass!==hash(String(b.pass||''),u.salt))return send(res,401,{error:'E-mail ou senha incorretos.'});
  const sid=crypto.randomBytes(24).toString('hex');sessions[sid]=u.id;
  return send(res,200,{user:pub(u)},{'Set-Cookie':'sid='+sid+'; Path=/; HttpOnly; Max-Age=2592000'});}
 if(url==='/api/logout'){return send(res,200,{ok:true},{'Set-Cookie':'sid=; Path=/; Max-Age=0'});}
 if(url==='/api/order'&&req.method==='POST'){const u=user(req);if(!u)return send(res,401,{error:'Faça login para comprar.'});
  const b=await body(req);const o={id:'SP'+Date.now().toString().slice(-6),email:u.email,items:b.items||[],total:Number(b.total||0),status:'Aguardando confirmação do Pix',pix:PIX,date:new Date().toISOString()};
  db.orders.push(o);save();return send(res,200,{order:o});}
 if(url==='/api/admin'){const u=user(req);if(!u||u.role!=='owner')return send(res,403,{error:'Somente o dono.'});
  return send(res,200,{users:db.users.map(x=>({name:x.name,email:x.email,role:x.role,created:x.created})),orders:db.orders});}
 if(url==='/api/product'&&req.method==='POST'){const u=user(req);if(!u||u.role!=='owner')return send(res,403,{error:'Somente o dono.'});
  const b=await body(req);const p={id:Date.now(),n:String(b.n||'Produto'),c:String(b.c||'Scripts'),p:Number(b.p||0),old:Number(b.p||0)*1.5,e:'🎮',d:String(b.d||'Produto digital FiveM.')};
  db.products.push(p);save();return send(res,200,{product:p});}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(html);
});
server.listen(PORT,()=>console.log('Loja online na porta '+PORT));
const html=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Social Prime Store — Loja FiveM</title><style>
*{box-sizing:border-box}body{margin:0;font-family:Inter,Arial,sans-serif;background:#0b0714;color:#f4f0ff}a{color:inherit;text-decoration:none}header{position:sticky;top:0;z-index:5;display:flex;gap:18px;align-items:center;justify-content:space-between;padding:14px 5%;background:rgba(13,8,28,.94);border-bottom:1px solid #2c1b52} .logo{font-size:24px;font-weight:900}.logo span{color:#a855f7}nav{display:flex;gap:18px;color:#cfc6ea}button,.btn{background:linear-gradient(135deg,#7c3aed,#d946ef);color:#fff;border:0;border-radius:10px;padding:11px 16px;font-weight:800;cursor:pointer}button.ghost{background:#1d1238;border:1px solid #3b256e}input{width:100%;padding:12px;border-radius:10px;border:1px solid #3b256e;background:#150d2b;color:#fff;margin:6px 0}.hero{padding:64px 5%;background:radial-gradient(circle at 80% 20%,#7c3aed66,transparent 35%),linear-gradient(120deg,#160a33,#090512)}.hero h1{font-size:clamp(34px,6vw,64px);margin:0;max-width:760px}.hero p{color:#cfc6ea;font-size:18px;max-width:650px}section{padding:34px 5%}.cats{display:flex;gap:10px;flex-wrap:wrap}.cats button{background:#1d1238}.cats button.on{background:linear-gradient(135deg,#7c3aed,#d946ef)}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:18px;margin-top:20px}.card{background:#150d2b;border:1px solid #2c1b52;border-radius:18px;padding:18px}.thumb{height:130px;border-radius:14px;display:grid;place-items:center;font-size:62px;background:linear-gradient(135deg,#3b0764,#86198f)}.price{font-size:24px;font-weight:900;color:#c084fc}.old{text-decoration:line-through;color:#8b7fb8}.plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px}.plan{background:#150d2b;border:1px solid #4c1d95;border-radius:20px;padding:24px}.plan.pop{border-color:#d946ef}li{margin:8px 0;color:#ddd3f5}.modal{display:none;position:fixed;inset:0;background:#000a;z-index:10;place-items:center;padding:16px}.box{background:#150d2b;border:1px solid #4c1d95;border-radius:20px;padding:24px;width:min(460px,100%);max-height:90vh;overflow:auto}.row{display:flex;justify-content:space-between;gap:10px;align-items:center}.muted{color:#b7aad9}.pix{background:#0b0714;border:1px dashed #a855f7;padding:14px;border-radius:12px;word-break:break-all}footer{padding:30px 5%;color:#9d8fc7;border-top:1px solid #2c1b52}@media(max-width:760px){nav{display:none}}
</style></head><body>
<header><a class="logo" href="#">SOCIAL<span>PRIME</span> STORE</a><nav><a href="#produtos">Produtos</a><a href="#planos">Planos</a><a href="#suporte">Suporte</a></nav><div class="row"><button class="ghost" onclick="openCart()">🛒 <span id="cartN">0</span></button><span id="authArea"></span></div></header>
<div class="hero"><p>🔥 LOJA DE PRODUTOS DIGITAIS FIVEM</p><h1>Scripts, carros, mapas e bases para sua cidade.</h1><p>Entrega digital, planos mensais e pagamento via Pix. Crie sua conta e acompanhe seus pedidos.</p><a class="btn" href="#produtos">Ver produtos</a> <a class="btn" href="#planos" style="background:#1d1238">Ver planos</a></div>
<section id="produtos"><h2>Produtos em destaque</h2><input id="search" placeholder="Buscar produto..." oninput="render()"><div class="cats" id="cats"></div><div class="grid" id="grid"></div></section>
<section id="planos"><h2>Planos mensais</h2><div class="plans">
<div class="plan"><h3>Start</h3><div class="price">R$ 19,90<span class="muted">/mês</span></div><ul><li>1 script por mês</li><li>Suporte no Discord</li><li>Atualizações inclusas</li></ul><button onclick="buyPlan(this.dataset.n,19.9)" data-n="Plano Start">Assinar Start</button></div>
<div class="plan pop"><h3>Pro ⭐</h3><div class="price">R$ 39,90<span class="muted">/mês</span></div><ul><li>3 produtos por mês</li><li>Suporte prioritário</li><li>Desconto de 15% na loja</li></ul><button onclick="buyPlan(this.dataset.n,39.9)" data-n="Plano Pro">Assinar Pro</button></div>
<div class="plan"><h3>Elite</h3><div class="price">R$ 79,90<span class="muted">/mês</span></div><ul><li>Produtos ilimitados*</li><li>Suporte VIP</li><li>Desconto de 30% na loja</li></ul><button onclick="buyPlan(this.dataset.n,79.9)" data-n="Plano Elite">Assinar Elite</button></div></div></section>
<section id="admin" style="display:none"><h2>👑 Painel do Dono</h2><p class="muted">Você é o primeiro e-mail cadastrado, por isso é o dono da loja.</p><div class="grid"><div class="card"><h3>Adicionar produto</h3><input id="pn" placeholder="Nome"><input id="pc" placeholder="Categoria" value="Scripts"><input id="pp" type="number" step="0.01" placeholder="Preço"><input id="pd" placeholder="Descrição"><button onclick="addProduct()">Publicar produto</button></div><div class="card"><h3>Usuários</h3><div id="users"></div></div><div class="card"><h3>Pedidos Pix</h3><div id="orders"></div></div></div></section>
<section id="suporte"><h2>Pagamento via Pix</h2><p class="muted">Chave Pix do dono:</p><div class="pix">socialprimebr12@gmail.com</div><br><button onclick="copyPix()">Copiar chave Pix</button></section>
<footer>Social Prime Store © 2026 — Produtos digitais FiveM. Pagamentos via Pix para socialprimebr12@gmail.com</footer>
<div class="modal" id="authModal"><div class="box"><div class="row"><h2 id="authTitle">Entrar</h2><button class="ghost" onclick="closeM(this.dataset.m)" data-m="authModal">✕</button></div><input id="aname" placeholder="Seu nome" style="display:none"><input id="aemail" type="email" placeholder="E-mail"><input id="apass" type="password" placeholder="Senha"><p class="muted" id="authMsg"></p><button style="width:100%" onclick="submitAuth()" id="authBtn">Entrar</button><p class="muted" id="authSwitch"></p></div></div>
<div class="modal" id="cartModal"><div class="box"><div class="row"><h2>Seu carrinho</h2><button class="ghost" onclick="closeM(this.dataset.m)" data-m="cartModal">✕</button></div><div id="cartItems"></div><h3>Total: <span id="cartTotal">R$ 0,00</span></h3><p class="muted">Pague via Pix para a chave do dono:</p><div class="pix">socialprimebr12@gmail.com</div><br><button onclick="copyPix()">Copiar chave Pix</button> <button onclick="checkout()">Já paguei / Finalizar pedido</button><p class="muted" id="orderMsg"></p></div></div>
<script>
var products=[],cart=JSON.parse(localStorage.getItem('sp_cart')||'[]'),me=null,cat='Todos',mode='login';
var money=function(v){return v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})};
function api(u,o){return fetch(u,Object.assign({headers:{'Content-Type':'application/json'}},o||{})).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Erro');return j})})}
function load(){api('/api/products').then(function(j){products=j.products;renderCats();render()});api('/api/me').then(function(j){me=j.user;renderAuth()});updateCart()}
function setCat(el){cat=el.dataset.c;renderCats();render()}
function renderCats(){var cs=['Todos'];products.forEach(function(p){if(cs.indexOf(p.c)<0)cs.push(p.c)});document.getElementById('cats').innerHTML=cs.map(function(c){return '<button data-c="'+c+'" class="'+(c===cat?'on':'')+'" onclick="setCat(this)">'+c+'</button>'}).join('')}
function render(){var q=(document.getElementById('search').value||'').toLowerCase();document.getElementById('grid').innerHTML=products.filter(function(p){return (cat==='Todos'||p.c===cat)&&p.n.toLowerCase().indexOf(q)>=0}).map(function(p){return '<div class="card"><div class="thumb">'+p.e+'</div><p class="muted">'+p.c+'</p><h3>'+p.n+'</h3><p class="muted">'+p.d+'</p><div class="old">'+money(p.old)+'</div><div class="price">'+money(p.p)+'</div><br><button onclick="addCart('+p.id+')">Adicionar ao carrinho</button></div>'}).join('')||'<p>Nenhum produto encontrado.</p>'}
function renderAuth(){var a=document.getElementById('authArea');if(me){a.innerHTML='<b>'+me.name+(me.role==='owner'?' 👑':'')+'</b> <button class="ghost" onclick="logout()">Sair</button>';if(me.role==='owner'){document.getElementById('admin').style.display='block';loadAdmin()}}else{a.innerHTML='<button data-m="login" onclick="openAuth(this.dataset.m)">Entrar</button> <button class="ghost" data-m="register" onclick="openAuth(this.dataset.m)">Cadastrar</button>'}}
function openAuth(m){mode=m;document.getElementById('authModal').style.display='grid';document.getElementById('aname').style.display=m==='register'?'block':'none';document.getElementById('authTitle').textContent=m==='register'?'Criar conta':'Entrar';document.getElementById('authBtn').textContent=m==='register'?'Cadastrar e salvar':'Entrar';document.getElementById('authMsg').textContent=m==='register'?'O primeiro e-mail cadastrado vira o dono da loja. 👑':'';document.getElementById('aemail').value=localStorage.getItem('sp_email')||''}
function submitAuth(){var email=document.getElementById('aemail').value;localStorage.setItem('sp_email',email);api('/api/'+mode,{method:'POST',body:JSON.stringify({name:document.getElementById('aname').value,email:email,pass:document.getElementById('apass').value})}).then(function(j){me=j.user;closeM('authModal');renderAuth();alert(me.role==='owner'?'Bem-vindo, dono da loja! 👑':'Bem-vindo, '+me.name+'!')}).catch(function(e){document.getElementById('authMsg').textContent=e.message})}
function logout(){api('/api/logout',{method:'POST'}).then(function(){me=null;document.getElementById('admin').style.display='none';renderAuth()})}
function addCart(id){var p=products.find(function(x){return x.id===id});cart.push({n:p.n,p:p.p});saveCart();openCart()}
function buyPlan(n,p){cart.push({n:n,p:p});saveCart();openCart()}
function saveCart(){localStorage.setItem('sp_cart',JSON.stringify(cart));updateCart()}
function updateCart(){document.getElementById('cartN').textContent=cart.length}
function openCart(){document.getElementById('cartModal').style.display='grid';var t=0;document.getElementById('cartItems').innerHTML=cart.map(function(i,x){t+=i.p;return '<div class="row"><span>'+i.n+'</span><span>'+money(i.p)+' <button class="ghost" onclick="removeItem('+x+')">✕</button></span></div>'}).join('')||'<p class="muted">Carrinho vazio.</p>';document.getElementById('cartTotal').textContent=money(t)}
function removeItem(x){cart.splice(x,1);saveCart();openCart()}
function copyPix(){navigator.clipboard.writeText('socialprimebr12@gmail.com');alert('Chave Pix copiada: socialprimebr12@gmail.com')}
function checkout(){if(!me){closeM('cartModal');openAuth('register');alert('Crie sua conta ou entre para finalizar.');return}if(!cart.length)return alert('Carrinho vazio.');var t=cart.reduce(function(s,i){return s+i.p},0);api('/api/order',{method:'POST',body:JSON.stringify({items:cart,total:t})}).then(function(j){document.getElementById('orderMsg').textContent='Pedido '+j.order.id+' criado! Status: '+j.order.status+'. Envie o comprovante ao dono.';cart=[];saveCart()}).catch(function(e){alert(e.message)})}
function loadAdmin(){api('/api/admin').then(function(j){document.getElementById('users').innerHTML=j.users.map(function(u){return '<p>'+u.name+'<br><span class="muted">'+u.email+' — '+(u.role==='owner'?'👑 Dono':'Cliente')+'</span></p>'}).join('');document.getElementById('orders').innerHTML=j.orders.map(function(o){return '<p><b>'+o.id+'</b> '+money(o.total)+'<br><span class="muted">'+o.email+' — '+o.status+'</span></p>'}).join('')||'<p class="muted">Nenhum pedido ainda.</p>'})}
function addProduct(){api('/api/product',{method:'POST',body:JSON.stringify({n:document.getElementById('pn').value,c:document.getElementById('pc').value,p:document.getElementById('pp').value,d:document.getElementById('pd').value})}).then(function(){alert('Produto publicado!');load()}).catch(function(e){alert(e.message)})}
function closeM(id){document.getElementById(id).style.display='none'}
load();
</script></body></html>`;
