const inventory = [
  { name: 'Adaptador USB-C', category: 'Accesorios' },
  { name: 'Audífonos', category: 'Multimedia' },
  { name: 'Base para laptop', category: 'Accesorios' },
  { name: 'Cámara web', category: 'Multimedia' },
  { name: 'Cable HDMI', category: 'Accesorios' },
  { name: 'Disco externo', category: 'Computación' },
  { name: 'Laptop', category: 'Computación' },
  { name: 'Monitor', category: 'Computación' },
  { name: 'Parlantes', category: 'Multimedia' },
  { name: 'Proyector', category: 'Multimedia' },
  { name: 'Teclado', category: 'Accesorios' },
  { name: 'Televisor', category: 'Multimedia' },
];

const form = document.querySelector('#inventory-form');
const nameInput = document.querySelector('#articulo');
const categoryInput = document.querySelector('#categoria');
const search = document.querySelector('#buscar');
const order = document.querySelector('#orden');
const body = document.querySelector('#inventory-rows');
const previous = document.querySelector('#anterior');
const next = document.querySelector('#siguiente');
const count = document.querySelector('#inventory-count');
const status = document.querySelector('#inventory-status');
const collator = new Intl.Collator('es', { sensitivity: 'base' });
const pageSize = 5;
let page = 1;

function normalize(value) {
  return value.trim().toLocaleLowerCase('es').normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

function renderTable() {
  const term = normalize(search.value);
  const matching = inventory.filter(({ name, category }) => normalize(`${name} ${category}`).includes(term));
  if (order.value !== 'insertion') {
    const key = order.value;
    matching.sort((first, second) => collator.compare(first[key], second[key]));
  }

  const pages = Math.max(1, Math.ceil(matching.length / pageSize));
  page = Math.min(page, pages);
  const start = (page - 1) * pageSize;
  const results = matching.slice(start, start + pageSize);

  const rows = results.map(({ name, category }) => {
    const row = document.createElement('tr');
    row.insertCell().textContent = name;
    row.insertCell().textContent = category;
    return row;
  });
  body.replaceChildren(...rows);
  count.textContent = matching.length === 0
    ? 'No hay artículos que coincidan con la búsqueda.'
    : `${start + 1}–${start + results.length} de ${matching.length} artículos · Página ${page} de ${pages}`;
  previous.disabled = page === 1;
  next.disabled = page === pages;
}

function restartPagination() {
  page = 1;
  renderTable();
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (name.length < 2) {
    status.textContent = 'Escribe un nombre de al menos dos caracteres.';
    nameInput.focus();
    return;
  }

  inventory.push({ name, category: categoryInput.value });
  form.reset();
  search.value = name;
  restartPagination();
  status.textContent = `Agregaste ${name} al inventario.`;
  nameInput.focus();
});

search.addEventListener('input', restartPagination);
order.addEventListener('change', restartPagination);
previous.addEventListener('click', () => {
  page -= 1;
  renderTable();
  if (previous.disabled && !next.disabled) next.focus();
});
next.addEventListener('click', () => {
  page += 1;
  renderTable();
  if (next.disabled && !previous.disabled) previous.focus();
});

form.querySelector('fieldset').disabled = false;
search.disabled = false;
order.disabled = false;
renderTable();
