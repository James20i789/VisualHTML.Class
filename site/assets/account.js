import { changeLocal, readLocal, writeLocal } from './storage.js';

const profilesKey = 'visualhtml.profiles.v1';
const sessionKey = 'visualhtml.session.v1';
const aliasPattern = /^[a-z0-9_-]{3,24}$/;
const form = document.querySelector('#account-form');
const fieldset = form.querySelector('fieldset');
const input = document.querySelector('#alias');
const status = document.querySelector('#account-status');
const logout = document.querySelector('#logout');

function readProfiles() {
  const stored = readLocal(profilesKey, []);
  if (!Array.isArray(stored)) return new Set();
  return new Set(stored.filter(alias => typeof alias === 'string' && aliasPattern.test(alias)));
}

async function register(alias) {
  return changeLocal(profilesKey, () => {
    const profiles = readProfiles();
    if (profiles.has(alias)) return false;

    profiles.add(alias);
    writeLocal(profilesKey, [...profiles]);
    return true;
  });
}

function renderSession(message = '') {
  const alias = sessionStorage.getItem(sessionKey);
  const active = alias !== null && readProfiles().has(alias);
  if (alias !== null && !active) sessionStorage.removeItem(sessionKey);
  form.hidden = active;
  logout.hidden = !active;
  status.textContent = active ? `Sesión de práctica activa como ${alias}.` : message;
}

function showStorageError() {
  status.textContent = 'El navegador no pudo guardar o leer los datos de la demo. Revisa sus permisos de almacenamiento.';
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const entered = input.value.trim();
  if (!/^[a-z0-9_-]{3,24}$/i.test(entered)) {
    status.textContent = 'Ingresa un alias válido de 3 a 24 letras sin tilde, números, guiones o guiones bajos.';
    input.focus();
    return;
  }

  const alias = entered.toLowerCase();
  fieldset.disabled = true;
  let focusAfterSubmit = input;
  try {
    if (form.dataset.mode === 'register') {
      const created = await register(alias);
      status.textContent = created
        ? `Perfil registrado como ${alias}. Ya puedes entrar en la demo.`
        : 'Ese alias ya está registrado.';
      if (created) {
        form.reset();
        focusAfterSubmit = document.querySelector('#go-to-login');
      }
    } else if (readProfiles().has(alias)) {
      sessionStorage.setItem(sessionKey, alias);
      form.reset();
      renderSession();
      focusAfterSubmit = logout;
    } else {
      status.textContent = 'Ese alias no está registrado en este navegador.';
    }
  } catch {
    showStorageError();
  } finally {
    fieldset.disabled = false;
    focusAfterSubmit.focus();
  }
});

if (logout) {
  logout.addEventListener('click', () => {
    try {
      sessionStorage.removeItem(sessionKey);
      renderSession('Cerraste la sesión de práctica.');
      input.focus();
    } catch {
      showStorageError();
    }
  });

  window.addEventListener('storage', event => {
    if (event.storageArea === localStorage && (event.key === profilesKey || event.key === null)) {
      try {
        renderSession();
      } catch {
        showStorageError();
      }
    }
  });

  try {
    renderSession();
  } catch {
    showStorageError();
  }
}

fieldset.disabled = false;
