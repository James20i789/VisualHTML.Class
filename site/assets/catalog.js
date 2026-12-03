import { changeLocal, readLocal, writeLocal } from './storage.js';

const cartKey = 'visualhtml.cart.v1';
const maximum = 99;
const money = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' });
const products = new Map();
const items = document.querySelector('#cart-items');
const empty = document.querySelector('#cart-empty');
const total = document.querySelector('#cart-total');
const clear = document.querySelector('#cart-clear');
const status = document.querySelector('#cart-status');
const heading = document.querySelector('#titulo-carrito');

function price(cents) {
  return money.format(cents / 100);
}

function readCart() {
  const stored = readLocal(cartKey, {});
  const cart = new Map();
  if (stored === null || typeof stored !== 'object') return cart;

  for (const id of products.keys()) {
    const quantity = stored[id];
    if (Number.isInteger(quantity) && quantity > 0 && quantity <= maximum) {
      cart.set(id, quantity);
    }
  }
  return cart;
}

function cartButton(text, action, product, disabled = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button secondary compact';
  button.dataset.action = action;
  button.textContent = text;
  button.setAttribute('aria-label', `${text}: ${product.name}`);
  button.disabled = disabled;
  button.addEventListener('click', () => updateCart(product, action));
  return button;
}

function renderItem(product, quantity) {
  const row = document.createElement('li');
  row.dataset.item = product.id;

  const title = document.createElement('strong');
  title.textContent = product.name;
  const subtotal = document.createElement('span');
  subtotal.textContent = `${quantity} × ${price(product.cents)} = ${price(quantity * product.cents)}`;

  const controls = document.createElement('div');
  controls.className = 'actions';
  controls.append(
    cartButton('Restar uno', 'decrease', product),
    cartButton('Sumar uno', 'increase', product, quantity === maximum),
    cartButton('Quitar', 'remove', product),
  );

  row.append(title, subtotal, controls);
  return row;
}

function renderCart(cart) {
  const previousFocus = document.activeElement;
  const previousItem = previousFocus.closest('[data-item]')?.dataset.item;
  const previousAction = previousFocus.dataset.action;

  let sum = 0;
  const rows = [];
  for (const [id, quantity] of cart) {
    const product = products.get(id);
    sum += quantity * product.cents;
    rows.push(renderItem(product, quantity));
  }

  items.replaceChildren(...rows);
  empty.hidden = cart.size > 0;
  clear.hidden = cart.size === 0;
  total.textContent = `Total: ${price(sum)}`;

  if (previousItem && previousAction) {
    const row = rows.find(candidate => candidate.dataset.item === previousItem);
    const replacement = row?.querySelector(`[data-action="${previousAction}"]:enabled`);
    (replacement ?? row?.querySelector('button:enabled') ?? heading).focus();
  } else if (previousFocus === clear && clear.hidden) {
    heading.focus();
  }
}

async function updateCart(product, action) {
  try {
    const message = await changeLocal(cartKey, () => {
      const cart = readCart();
      if (action === 'clear') {
        writeLocal(cartKey, {});
        return 'Vaciaste el carrito.';
      }

      const previous = cart.get(product.id) ?? 0;
      if (action === 'increase' && previous === maximum) {
        return `El límite es de ${maximum} unidades por producto.`;
      }

      const quantity = action === 'remove' ? 0 : previous + (action === 'increase' ? 1 : -1);
      if (quantity > 0) cart.set(product.id, quantity);
      else cart.delete(product.id);
      writeLocal(cartKey, Object.fromEntries(cart));
      return quantity > 0
        ? `${product.name}: ${quantity} en el carrito.`
        : `${product.name} quedó fuera del carrito.`;
    });
    renderCart(readCart());
    status.textContent = message;
  } catch {
    status.textContent = 'El navegador no pudo actualizar el carrito. Revisa sus permisos de almacenamiento.';
  }
}

for (const card of document.querySelectorAll('[data-product]')) {
  const product = {
    id: card.dataset.product,
    name: card.querySelector('h2').textContent.trim(),
    cents: Number(card.dataset.price),
  };
  products.set(product.id, product);
  card.querySelector('.price').textContent = price(product.cents);
  const add = card.querySelector('[data-add]');
  add.addEventListener('click', () => updateCart(product, 'increase'));
  add.disabled = false;
}

clear.addEventListener('click', () => updateCart(null, 'clear'));
try {
  renderCart(readCart());
} catch {
  status.textContent = 'El navegador no pudo leer el carrito.';
}
window.addEventListener('storage', event => {
  if (event.storageArea === localStorage && (event.key === cartKey || event.key === null)) {
    try {
      renderCart(readCart());
    } catch {
      status.textContent = 'El navegador no pudo leer el carrito.';
    }
  }
});
