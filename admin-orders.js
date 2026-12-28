'use strict';
(() => {
 const db=window.JF_DATA?.db,dashboard=document.querySelector('#dashboard');if(!db||!dashboard)return;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const section=document.createElement('section');section.className='orders-panel';section.style.cssText='margin:2rem 0;padding:1rem;border:1px solid #ccb8a0;border-radius:10px';
 section.innerHTML='<div style="display:flex;gap:1rem;align-items:center;flex-wrap:wrap"><h2>Pedidos da loja</h2><button id="reloadOrders" type="button">Atualizar pedidos</button></div><p id="ordersStatus" role="status"></p><div id="ordersList"></div>';
 dashboard.append(section);
 const status=section.querySelector('#ordersStatus'),list=section.querySelector('#ordersList'),button=section.querySelector('#reloadOrders');
 const labels={pending:'Aguardando pagamento',approved:'Pagamento confirmado',in_process:'Em análise',rejected:'Recusado',cancelled:'Cancelado',refunded:'Devolvido',charged_back:'Contestado',checkout_error:'Pagamento não iniciado'};
 async function load(){
  button.disabled=true;status.textContent='Carregando pedidos…';list.replaceChildren();
  try{
   const {data:user,error:authError}=await db.auth.getUser();if(authError||!user?.user)throw Error('Entre no painel para consultar os pedidos.');
   const {data,error}=await db.from('ternure_orders').select('id,created_at,status,customer,items,total_cents,fulfillment,payment_id').order('created_at',{ascending:false}).limit(100);
   if(error)throw Error('Não foi possível carregar os pedidos agora.');
   status.textContent=data.length?'Mostrando os '+data.length+' pedidos mais recentes.':'Nenhum pedido registrado ainda.';
   list.innerHTML=data.map(order=>{
    const phone=String(order.customer?.phone||'').replace(/\D/g,'');const date=new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'}).format(new Date(order.created_at));const total=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(order.total_cents/100);
    return '<article style="border-top:1px solid #ccb8a0;padding:1rem 0"><h3>'+esc(labels[order.status]||order.status)+' · '+esc(total)+'</h3><p>'+esc(date)+' · Retirada grátis</p><p>Pedido '+esc(order.id)+'</p><p>'+esc(order.customer?.name)+' · '+esc(order.customer?.email)+'</p><ul>'+(order.items||[]).map(item=>'<li>'+esc(item.quantity)+' × '+esc(item.title)+'</li>').join('')+'</ul>'+(phone?'<a href="https://wa.me/55'+phone+'" target="_blank" rel="noopener">Conversar com o cliente</a>':'')+(order.payment_id?'<p>Pagamento Mercado Pago: '+esc(order.payment_id)+'</p>':'')+'</article>';
   }).join('');
  }catch(error){status.textContent=error.message;}finally{button.disabled=false;}
 }
 button.addEventListener('click',load);
 db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){list.replaceChildren();status.textContent=''}else if(event==='SIGNED_IN')setTimeout(load,0)});
 db.auth.getSession().then(({data})=>{if(data.session)setTimeout(load,0)});
})();
