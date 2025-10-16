

// Referencias DOM
const productForm = document.getElementById('productForm');
const productName = document.getElementById('productName');
const productPrice = document.getElementById('productPrice');
const cartList = document.getElementById('cartList');
const clearCartBtn = document.getElementById('clearCart');
const exportJsonBtn = document.getElementById('exportJson');
const totalEl = document.getElementById('total');
const formMessage = document.getElementById('formMessage');

const STORAGE_KEY = 'entregable2_cart';

// Cargo carrito si existe (entrada -> proceso -> salida)
let cart = loadCart();

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}
function loadCart() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

// Renderiza el carrito en el DOM (salida)
function renderCart() {
  cartList.innerHTML = '';
  if (cart.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'No hay productos en el carrito.';
    cartList.appendChild(li);
    totalEl.textContent = 'Total: $0.00';
    return;
  }
  let total = 0;
  cart.forEach((product, index) => {
    const li = document.createElement('li');
    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.innerHTML = `<strong>${escapeHtml(product.name)}</strong> <span>$ ${product.price.toFixed(2)}</span>`;
    const actions = document.createElement('div');
    const delBtn = document.createElement('button');
    delBtn.textContent = 'Eliminar';
    delBtn.addEventListener('click', () => removeProduct(index));
    actions.appendChild(delBtn);
    li.appendChild(meta);
    li.appendChild(actions);
    cartList.appendChild(li);
    total += product.price;
  });
  totalEl.textContent = 'Total: $' + total.toFixed(2);
}

// Añadir producto (validación simple)
function addProduct(event) {
  event.preventDefault();
  const name = productName.value.trim();
  const price = parseFloat(productPrice.value);
  if (!name || isNaN(price) || price < 0) {
    showMessage('Ingrese nombre y precio válido.', 'error');
    return;
  }
  const product = { name, price };
  cart.push(product);
  saveCart();
  renderCart();
  productForm.reset();
  showMessage('Producto agregado.', 'ok');
}

function removeProduct(index) {
  cart.splice(index, 1);
  saveCart();
  renderCart();
  showMessage('Producto eliminado.', 'ok');
}

function clearCart() {
  cart = [];
  saveCart();
  renderCart();
  showMessage('Carrito limpiado.', 'ok');
}

function exportJSON() {
  const dataStr = JSON.stringify(cart, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'carrito.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showMessage('JSON descargado.', 'ok');
}

function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.style.color = type === 'ok' ? 'green' : 'crimson';
  if (type === 'ok') setTimeout(() => (formMessage.textContent = ''), 2000);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Eventos
productForm.addEventListener('submit', addProduct);
clearCartBtn.addEventListener('click', clearCart);
exportJsonBtn.addEventListener('click', exportJSON);

// Inicializar vista
renderCart();