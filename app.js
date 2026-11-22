'use strict';

// Demo-only state. Nothing is transmitted or persisted. Use a real backend
// and server-side validation/authorization before accepting real customers.
const products = [
  { id: 'JM-FR-001', name: 'Pastillas de freno', category: 'Frenos', kind: 'Alternativo', vehicle: 'auto', compatible: 'Toyota Corolla · 2014–2019', stock: 'Disponible', icon: 'disc' },
  { id: 'JM-FI-002', name: 'Filtro de aire', category: 'Filtros', kind: 'Alternativo', vehicle: 'auto', compatible: 'Volkswagen Gol 1.6 · 2013–2020', stock: 'Disponible', icon: 'filter' },
  { id: 'JM-KA-003', name: 'Kit de arrastre', category: 'Transmisión', kind: 'Alternativo', vehicle: 'moto', compatible: 'Honda CG 150 · 2010–2015', stock: 'Bajo encargo', icon: 'chain' },
  { id: 'JM-BU-004', name: 'Bujía de encendido', category: 'Encendido', kind: 'Alternativo', vehicle: 'moto', compatible: 'Yamaha YBR 125 · 2010–2019', stock: 'Disponible', icon: 'plug' },
  { id: 'JM-AC-005', name: 'Aceite de motor 5W-30', category: 'Lubricantes', kind: 'Alternativo', vehicle: 'auto', compatible: 'Autos · confirmar norma y viscosidad', stock: 'Disponible', icon: 'oil' },
  { id: 'JM-SU-006', name: 'Amortiguador trasero', category: 'Suspensión', kind: 'Original · ejemplo', vehicle: 'moto', compatible: 'Honda Wave 110 · 2018–2023', stock: 'Bajo encargo', icon: 'spring' }
];
const state = { accounts: new Map(), user: null, orders: [], filter: 'all', pendingOrder: null, sequence: 0 };
const $ = (selector) => document.querySelector(selector);
const byId = (id) => document.getElementById(id);
const maxYear = new Date().getFullYear() + 1;
byId('vehicle-year').max = String(maxYear);
byId('current-year').textContent = String(new Date().getFullYear());

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function icon(name, className = 'icon') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', '#i-' + name);
  svg.append(use);
  return svg;
}
function vehicleLabel(user) {
  return `${user.vehicleType === 'auto' ? 'Auto' : 'Moto'} · ${user.brand} ${user.model} · ${user.year}`;
}
function notice(id, message) {
  const node = byId(id);
  node.textContent = message;
  node.hidden = !message;
}
function openDialog(id) {
  const dialog = byId(id);
  if (!dialog.open) dialog.showModal();
  document.body.classList.add('modal-open');
}
function closeDialog(id) {
  byId(id).close();
}
document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.addEventListener('close', () => {
    if (!$('dialog[open]')) document.body.classList.remove('modal-open');
  });
});
document.querySelectorAll('[data-close]').forEach((button) => {
  button.addEventListener('click', () => closeDialog(button.dataset.close));
});
document.querySelectorAll('.privacy-link').forEach((button) => {
  button.addEventListener('click', () => openDialog('privacy-dialog'));
});
const menuButton = $('.menu-toggle');
function closeMenu() {
  byId('nav-links').classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Abrir menú');
}
menuButton.addEventListener('click', () => {
  const open = byId('nav-links').classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
});
document.querySelectorAll('#nav-links a').forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && byId('nav-links').classList.contains('open')) {
    closeMenu();
    menuButton.focus();
  }
});
window.matchMedia('(min-width: 801px)').addEventListener('change', (event) => {
  if (event.matches) closeMenu();
});
function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
function renderCatalog() {
  const search = normalize(byId('catalog-search').value.trim());
  const visible = products.filter((product) =>
    (state.filter === 'all' || product.vehicle === state.filter) &&
    normalize(`${product.name} ${product.id} ${product.category} ${product.compatible}`).includes(search)
  );
  const fragment = document.createDocumentFragment();
  visible.forEach((product) => {
    const card = el('article', 'product-card');
    const art = el('div', 'product-art');
    art.append(el('span', 'product-kind', product.kind), icon(product.icon, 'part-icon'), el('span', 'product-ref', product.id));
    const body = el('div', 'product-body');
    body.append(el('p', 'product-category', product.category), el('h3', '', product.name), el('p', 'product-compatibility', product.compatible));
    const bottom = el('div', 'product-bottom');
    const button = el('button', 'product-button', 'Solicitar / Encargar');
    button.type = 'button';
    button.setAttribute('aria-label', `Solicitar ${product.name}`);
    button.addEventListener('click', () => requestOrder(product.id));
    bottom.append(el('span', 'stock' + (product.stock === 'Bajo encargo' ? ' order' : ''), product.stock), button);
    body.append(bottom);
    card.append(art, body);
    fragment.append(card);
  });
  byId('product-grid').replaceChildren(fragment);
  byId('catalog-empty').hidden = visible.length > 0;
  byId('catalog-count').textContent = `${visible.length} repuestos de ejemplo encontrados.`;
}
document.querySelectorAll('[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    state.filter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach((tab) => {
      const active = tab === button;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-pressed', String(active));
    });
    renderCatalog();
  });
});
byId('catalog-search').addEventListener('input', renderCatalog);
renderCatalog();
products.forEach((product) => {
  const option = el('option', '', `${product.name} · ${product.id}`);
  option.value = product.id;
  byId('order-product').append(option);
});

// Accessible validation: errors are linked to controls and focus moves to
// the first invalid field. Client-side validation is only a UX aid.
function setFieldError(id, message) {
  const field = byId(id);
  const error = byId(id + '-error');
  if (error) error.textContent = message;
  if (message) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
}
function clearFormErrors(form) {
  form.querySelectorAll('[aria-invalid]').forEach((field) => field.removeAttribute('aria-invalid'));
  form.querySelectorAll('.field-error').forEach((error) => { error.textContent = ''; });
}
function validateRules(rules) {
  let firstInvalid = null;
  rules.forEach(([id, message]) => {
    setFieldError(id, message);
    if (message && !firstInvalid) firstInvalid = byId(id);
  });
  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
}
function value(id) { return byId(id).value.trim(); }
function emailError(id) {
  const field = byId(id);
  return !field.value.trim() ? 'Ingresa tu correo electrónico.' : field.validity.typeMismatch ? 'Ingresa un correo electrónico válido.' : '';
}
document.querySelectorAll('form').forEach((form) => {
  form.addEventListener('input', (event) => {
    const input = event.target;
    if (input.id && input.hasAttribute('aria-invalid')) setFieldError(input.id, '');
  });
});
document.querySelectorAll('[data-password]').forEach((button) => {
  button.addEventListener('click', () => {
    const input = byId(button.dataset.password);
    const showing = input.type === 'password';
    input.type = showing ? 'text' : 'password';
    button.textContent = showing ? 'Ocultar' : 'Ver';
    button.setAttribute('aria-label', `${showing ? 'Ocultar' : 'Mostrar'} ${button.dataset.password === 'password-confirm' ? 'confirmación de contraseña' : 'contraseña'}`);
    button.setAttribute('aria-pressed', String(showing));
  });
});
function resetPasswordVisibility() {
  document.querySelectorAll('[data-password]').forEach((button) => {
    byId(button.dataset.password).type = 'password';
    button.textContent = 'Ver';
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-label', button.dataset.password === 'password-confirm' ? 'Mostrar confirmación de contraseña' : 'Mostrar contraseña');
  });
}
function loading(button, busy, busyText) {
  if (busy) {
    button.dataset.originalLabel = button.textContent.trim();
    button.textContent = busyText;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
  } else {
    button.textContent = button.dataset.originalLabel;
    button.disabled = false;
    button.removeAttribute('aria-busy');
  }
}
async function passwordFingerprint(password, salt) {
  if (!globalThis.crypto || !globalThis.crypto.subtle) throw new Error('SECURE_CONTEXT_REQUIRED');
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const hash = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
const registrationForm = byId('registration-form');
registrationForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (byId('register-submit').disabled) return;
  notice('registration-error', '');
  const password = byId('password').value;
  const year = Number(value('vehicle-year'));
  const email = value('email').toLowerCase();
  const phone = value('phone');
  const valid = validateRules([
    ['full-name', value('full-name').length < 3 ? 'Ingresa tu nombre completo (mínimo 3 caracteres).' : ''],
    ['email', emailError('email') || (state.accounts.has(email) ? 'Esta cuenta ya existe en esta pestaña. Inicia sesión.' : '')],
    ['phone', !/^[+\d\s().-]+$/.test(phone) || phone.replace(/\D/g, '').length < 7 || phone.replace(/\D/g, '').length > 15 ? 'Ingresa un teléfono de 7 a 15 dígitos, con prefijo si corresponde.' : ''],
    ['vehicle-type', value('vehicle-type') ? '' : 'Selecciona auto o moto.'],
    ['vehicle-brand', value('vehicle-brand') ? '' : 'Ingresa la marca.'],
    ['vehicle-model', value('vehicle-model') ? '' : 'Ingresa el modelo.'],
    ['vehicle-year', Number.isInteger(year) && year >= 1950 && year <= maxYear ? '' : `Ingresa un año entre 1950 y ${maxYear}.`],
    ['password', password.length >= 8 && /[A-Za-zÀ-ÿ]/.test(password) && /\d/.test(password) ? '' : 'Usa al menos 8 caracteres, una letra y un número.'],
    ['password-confirm', byId('password-confirm').value === password && password ? '' : 'Las contraseñas deben coincidir.'],
    ['privacy-consent', byId('privacy-consent').checked ? '' : 'Debes leer y aceptar el aviso de privacidad.']
  ]);
  if (!valid) {
    notice('registration-error', 'Revisa los campos indicados antes de continuar.');
    return;
  }
  const user = { name: value('full-name'), email, phone, vehicleType: value('vehicle-type'), brand: value('vehicle-brand'), model: value('vehicle-model'), year };
  const button = byId('register-submit');
  loading(button, true, 'Creando cuenta…');
  try {
    user.salt = crypto.getRandomValues(new Uint8Array(16));
    user.fingerprint = await passwordFingerprint(password, user.salt);
    state.accounts.set(email, user);
    state.user = user;
    registrationForm.reset();
    resetPasswordVisibility();
    renderAccount('¡Cuenta de demostración creada! Ya puedes preparar tus encargos.');
    continuePendingOrder();
  } catch (error) {
    notice('registration-error', error.message === 'SECURE_CONTEXT_REQUIRED' ? 'Abre esta demo desde HTTPS (Netlify) o un servidor local para crear una cuenta de forma segura.' : 'No se pudo crear la cuenta. Revisa que el navegador permita criptografía en HTTPS e inténtalo de nuevo.');
  } finally { loading(button, false); }
});
function renderAccount(message = '') {
  const loggedIn = Boolean(state.user);
  byId('registration-panel').hidden = loggedIn;
  byId('account-panel').hidden = !loggedIn;
  byId('auth-nav').textContent = loggedIn ? 'Mi cuenta' : 'Registrarse / Iniciar sesión';
  if (!loggedIn) return;
  byId('account-name').textContent = `Hola, ${state.user.name}`;
  byId('account-vehicle').textContent = vehicleLabel(state.user);
  notice('account-success', message);
  renderOrders();
  if (message) byId('account-success').focus({ preventScroll: true });
}
function scrollToAccount() {
  byId('registro').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}
function goRegister() {
  if (byId('login-dialog').open) closeDialog('login-dialog');
  scrollToAccount();
  byId('full-name').focus({ preventScroll: true });
}
function startLogin() {
  byId('login-form').reset();
  clearFormErrors(byId('login-form'));
  notice('login-error', '');
  openDialog('login-dialog');
}
byId('auth-nav').addEventListener('click', () => {
  closeMenu();
  if (state.user) scrollToAccount();
  else startLogin();
});
byId('open-login').addEventListener('click', startLogin);
byId('go-register').addEventListener('click', goRegister);
byId('login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = byId('login-submit');
  if (button.disabled) return;
  notice('login-error', '');
  if (!validateRules([
    ['login-email', emailError('login-email')],
    ['login-password', byId('login-password').value ? '' : 'Ingresa tu contraseña.']
  ])) return;
  loading(button, true, 'Comprobando cuenta…');
  try {
    const account = state.accounts.get(value('login-email').toLowerCase());
    const fingerprint = account ? await passwordFingerprint(byId('login-password').value, account.salt) : null;
    if (!account || fingerprint !== account.fingerprint) {
      notice('login-error', 'Correo o contraseña incorrectos. Debes usar una cuenta creada en esta pestaña.');
      byId('login-password').value = '';
      byId('login-password').focus();
      return;
    }
    state.user = account;
    byId('login-form').reset();
    closeDialog('login-dialog');
    renderAccount('¡Bienvenido de nuevo! Tu sesión de demostración está activa.');
    scrollToAccount();
    continuePendingOrder();
  } catch (_) { notice('login-error', 'No se pudo iniciar sesión. Usa HTTPS o un servidor local e inténtalo nuevamente.'); }
  finally { loading(button, false); }
});
byId('logout').addEventListener('click', () => {
  state.user = null;
  state.pendingOrder = null;
  byId('order-form').reset();
  renderAccount();
  notice('registration-notice', 'Sesión cerrada. Puedes volver a iniciar sesión en esta pestaña.');
  byId('open-login').focus({ preventScroll: true });
});

function requestOrder(productId = '') {
  if (!state.user) {
    state.pendingOrder = { productId };
    notice('registration-notice', 'Para encargar este repuesto, crea tu cuenta o inicia sesión. Conservaremos tu selección en esta pestaña.');
    goRegister();
    return;
  }
  openOrder(productId);
}
function continuePendingOrder() {
  if (state.pendingOrder) {
    const { productId } = state.pendingOrder;
    state.pendingOrder = null;
    notice('registration-notice', '');
    openOrder(productId);
  }
}
function openOrder(productId) {
  byId('order-form').reset();
  clearFormErrors(byId('order-form'));
  notice('order-error', '');
  byId('order-form-panel').hidden = false;
  byId('order-success-panel').hidden = true;
  byId('order-product').value = productId;
  const product = products.find((item) => item.id === productId);
  byId('order-piece').value = product ? `${product.name} (${product.id})` : '';
  byId('order-vehicle').textContent = `Vehículo asociado: ${vehicleLabel(state.user)}`;
  updateSummary();
  openDialog('order-dialog');
}
['request-custom', 'custom-order', 'account-order'].forEach((id) => byId(id).addEventListener('click', () => requestOrder()));
byId('order-product').addEventListener('change', () => {
  const product = products.find((item) => item.id === value('order-product'));
  byId('order-piece').value = product ? `${product.name} (${product.id})` : '';
  setFieldError('order-piece', '');
  updateSummary();
});
function updateSummary() {
  byId('summary-piece').textContent = value('order-piece') || 'Por definir';
  byId('summary-quantity').textContent = value('order-quantity') || 'Por definir';
  byId('summary-vehicle').textContent = state.user ? vehicleLabel(state.user) : '';
  byId('summary-notes').textContent = value('order-notes') || 'Sin notas adicionales';
}
byId('order-form').addEventListener('input', updateSummary);
byId('order-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = byId('order-submit');
  if (button.disabled) return;
  notice('order-error', '');
  if (!state.user) {
    notice('order-error', 'Inicia sesión antes de registrar tu solicitud.');
    return;
  }
  const quantity = Number(value('order-quantity'));
  if (!validateRules([
    ['order-piece', value('order-piece') ? '' : 'Selecciona un repuesto o escribe su código o nombre.'],
    ['order-quantity', Number.isInteger(quantity) && quantity >= 1 && quantity <= 99 ? '' : 'Ingresa una cantidad entera entre 1 y 99.']
  ])) {
    notice('order-error', 'Revisa la pieza y la cantidad antes de enviar.');
    return;
  }
  const order = { email: state.user.email, productId: value('order-product'), piece: value('order-piece'), quantity, notes: value('order-notes'), vehicle: vehicleLabel(state.user), date: new Date() };
  loading(button, true, 'Registrando solicitud…');
  try {
    // Deliberate short delay to demonstrate a loading state; not a network call.
    await new Promise((resolve) => setTimeout(resolve, 450));
    order.id = `DEMO-${String(++state.sequence).padStart(4, '0')}`;
    state.orders.unshift(order);
    byId('confirmed-order').replaceChildren(buildOrderRecord(order));
    byId('order-form-panel').hidden = true;
    byId('order-success-panel').hidden = false;
    renderOrders();
    byId('view-orders').focus();
  } catch (_) { notice('order-error', 'No se pudo registrar la solicitud de demo. Inténtalo otra vez.'); }
  finally { loading(button, false); }
});
function buildOrderRecord(order) {
  const article = el('article', 'order-record');
  article.append(el('span', 'record-id', `${order.id} · ${order.date.toLocaleDateString('es', { day: '2-digit', month: 'short', year: 'numeric' })}`), el('h4', '', order.piece));
  article.append(el('p', '', `Cantidad: ${order.quantity} · ${order.vehicle}`));
  if (order.notes) article.append(el('p', '', `Notas: ${order.notes}`));
  article.append(el('span', 'record-state', 'Registrada en demo · No enviada'));
  return article;
}
function renderOrders() {
  const orders = state.user ? state.orders.filter((order) => order.email === state.user.email) : [];
  const fragment = document.createDocumentFragment();
  if (!orders.length) fragment.append(el('p', 'muted', 'Aún no tienes solicitudes. Explora el catálogo o crea un encargo personalizado.'));
  orders.forEach((order) => fragment.append(buildOrderRecord(order)));
  byId('order-list').replaceChildren(fragment);
}
byId('view-orders').addEventListener('click', () => {
  closeDialog('order-dialog');
  scrollToAccount();
  byId('account-order').focus({ preventScroll: true });
});
