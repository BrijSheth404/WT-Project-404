// script.js - shared cart / checkout logic
const STORAGE_KEY = 'fashionhub_cart';
const BUY_NOW_KEY = 'fashionhub_buy_now';
const SHIPPING = 50; // INR

// ---------- Storage helpers ----------
function readCart(){ try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch(e){ return []; } }
function writeCart(cart){ localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); window.dispatchEvent(new Event('storage')); }
function setBuyNow(items){ localStorage.setItem(BUY_NOW_KEY, JSON.stringify(items || [])); }
function getBuyNow(){ try { return JSON.parse(localStorage.getItem(BUY_NOW_KEY) || '[]'); } catch(e){ return []; } }
function clearBuyNow(){ localStorage.removeItem(BUY_NOW_KEY); }

// ---------- Cart helpers ----------
function addToCart(item){
  const cart = readCart();
  const existing = cart.find(i => i.id === item.id && i.size === item.size);
  if(existing){ existing.qty = (existing.qty || 0) + (item.qty || 1); }
  else { cart.push({ ...item, qty: item.qty || 1 }); }
  writeCart(cart);
  updateCartCount();
}
function removeCartIndex(index){
  const cart = readCart(); cart.splice(index,1); writeCart(cart); updateCartCount();
}
function updateCartIndexQty(index, qty){
  const cart = readCart(); if(cart[index]){ cart[index].qty = qty; writeCart(cart); updateCartCount(); }
}
function clearCart(){ writeCart([]); updateCartCount(); }

// ---------- UI helpers ----------
function updateCartCount(){
  const count = readCart().reduce((s,i)=>s + (i.qty||1), 0);
  document.querySelectorAll('[id^="cart-count"]').forEach(el => el.textContent = count);
}
window.addEventListener('storage', updateCartCount);
updateCartCount();

// ---------- Event delegation for add / buy ----------
document.addEventListener('click', (e) => {
  // Add to Cart
  if(e.target.matches('.btn-add')){
    const btn = e.target;
    const card = btn.closest('.card');
    const id = btn.dataset.id;
    const name = btn.dataset.name;
    const price = parseInt(btn.dataset.price || '0', 10);
    const img = btn.dataset.img || '';
    const size = card.querySelector('select') ? card.querySelector('select').value : (btn.dataset.size || 'M');
    const qty = parseInt(card.querySelector('input[type="number"]') ? card.querySelector('input[type="number"]').value : (btn.dataset.qty || '1'), 10) || 1;
    addToCart({ id, name, price, img, size, qty });
    alert(`${name} (Size ${size}) added to cart`);
  }

  // Buy Now -> store item to BUY_NOW_KEY and go to checkout page
  if(e.target.matches('.btn-buy')){
    const btn = e.target;
    const card = btn.closest('.card');
    const id = btn.dataset.id;
    const name = btn.dataset.name;
    const price = parseInt(btn.dataset.price || '0', 10);
    const img = btn.dataset.img || '';
    const size = card.querySelector('select') ? card.querySelector('select').value : (btn.dataset.size || 'M');
    const qty = parseInt(card.querySelector('input[type="number"]') ? card.querySelector('input[type="number"]').value : (btn.dataset.qty || '1'), 10) || 1;
    setBuyNow([{ id, name, price, img, size, qty }]);
    window.location.href = 'checkout.html';
  }
});
