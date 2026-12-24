// Plataforma Vila Jacuí (revenda para clientes criarem suas lojas)
// Restaura a versão plataforma aprovada (visual claro/verde, logo e app/PWA)
// com o dono fixo valterb021@gmail.com.
const https=require('https');
const SRC='https://raw.githubusercontent.com/tinhodumoster55/loja-fivem-social-prime/5b32e65/server.js';
let tries=0;
function boot(){
  https.get(SRC,function(res){
    let code='';res.on('data',function(c){code+=c});
    res.on('end',function(){
      if(res.statusCode!==200||code.length<10000){retry();return}
      code=code.replace("role:db.users.length===0?'owner':'customer'","role:email==='valterb021@gmail.com'?'owner':'customer'");
      code=code.replace('O primeiro e-mail cadastrado vira o dono da plataforma. 👑','Crie sua conta de cliente/lojista para montar sua loja.');
      eval(code);
    });
  }).on('error',retry);
}
function retry(){tries++;if(tries>10){console.error('Falha ao carregar a plataforma');process.exit(1)}setTimeout(boot,3000)}
boot();
