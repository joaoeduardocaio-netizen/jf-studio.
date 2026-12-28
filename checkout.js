'use strict';
(() => {
 const $=s=>document.querySelector(s);
 const actions=$('#orderActions');
 if(!actions||!window.TERNURE_STORE)return;
 const box=document.createElement('section');box.className='checkout-box';
 box.innerHTML='<p class="cart-total"><span>Subtotal dos produtos</span><strong id="checkoutTotal"></strong></p><form id="checkoutForm"><h3>Retirada grátis</h3><p>Confirme pelo WhatsApp o local e o horário de retirada.</p><label for="buyerName">Seu nome</label><input id="buyerName" name="name" autocomplete="name" required minlength="2" maxlength="100"><label for="buyerEmail">E-mail para acompanhar o pedido</label><input id="buyerEmail" name="email" type="email" autocomplete="email" required maxlength="150"><label for="buyerPhone">WhatsApp com DDD</label><input id="buyerPhone" name="phone" type="tel" autocomplete="tel" required maxlength="20" placeholder="(48) 99999-9999"><p class="checkout-privacy">Usaremos estes dados para seu pedido e os enviaremos ao Mercado Pago para a cobrança. Os dados do cartão são informados apenas no Mercado Pago.</p><button id="payOrder" type="submit" class="button primary">Continuar para o Mercado Pago</button></form><p id="checkoutMessage" role="status"></p>';
 actions.before(box);
 let busy=false;
 function update(){
  const summary=window.TERNURE_CART.summarize(window.TERNURE_STORE.getCart(),window.TERNURE_STORE.getProducts());
  box.hidden=!summary.lines.length;$('#checkoutTotal').textContent=window.TERNURE_CART.money(summary.totalCents);
  const enabled=window.TERNURE_CHECKOUT?.enabled===true;
  $('#checkoutForm').hidden=!enabled||!summary.purchasable;
  $('#payOrder').disabled=busy;
  $('#checkoutMessage').textContent=!summary.purchasable?'Seu carrinho contém itens sob consulta. Envie o pedido pelo WhatsApp para combinar valores e entrega.':!enabled?'O pagamento online está sendo preparado. Por enquanto, envie seu pedido pelo WhatsApp.':'';
 }
 document.addEventListener('ternure:cart',update);update();
 async function invoke(name,body){
  const response=await fetch(window.JF_BACKEND.url+'/functions/v1/'+name,{method:'POST',headers:{'Content-Type':'application/json',apikey:window.JF_BACKEND.key},body:JSON.stringify(body),signal:AbortSignal.timeout(25000)});
  const data=await response.json();
  if(!response.ok){const error=Error(data.message||'Não foi possível abrir o pagamento. Tente novamente em instantes.');error.status=response.status;throw error;}
  return data;
 }
 $('#checkoutForm').addEventListener('submit',async event=>{
  event.preventDefault();if(busy)return;
  const items=window.TERNURE_STORE.getCart().map(({id,qty})=>({id,qty}));
  const customer={name:$('#buyerName').value.trim(),email:$('#buyerEmail').value.trim(),phone:$('#buyerPhone').value.replace(/\D/g,'')};
  if(!/^\d{10,11}$/.test(customer.phone)){$('#checkoutMessage').textContent='Informe um WhatsApp válido com DDD.';return;}
  busy=true;update();$('#checkoutMessage').textContent='Preparando seu pagamento…';
  try{
   const fingerprint=JSON.stringify({items,customer});
   let pending;try{pending=JSON.parse(sessionStorage.getItem('ternure-payment-request')||'null')}catch{}
   if(!pending||pending.fingerprint!==fingerprint)pending={fingerprint,requestId:crypto.randomUUID(),accessToken:crypto.randomUUID()};
   sessionStorage.setItem('ternure-payment-request',JSON.stringify(pending));
   const data=await invoke(window.TERNURE_CHECKOUT.functionName,{items,customer,fulfillment:'pickup',requestId:pending.requestId,accessToken:pending.accessToken});
   const target=new URL(data.url);if(target.protocol!=='https:'||!['www.mercadopago.com.br','www.mercadopago.com','sandbox.mercadopago.com.br','sandbox.mercadopago.com'].includes(target.hostname))throw Error('Não foi possível validar o link do pagamento.');
   sessionStorage.setItem('ternure-payment',JSON.stringify({orderId:data.orderId,accessToken:pending.accessToken,items}));
   location.assign(target.href);
  }catch(error){if(error.status===409)sessionStorage.removeItem('ternure-payment-request');busy=false;update();$('#checkoutMessage').textContent=error.name==='TimeoutError'?'O pagamento demorou a responder. Tente novamente; seu carrinho foi mantido.':error.message;}
 });
 async function checkReturn(){
  if(!new URLSearchParams(location.search).has('pagamento'))return;
  let pending;try{pending=JSON.parse(sessionStorage.getItem('ternure-payment')||'null')}catch{}
  if(!pending)return;
  $('#cartDialog').showModal();$('#orderStatus').textContent='Conferindo o pagamento com o Mercado Pago…';
  try{
   const data=await invoke(window.TERNURE_CHECKOUT.statusFunction,pending);
   const labels={approved:'Pagamento confirmado! Combine o horário de retirada pelo WhatsApp.',pending:'Pagamento aguardando confirmação. Seu pedido foi registrado.',in_process:'Pagamento em análise. Seu pedido foi registrado.',rejected:'Pagamento não aprovado. Você pode tentar novamente.',cancelled:'Pagamento cancelado. Seu carrinho foi mantido.',refunded:'Pagamento devolvido.',charged_back:'Pagamento contestado.'};
   $('#orderStatus').textContent=labels[data.status]||'Pagamento ainda não confirmado. Confira novamente em instantes.';
   if(data.status==='approved'){window.TERNURE_STORE.removePurchased(pending.items);sessionStorage.removeItem('ternure-payment');sessionStorage.removeItem('ternure-payment-request');}
  }catch{$('#orderStatus').textContent='Ainda não conseguimos confirmar o pagamento. Confira na sua conta Mercado Pago ou fale conosco.';}
 }
 checkReturn();
})();
