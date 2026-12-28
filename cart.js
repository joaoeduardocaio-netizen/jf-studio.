'use strict';
(() => {
 const money=cents=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents/100);
 function summarize(cart,products){
  const lines=cart.map(line=>{const product=products.find(p=>String(p.id)===String(line.id));const valid=product&&!product.demo&&typeof product.price==='number'&&Number.isFinite(product.price)&&product.price>0;return {...line,name:product?.name||line.name,cents:valid?Math.round(product.price*100):null}});
  return {lines,totalCents:lines.reduce((sum,line)=>sum+(line.cents||0)*line.qty,0),purchasable:!!lines.length&&lines.every(line=>line.cents!==null&&line.qty<=20)&&lines.length<=20};
 }
 window.TERNURE_CART={money,summarize};
})();
