/**
 * Daily Meal - Front End Completo e Integrado
 * Conecta el 100% de los endpoints de la API REST Fastify
 */

// 1. Configuración de URL Base dinámica
const API_BASE = (window.location.origin.includes('localhost') || window.location.origin.includes('127.0.0.1'))
  ? `${window.location.origin}/api/v1`
  : 'http://localhost:3000/api/v1';

// Mapeo de Emojis para Platillos
const EMOJI_MAP = {
  'chilaquiles': { emoji: '🍳', tag: 'DESAYUNOS', bg: '#e8f5e9' },
  'sandwich':    { emoji: '🥪', tag: 'COMIDAS', bg: '#fff3e0' },
  'sándwich':    { emoji: '🥪', tag: 'COMIDAS', bg: '#fff3e0' },
  'torta':       { emoji: '🥖', tag: 'COMIDAS', bg: '#f1f8e9' },
  'cafe':        { emoji: '☕', tag: 'BEBIDAS', bg: '#efebe9' },
  'café':        { emoji: '☕', tag: 'BEBIDAS', bg: '#efebe9' },
  'agua':        { emoji: '🧃', tag: 'BEBIDAS', bg: '#e1f5fe' },
  'galleta':     { emoji: '🍪', tag: 'SNACKS', bg: '#fffde7' },
  'taco':        { emoji: '🌮', tag: 'TAQUERÍA', bg: '#fff8e1' },
  'baguette':    { emoji: '🥖', tag: 'BAGUETTES', bg: '#fbe9e7' },
  'ensalada':    { emoji: '🥗', tag: 'SALUDABLE', bg: '#e8f5e9' },
  'panini':      { emoji: '🥪', tag: 'BAGUETTES', bg: '#fff3e0' }
};

// Estado Global de la Aplicación
let authToken = localStorage.getItem('token') || null;
let currentUser = null;
let storesList = [];
let campusesList = [];
let selectedStoreId = 1;
let categoriesList = [];
let productsList = [];
let cart = [];
let activeCategory = 'ALL';
let searchTerm = '';
let onlyVegetarian = false;

let currentOrder = null;
let pollingInterval = null;
let kdsInterval = null;
let selectedRating = 5;
let inspectedQrToken = null;

// Elementos Principales del DOM
const selectTienda = document.getElementById('select-tienda');
const tituloTienda = document.getElementById('titulo-tienda');
const storeTagStatus = document.getElementById('store-tag-status');
const storeAvgTime = document.getElementById('store-avg-time');
const storeLocationText = document.getElementById('store-location-text');
const storeRatingDisplay = document.getElementById('store-rating-display');
const storeReviewsCount = document.getElementById('store-reviews-count');
const pillsContainer = document.getElementById('pills-container');
const productosGrid = document.getElementById('productos-grid');
const inputBuscar = document.getElementById('input-buscar');
const chkVegetariano = document.getElementById('chk-vegetariano');

const pedidoItemsLista = document.getElementById('pedido-items-lista');
const pedidoTotalMonto = document.getElementById('pedido-total-monto');
const cartCounterBadge = document.getElementById('cart-counter-badge');
const btnConfirmarOrden = document.getElementById('btn-confirmar-orden');
const pickupNotesInput = document.getElementById('pickup-notes');

// Vistas
const vistaMenu = document.getElementById('vista-menu');
const vistaSeguimiento = document.getElementById('vista-seguimiento');
const vistaMisPedidos = document.getElementById('vista-mis-pedidos');
const vistaCocina = document.getElementById('vista-cocina');
const vistaInventario = document.getElementById('vista-inventario');
const vistaMetricas = document.getElementById('vista-metricas');
const vistaAdmin = document.getElementById('vista-admin');

// Botones de Navegación
const navBtnMenu = document.getElementById('nav-btn-menu');
const navBtnPedidos = document.getElementById('nav-btn-pedidos');
const navBtnSeguimiento = document.getElementById('nav-btn-seguimiento');
const navBtnCocina = document.getElementById('nav-btn-cocina');
const navBtnInventario = document.getElementById('nav-btn-inventario');
const navBtnMetricas = document.getElementById('nav-btn-metricas');
const navBtnAdmin = document.getElementById('nav-btn-admin');

// Inicialización
document.addEventListener('DOMContentLoaded', async () => {
  await verificarSesion();
  await cargarCampuses();
  await cargarTiendas();
  configurarEventos();
});

// Helper de peticiones fetch con Token JWT
async function apiFetch(endpoint, options = {}) {
  const headers = options.headers || {};
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }
  if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }
  options.headers = headers;
  const res = await fetch(`${API_BASE}${endpoint}`, options);
  return res.json();
}

// ============================================================
// 1. AUTENTICACIÓN Y GESTIÓN DE ROLES (GET /auth/me, POST /auth/login, POST /auth/register)
// ============================================================
async function verificarSesion() {
  if (authToken) {
    try {
      const data = await apiFetch('/auth/me');
      if (data.success && data.data) {
        currentUser = data.data;
        actualizarUIUsuario();
        return;
      }
    } catch (e) {
      console.warn('Token no válido, se reiniciará la sesión');
    }
  }

  // Si no hay sesión o falló, hacer login por defecto como Alumno (Diego Campos)
  await loginRapido('diego.campos@alumnos.unam.mx');
}

window.loginRapido = async function(email) {
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'DailyMeal2026!' })
    });
    const data = await res.json();
    if (data.success && data.data) {
      authToken = data.data.token;
      currentUser = data.data.user;
      localStorage.setItem('token', authToken);
      actualizarUIUsuario();

      // Si el usuario es dueño o staff de una tienda, seleccionar su tienda automáticamente
      if (currentUser.store && currentUser.store.id) {
        selectedStoreId = currentUser.store.id;
        if (selectTienda) selectTienda.value = String(selectedStoreId);
      }

      cerrarModal('modal-user-session');
      await recargarVistaActiva();
    } else {
      alert(`Error al iniciar sesión: ${data.message}`);
    }
  } catch (err) {
    console.error('Error de conexión en login:', err);
  }
};

window.submitLogin = async function() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data.success && data.data) {
      authToken = data.data.token;
      currentUser = data.data.user;
      localStorage.setItem('token', authToken);
      actualizarUIUsuario();
      cerrarModal('modal-user-session');
      await recargarVistaActiva();
    } else {
      alert(`Error: ${data.message}`);
    }
  } catch (e) {
    alert('Error al conectar con el servidor.');
  }
};

window.submitRegister = async function() {
  const payload = {
    name: document.getElementById('reg-name').value.trim(),
    email: document.getElementById('reg-email').value.trim(),
    password: document.getElementById('reg-password').value,
    campus_id: Number(document.getElementById('reg-campus').value),
    phone: document.getElementById('reg-phone').value.trim() || undefined,
    student_or_staff_id: document.getElementById('reg-matricula').value.trim() || undefined
  };

  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.success && data.data) {
      authToken = data.data.token;
      currentUser = data.data.user;
      localStorage.setItem('token', authToken);
      actualizarUIUsuario();
      cerrarModal('modal-user-session');
      alert('¡Cuenta creada exitosamente! Bienvenido a Daily Meal.');
      await recargarVistaActiva();
    } else {
      alert(`No se pudo registrar: ${data.message}`);
    }
  } catch (e) {
    alert('Error al conectar con el servidor.');
  }
};

function actualizarUIUsuario() {
  if (!currentUser) return;

  const initials = currentUser.name.split(' ').map(n => n[0]).slice(0, 2).join('');
  document.getElementById('user-avatar-btn').textContent = initials || 'DM';
  document.getElementById('user-role-text').textContent = currentUser.role;
  document.getElementById('user-name-text').textContent = currentUser.name.split(' ')[0];

  // Datos en modal de sesión
  document.getElementById('modal-curr-avatar').textContent = initials;
  document.getElementById('modal-curr-name').textContent = currentUser.name;
  document.getElementById('modal-curr-email').textContent = currentUser.email;
  const roleTag = document.getElementById('modal-curr-role');
  roleTag.textContent = currentUser.role;
  roleTag.className = `role-badge-tag role-${currentUser.role}`;
  document.getElementById('modal-curr-campus').textContent = currentUser.campus_name || (currentUser.campus_id ? `Campus #${currentUser.campus_id}` : 'Global');

  // Control de pestañas según permisos
  const role = currentUser.role;
  const isStaffOrOwner = (role === 'STORE_OWNER' || role === 'STORE_STAFF' || role === 'SUPER_ADMIN' || role === 'CAMPUS_ADMIN');
  const isAdmin = (role === 'CAMPUS_ADMIN' || role === 'SUPER_ADMIN');

  navBtnCocina.style.display = isStaffOrOwner ? 'inline-block' : 'none';
  navBtnInventario.style.display = isStaffOrOwner ? 'inline-block' : 'none';
  navBtnMetricas.style.display = isStaffOrOwner ? 'inline-block' : 'none';
  navBtnAdmin.style.display = isAdmin ? 'inline-block' : 'none';
}

// ============================================================
// 2. NAVEGACIÓN ENTRE VISTAS
// ============================================================
function cambiarVista(vistaId) {
  [vistaMenu, vistaSeguimiento, vistaMisPedidos, vistaCocina, vistaInventario, vistaMetricas, vistaAdmin]
    .forEach(v => v.classList.add('hidden'));

  [navBtnMenu, navBtnPedidos, navBtnSeguimiento, navBtnCocina, navBtnInventario, navBtnMetricas, navBtnAdmin]
    .forEach(btn => btn.classList.remove('active'));

  if (kdsInterval) clearInterval(kdsInterval);

  if (vistaId === 'menu') {
    vistaMenu.classList.remove('hidden');
    navBtnMenu.classList.add('active');
  } else if (vistaId === 'seguimiento') {
    vistaSeguimiento.classList.remove('hidden');
    navBtnSeguimiento.classList.add('active');
  } else if (vistaId === 'pedidos') {
    vistaMisPedidos.classList.remove('hidden');
    navBtnPedidos.classList.add('active');
    cargarMisPedidos();
  } else if (vistaId === 'cocina') {
    vistaCocina.classList.remove('hidden');
    navBtnCocina.classList.add('active');
    cargarKds();
    kdsInterval = setInterval(cargarKds, 5000);
  } else if (vistaId === 'inventario') {
    vistaInventario.classList.remove('hidden');
    navBtnInventario.classList.add('active');
    cargarInventario();
  } else if (vistaId === 'metricas') {
    vistaMetricas.classList.remove('hidden');
    navBtnMetricas.classList.add('active');
    cargarMetricas();
  } else if (vistaId === 'admin') {
    vistaAdmin.classList.remove('hidden');
    navBtnAdmin.classList.add('active');
    cargarAdmin();
  }
}

async function recargarVistaActiva() {
  if (!vistaCocina.classList.contains('hidden')) {
    await cargarKds();
  } else if (!vistaInventario.classList.contains('hidden')) {
    await cargarInventario();
  } else if (!vistaMetricas.classList.contains('hidden')) {
    await cargarMetricas();
  } else if (!vistaAdmin.classList.contains('hidden')) {
    await cargarAdmin();
  } else if (!vistaMisPedidos.classList.contains('hidden')) {
    await cargarMisPedidos();
  } else {
    await cambiarTienda(selectedStoreId);
  }
}

// ============================================================
// 3. TIENDAS Y CAMPUSES (GET /stores, GET /campuses)
// ============================================================
async function cargarCampuses() {
  try {
    const data = await apiFetch('/campuses');
    if (data.success && data.data) {
      campusesList = data.data;
      const optionsHtml = campusesList.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
      const regCampus = document.getElementById('reg-campus');
      if (regCampus) regCampus.innerHTML = optionsHtml;
      const nuCampus = document.getElementById('nu-campus');
      if (nuCampus) nuCampus.innerHTML = `<option value="">(Sin campus asignado)</option>` + optionsHtml;
      const storeCampus = document.getElementById('store-new-campus');
      if (storeCampus) storeCampus.innerHTML = optionsHtml;
    }
  } catch (e) {
    console.warn('Error al cargar campuses:', e);
  }
}

async function cargarTiendas() {
  try {
    const data = await apiFetch('/stores');
    if (data.success && data.data.length > 0) {
      storesList = data.data;
      selectTienda.innerHTML = storesList.map(s => `
        <option value="${s.id}" ${s.id === selectedStoreId ? 'selected' : ''}>
          ${s.name} ${s.is_open ? '🟢' : '🔴 (Cerrada)'}
        </option>
      `).join('');

      document.querySelector('.status-dot').classList.add('online');
      document.getElementById('status-text').textContent = 'Backend Conectado';
      actualizarInfoTienda();
      await cambiarTienda(selectedStoreId);
    }
  } catch (error) {
    console.warn('Modo local / fallback:', error);
    document.getElementById('status-text').textContent = 'Error Conexión';
  }
}

function actualizarInfoTienda() {
  const tienda = storesList.find(s => s.id === Number(selectedStoreId));
  if (!tienda) return;

  tituloTienda.textContent = tienda.name;
  storeAvgTime.textContent = `${tienda.prep_time_avg_minutes || 10} min`;
  storeLocationText.textContent = tienda.location_details || 'Campus';
  storeRatingDisplay.textContent = tienda.average_rating ? Number(tienda.average_rating).toFixed(1) : '4.8';
  storeReviewsCount.textContent = tienda.total_reviews || 0;

  if (tienda.is_open) {
    storeTagStatus.textContent = 'Abierto';
    storeTagStatus.className = 'store-tag';
  } else {
    storeTagStatus.textContent = 'Cerrado';
    storeTagStatus.className = 'store-tag closed';
  }

  // En cocina
  const kdsStoreName = document.getElementById('kds-store-name');
  if (kdsStoreName) kdsStoreName.textContent = tienda.name;
}

async function cambiarTienda(storeId) {
  selectedStoreId = Number(storeId);
  cart = [];
  actualizarCarritoUI();
  actualizarInfoTienda();
  await cargarCategorias(storeId);
  await cargarProductos(storeId);
}

// ============================================================
// 4. CATEGORÍAS Y PRODUCTOS (GET /categories, GET /products)
// ============================================================
async function cargarCategorias(storeId) {
  try {
    const data = await apiFetch(`/categories?store_id=${storeId}`);
    if (data.success && data.data.length > 0) {
      categoriesList = data.data;
      pillsContainer.innerHTML = `
        <button class="pill active" data-category="ALL">Todo</button>
        ${categoriesList.map(c => `<button class="pill" data-category="${c.id}">${c.name}</button>`).join('')}
      `;
    } else {
      categoriesList = [];
      pillsContainer.innerHTML = `<button class="pill active" data-category="ALL">Todo</button>`;
    }
  } catch (e) {
    pillsContainer.innerHTML = `<button class="pill active" data-category="ALL">Todo</button>`;
  }
}

async function cargarProductos(storeId) {
  try {
    const data = await apiFetch(`/products?store_id=${storeId}`);
    if (data.success) {
      productsList = data.data;
      renderizarProductos();
    }
  } catch (e) {
    console.error('Error al cargar productos:', e);
  }
}

function getVisualMetadata(name) {
  const norm = name.toLowerCase();
  for (const k in EMOJI_MAP) {
    if (norm.includes(k)) return EMOJI_MAP[k];
  }
  return { emoji: '🍽️', tag: 'COMIDA', bg: '#f4f5f7' };
}

function renderizarProductos() {
  const filtrados = productsList.filter(prod => {
    const matchCat = (activeCategory === 'ALL') || (String(prod.category_id) === String(activeCategory));
    const matchText = (prod.name + ' ' + (prod.description || '')).toLowerCase().includes(searchTerm.toLowerCase());
    const matchVeg = !onlyVegetarian || prod.is_vegetarian;
    return matchCat && matchText && matchVeg;
  });

  if (filtrados.length === 0) {
    productosGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #5e6c84;">
        <p style="font-weight: 700;">No hay platillos disponibles con los filtros actuales.</p>
        <small>Intenta cambiar de categoría o quitar el filtro vegetariano.</small>
      </div>`;
    return;
  }

  productosGrid.innerHTML = filtrados.map(prod => {
    const meta = getVisualMetadata(prod.name);
    const agotado = !prod.is_available || prod.stock_quantity <= 0;
    return `
      <div class="producto-card ${agotado ? 'agotado' : ''}">
        <div class="producto-visual" style="background-color: ${meta.bg};">
          <span class="tag-badge">${meta.tag}</span>
          ${prod.is_vegetarian ? '<span class="tag-veg">VEG 🌱</span>' : ''}
          <span class="emoji-display">${meta.emoji}</span>
        </div>
        <h4>${prod.name}</h4>
        <p>${prod.description || ''}</p>
        <div style="font-size: 0.76rem; color: #5e6c84; margin-bottom: 8px;">
          ⏱️ ${prod.prep_time_minutes || 10} min · Stock: ${prod.stock_quantity}
        </div>
        <div class="producto-pie">
          <span class="producto-precio">$${prod.price}</span>
          <button class="btn-sumar" onclick="agregarAlCarrito(${prod.id})" ${agotado ? 'disabled' : ''} title="${agotado ? 'Agotado' : 'Agregar'}">
            ${agotado ? '✕' : '+'}
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// ============================================================
// 5. CARRITO Y CREACIÓN DE PEDIDO (POST /orders)
// ============================================================
window.agregarAlCarrito = function(productId) {
  const prod = productsList.find(p => p.id === productId);
  if (!prod) return;

  const item = cart.find(i => i.id === productId);
  if (item) {
    if (item.quantity < prod.stock_quantity) {
      item.quantity += 1;
    } else {
      alert(`Solo hay ${prod.stock_quantity} unidades disponibles.`);
    }
  } else {
    cart.push({ ...prod, quantity: 1, notes: '' });
  }
  actualizarCarritoUI();
};

window.restarDelCarrito = function(productId) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;

  if (item.quantity > 1) {
    item.quantity -= 1;
  } else {
    cart = cart.filter(i => i.id !== productId);
  }
  actualizarCarritoUI();
};

function actualizarCarritoUI() {
  const totalCantidad = cart.reduce((acc, i) => acc + i.quantity, 0);
  const totalMonto = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0);

  cartCounterBadge.textContent = `${totalCantidad} productos`;
  pedidoTotalMonto.textContent = `$${totalMonto}`;

  const mobileBarText = document.getElementById('mobile-bar-text');
  if (mobileBarText) mobileBarText.textContent = `Ver pedido · ${totalCantidad} productos · $${totalMonto}`;

  const filaHtml = (item) => `
    <div class="item-carrito-fila">
      <div class="item-carrito-datos">
        <span><strong>${item.quantity}x</strong> ${item.name}</span>
        <div class="controles-qty">
          <button class="btn-qty" onclick="restarDelCarrito(${item.id})">-</button>
          <button class="btn-qty" onclick="agregarAlCarrito(${item.id})">+</button>
        </div>
      </div>
      <span class="item-carrito-precio">$${item.price * item.quantity}</span>
    </div>
  `;

  if (cart.length === 0) {
    pedidoItemsLista.innerHTML = `<p class="pedido-vacio">Aún no has agregado productos a tu orden.</p>`;
    btnConfirmarOrden.disabled = true;
  } else {
    pedidoItemsLista.innerHTML = cart.map(filaHtml).join('');
    btnConfirmarOrden.disabled = false;
  }
}

async function confirmarPedido() {
  if (cart.length === 0) return;

  const notas = pickupNotesInput.value.trim() || 'Recojo en receso escolar';
  const payload = {
    store_id: selectedStoreId,
    pickup_notes: notas,
    items: cart.map(i => ({ product_id: i.id, quantity: i.quantity, special_instructions: '' }))
  };

  try {
    const data = await apiFetch('/orders', {
      method: 'POST',
      body: payload
    });

    if (data.success && data.data) {
      currentOrder = data.data;
      mostrarSeguimiento(currentOrder);
      await cargarQRReal(currentOrder.id);
    } else {
      alert(`No se pudo crear el pedido: ${data.message}`);
    }
  } catch (error) {
    alert('Error al conectar con la cafetería.');
  }
}

// ============================================================
// 6. SEGUIMIENTO EN VIVO Y QR REAL (GET /orders/:id, GET /orders/:id/qr, POST /orders/:id/cancel)
// ============================================================
async function cargarQRReal(orderId) {
  const qrBox = document.getElementById('qr-render-box');
  try {
    const data = await apiFetch(`/orders/${orderId}/qr`);
    if (data.success && data.data) {
      if (data.data.qr_data_url) {
        qrBox.innerHTML = `<img src="${data.data.qr_data_url}" alt="QR Pedido">`;
      } else if (data.data.qr_svg) {
        qrBox.innerHTML = data.data.qr_svg;
      }
    }
  } catch (e) {
    qrBox.innerHTML = `<small>QR Token DM Oficial</small>`;
  }
}

function mostrarSeguimiento(orden) {
  currentOrder = orden;
  cambiarVista('seguimiento');
  navBtnSeguimiento.classList.remove('hidden');

  document.getElementById('order-badge').textContent = `Pedido #${orden.order_number}`;
  document.getElementById('order-subtitle').textContent = `Estará listo en aprox. ${orden.remaining_minutes || 8} minutos.`;
  document.getElementById('token-display').textContent = `Token: ${orden.qr_token || '---'}`;
  document.getElementById('tracking-total-display').textContent = `$${orden.total_amount}`;

  const items = orden.items || cart;
  document.getElementById('tracking-items-list').innerHTML = items.map(it => `
    <div class="item-carrito-fila">
      <span><strong>${it.quantity || 1}x</strong> ${it.product_name || it.name}</span>
      <span class="item-carrito-precio">$${(it.unit_price || it.price) * (it.quantity || 1)}</span>
    </div>
  `).join('');

  actualizarEstadoUI(orden.status);

  // Vaciar carrito
  cart = [];
  actualizarCarritoUI();

  if (orden.id) {
    iniciarPolling(orden.id);
  }
}

function actualizarEstadoUI(status) {
  const stepPreparando = document.getElementById('step-preparando');
  const stepListo = document.getElementById('step-listo');
  const connector1 = document.getElementById('connector-1');
  const connector2 = document.getElementById('connector-2');
  const title = document.getElementById('order-title');
  const btnCancelar = document.getElementById('btn-cancelar-orden');
  const btnCalificar = document.getElementById('btn-calificar-orden');

  if (status === 'PENDING') {
    btnCancelar.classList.remove('hidden');
    btnCalificar.classList.add('hidden');
    title.textContent = 'Tu pedido ha sido recibido por la lonchería';
    connector1.classList.remove('activo');
    connector2.classList.remove('activo');
  } else if (status === 'ACCEPTED' || status === 'PREPARING') {
    btnCancelar.classList.add('hidden');
    btnCalificar.classList.add('hidden');
    title.textContent = 'Tu pedido se está preparando en cocina';
    connector1.classList.add('activo');
    connector2.classList.remove('activo');
    stepPreparando.innerHTML = `<div class="circulo-paso en-proceso"><div class="pulso-anillo"></div></div><span class="label-paso">Preparando</span>`;
  } else if (status === 'READY_FOR_PICKUP') {
    btnCancelar.classList.add('hidden');
    btnCalificar.classList.add('hidden');
    title.textContent = '¡Tu pedido está listo para recoger en ventanilla!';
    connector1.classList.add('activo');
    connector2.classList.add('activo');
    stepListo.innerHTML = `<div class="circulo-paso en-proceso"><div class="pulso-anillo"></div></div><span class="label-paso">Listo</span>`;
  } else if (status === 'COMPLETED') {
    btnCancelar.classList.add('hidden');
    btnCalificar.classList.remove('hidden');
    title.textContent = 'Pedido entregado. ¡Buen provecho!';
    connector1.classList.add('activo');
    connector2.classList.add('activo');
    stepListo.innerHTML = `<div class="circulo-paso completado"><div class="punto-verde"></div></div><span class="label-paso">Entregado</span>`;
  } else if (status === 'CANCELLED') {
    btnCancelar.classList.add('hidden');
    title.textContent = 'Este pedido fue cancelado';
  }
}

function iniciarPolling(orderId) {
  if (pollingInterval) clearInterval(pollingInterval);
  pollingInterval = setInterval(async () => {
    try {
      const data = await apiFetch(`/orders/${orderId}`);
      if (data.success && data.data) {
        actualizarEstadoUI(data.data.status);
        if (data.data.status === 'COMPLETED' || data.data.status === 'CANCELLED') {
          clearInterval(pollingInterval);
        }
      }
    } catch (e) {}
  }, 4000);
}

async function cancelarPedido() {
  if (!currentOrder || !confirm('¿Estás seguro de cancelar tu orden anticipada?')) return;
  try {
    const data = await apiFetch(`/orders/${currentOrder.id}/cancel`, {
      method: 'POST',
      body: { reason: 'Cancelado por el alumno desde la interfaz' }
    });
    if (data.success) {
      alert('Pedido cancelado exitosamente.');
      actualizarEstadoUI('CANCELLED');
    } else {
      alert(`No se pudo cancelar: ${data.message}`);
    }
  } catch (e) {
    alert('Error al solicitar la cancelación.');
  }
}

// ============================================================
// 7. HISTORIAL "MIS PEDIDOS" (GET /orders)
// ============================================================
async function cargarMisPedidos() {
  const lista = document.getElementById('lista-mis-pedidos');
  lista.innerHTML = `<p class="cargando-texto">Cargando tus órdenes...</p>`;

  try {
    const data = await apiFetch('/orders');
    if (data.success && data.data.length > 0) {
      lista.innerHTML = data.data.map(ord => `
        <div class="pedido-hist-card">
          <div class="pedido-hist-info">
            <span class="status-badge ${ord.status}">${ord.status}</span>
            <h4>${ord.store_name || 'Lonchería'}</h4>
            <div class="pedido-hist-meta">
              Folio: <strong>${ord.order_number}</strong> · ${ord.total_items_count || 1} producto(s) · <strong>$${ord.total_amount}</strong>
            </div>
            <small style="color: var(--text-muted); font-size: 0.75rem;">Fecha: ${new Date(ord.created_at).toLocaleString()}</small>
          </div>
          <button class="btn-ver-ticket" onclick="abrirTicket(${ord.id})">Ver ticket / QR</button>
        </div>
      `).join('');
    } else {
      lista.innerHTML = `<p style="color:#5e6c84; text-align:center; padding:30px;">Aún no tienes pedidos registrados.</p>`;
    }
  } catch (e) {
    lista.innerHTML = `<p style="color:var(--danger); text-align:center;">Error al cargar tus pedidos.</p>`;
  }
}

window.abrirTicket = async function(orderId) {
  try {
    const data = await apiFetch(`/orders/${orderId}`);
    if (data.success && data.data) {
      mostrarSeguimiento(data.data);
      await cargarQRReal(orderId);
    }
  } catch (e) {
    alert('No se pudo abrir el ticket.');
  }
};

// ============================================================
// 8. VISTA COCINA (KDS) & VENTANILLA QR (PATCH /orders/:id/status, POST /qr/inspect, POST /qr/redeem)
// ============================================================
async function cargarKds() {
  const container = document.getElementById('kds-orders-container');
  const countBadge = document.getElementById('kds-count');

  try {
    const data = await apiFetch(`/orders?store_id=${selectedStoreId}&activeOnly=true`);
    if (data.success && data.data) {
      const orders = data.data;
      countBadge.textContent = orders.length;

      if (orders.length === 0) {
        container.innerHTML = `
          <div style="grid-column: 1/-1; text-align: center; padding: 40px; background: white; border-radius: 12px; border: 1px solid var(--border-light);">
            <p style="font-weight: 700; color: #5e6c84;">No hay comandas pendientes en cocina para esta lonchería 🎉</p>
          </div>`;
        return;
      }

      container.innerHTML = orders.map(ord => {
        let actionBtnHtml = '';
        if (ord.status === 'PENDING') {
          actionBtnHtml = `
            <button class="btn-advance-status" onclick="avanzarEstadoOrden(${ord.id}, 'ACCEPTED')">✓ Aceptar Comanda</button>
            <button class="btn-danger-action" onclick="rechazarOrden(${ord.id})">✕ Rechazar</button>
          `;
        } else if (ord.status === 'ACCEPTED') {
          actionBtnHtml = `
            <button class="btn-advance-status" onclick="avanzarEstadoOrden(${ord.id}, 'PREPARING')">🍳 Iniciar Preparación</button>
            <button class="btn-danger-action" onclick="rechazarOrden(${ord.id})">✕ Cancelar</button>
          `;
        } else if (ord.status === 'PREPARING') {
          actionBtnHtml = `
            <button class="btn-advance-status" style="background-color: #36b37e;" onclick="avanzarEstadoOrden(${ord.id}, 'READY_FOR_PICKUP')">🔔 Listo para recoger</button>
            <button class="btn-danger-action" onclick="rechazarOrden(${ord.id})">✕ Cancelar</button>
          `;
        } else if (ord.status === 'READY_FOR_PICKUP') {
          actionBtnHtml = `
            <div style="text-align: center; width: 100%; font-weight: 800; color: #006644; font-size: 0.85rem;">
              📦 Esperando canje en ventanilla
            </div>
          `;
        }

        return `
          <div class="kds-card status-${ord.status}">
            <div class="kds-header">
              <span class="kds-order-number">#${ord.order_number}</span>
              <span class="status-badge ${ord.status}">${ord.status}</span>
            </div>
            <div class="kds-customer-info">
              <div class="kds-customer-name">👤 ${ord.consumer_name}</div>
              <div class="kds-time">⏱️ Creado: ${new Date(ord.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
            </div>
            <div class="kds-total-row">
              <span>Total a cobrar</span>
              <span>$${ord.total_amount}</span>
            </div>
            <div style="font-size: 0.75rem; color: #5e6c84; margin-bottom: 10px;">Token QR: <code>${ord.qr_token}</code></div>
            <div class="kds-actions">
              ${actionBtnHtml}
            </div>
          </div>
        `;
      }).join('');
    }
  } catch (err) {
    container.innerHTML = `<p style="color:var(--danger);">Error al cargar comandas de cocina.</p>`;
  }
}

window.avanzarEstadoOrden = async function(orderId, nextStatus) {
  try {
    const data = await apiFetch(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: { status: nextStatus, note: `Avanzado por cocina a ${nextStatus}` }
    });
    if (data.success) {
      await cargarKds();
    } else {
      alert(`No se pudo actualizar el estado: ${data.message}`);
    }
  } catch (e) {
    alert('Error al comunicarse con el servidor.');
  }
};

window.rechazarOrden = async function(orderId) {
  const reason = prompt('Motivo de rechazo / cancelación:') || 'Cancelado por cocina';
  try {
    const data = await apiFetch(`/orders/${orderId}/cancel`, {
      method: 'POST',
      body: { reason }
    });
    if (data.success) {
      await cargarKds();
    } else {
      alert(`Error: ${data.message}`);
    }
  } catch (e) {
    alert('Error al comunicarse con el servidor.');
  }
};

let inspectedOrder = null;

// Escáner de Ventanilla QR (POST /qr/inspect, POST /qr/redeem)
async function inspeccionarQr() {
  const token = document.getElementById('input-qr-token').value.trim();
  if (!token) return alert('Por favor ingresa un token QR.');

  try {
    const data = await apiFetch('/qr/inspect', {
      method: 'POST',
      body: { qr_token: token }
    });

    if (data.success && data.data) {
      const order = data.data;
      inspectedOrder = order;
      inspectedQrToken = order.qr_token;
      const preview = document.getElementById('qr-preview-box');
      preview.classList.remove('hidden');

      document.getElementById('qr-prev-order').textContent = `#${order.order_number}`;
      document.getElementById('qr-prev-status').textContent = order.status;
      document.getElementById('qr-prev-status').className = `qr-inspect-status status-badge ${order.status}`;
      document.getElementById('qr-prev-consumer').textContent = `${order.consumer_name} (${order.student_or_staff_id || 'Estudiante'})`;
      document.getElementById('qr-prev-total').textContent = `$${order.total_amount}`;

      document.getElementById('qr-prev-items').innerHTML = (order.items || []).map(i => `
        <div>• <strong>${i.quantity}x</strong> ${i.product_name} ($${i.subtotal})</div>
      `).join('');
    } else {
      alert(`Token no válido o no encontrado: ${data.message}`);
    }
  } catch (e) {
    alert('Error al inspeccionar token QR.');
  }
}

async function canjearQr() {
  if (!inspectedQrToken) return;
  try {
    // Si la orden aún estaba en PENDING, aceptarla primero
    if (inspectedOrder && inspectedOrder.status === 'PENDING') {
      await apiFetch(`/orders/${inspectedOrder.id}/status`, {
        method: 'PATCH',
        body: { status: 'ACCEPTED', note: 'Aceptado en ventanilla para entrega' }
      });
    }

    const data = await apiFetch('/qr/redeem', {
      method: 'POST',
      body: { qr_token: inspectedQrToken, store_id: selectedStoreId }
    });

    if (data.success) {
      alert('¡Pedido validado y entregado con éxito!');
      document.getElementById('input-qr-token').value = '';
      document.getElementById('qr-preview-box').classList.add('hidden');
      inspectedQrToken = null;
      inspectedOrder = null;
      await cargarKds();
    } else {
      alert(`No se pudo canjear el pedido: ${data.message}`);
    }
  } catch (e) {
    alert('Error al validar la entrega.');
  }
}

// ============================================================
// 9. GESTIÓN DE INVENTARIO Y CATÁLOGO (CRUD Products, Categories, Staff, Store Status)
// ============================================================
async function cargarInventario() {
  const store = storesList.find(s => s.id === selectedStoreId);
  if (store) {
    document.getElementById('inv-store-name').textContent = store.name;
    document.getElementById('inv-store-schedule').textContent = `Horario: ${store.opening_time} - ${store.closing_time} | Prep. prom: ${store.prep_time_avg_minutes} min`;
    const btnStatus = document.getElementById('btn-toggle-store-status');
    if (store.is_open) {
      btnStatus.textContent = '🟢 Abierta al público';
      btnStatus.className = 'availability-pill active';
    } else {
      btnStatus.textContent = '🔴 Tienda Cerrada';
      btnStatus.className = 'availability-pill inactive';
    }
  }

  await cargarTablaProductos();
  await cargarTablaCategorias();
  await cargarTablaStaff();
}

window.toggleStoreOpenStatus = async function() {
  const store = storesList.find(s => s.id === selectedStoreId);
  if (!store) return;
  const newStatus = store.is_open ? 0 : 1;

  try {
    const data = await apiFetch(`/stores/${selectedStoreId}/status`, {
      method: 'PATCH',
      body: { is_open: newStatus }
    });
    if (data.success) {
      store.is_open = Boolean(newStatus);
      actualizarInfoTienda();
      await cargarInventario();
    } else {
      alert(`No se pudo cambiar el estado: ${data.message}`);
    }
  } catch (e) {
    alert('Error de conexión.');
  }
};

async function cargarTablaProductos() {
  const tbody = document.getElementById('tabla-productos-body');
  try {
    const data = await apiFetch(`/products?store_id=${selectedStoreId}`);
    if (data.success && data.data) {
      const prods = data.data;
      if (prods.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center;">No hay productos registrados en esta lonchería.</td></tr>`;
        return;
      }

      tbody.innerHTML = prods.map(p => `
        <tr>
          <td>
            <strong>${p.name}</strong>
            ${p.is_vegetarian ? '<span class="tag-veg" style="margin-left: 6px;">VEG 🌱</span>' : ''}
            <div style="font-size: 0.75rem; color: #5e6c84;">${p.description || ''}</div>
          </td>
          <td>${p.category_name || `Cat #${p.category_id}`}</td>
          <td><strong>$${p.price}</strong></td>
          <td>
            <div class="stock-adjust-group">
              <button class="btn-stock-quick" onclick="ajustarStock(${p.id}, ${p.stock_quantity - 1})">-</button>
              <span class="stock-number-pill ${p.stock_quantity <= 5 ? 'low' : ''}">${p.stock_quantity}</span>
              <button class="btn-stock-quick" onclick="ajustarStock(${p.id}, ${p.stock_quantity + 1})">+</button>
              <button class="btn-stock-quick" style="width: auto; padding: 0 6px;" onclick="ajustarStock(${p.id}, ${p.stock_quantity + 10})">+10</button>
            </div>
          </td>
          <td>
            <span class="availability-pill ${p.is_available ? 'active' : 'inactive'}" onclick="toggleDisponibilidad(${p.id}, ${p.is_available ? 0 : 1})">
              ${p.is_available ? '🟢 Disponible' : '🔴 Agotado'}
            </span>
          </td>
          <td>${p.prep_time_minutes || 10} min</td>
          <td style="text-align: right;">
            <button class="btn-secondary-action" style="padding: 4px 8px; font-size: 0.78rem;" onclick="abrirEditarProducto(${p.id})">✏️</button>
            <button class="btn-danger-action" style="padding: 4px 8px; font-size: 0.78rem;" onclick="eliminarProducto(${p.id})">🗑️</button>
          </td>
        </tr>
      `).join('');
    }
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="7" style="color:var(--danger);">Error al cargar productos.</td></tr>`;
  }
}

window.ajustarStock = async function(prodId, nuevoStock) {
  if (nuevoStock < 0) nuevoStock = 0;
  try {
    const data = await apiFetch(`/products/${prodId}/stock`, {
      method: 'PATCH',
      body: { stock_quantity: nuevoStock }
    });
    if (data.success) {
      await cargarTablaProductos();
    }
  } catch (e) {}
};

window.toggleDisponibilidad = async function(prodId, nuevoEstado) {
  try {
    const data = await apiFetch(`/products/${prodId}/availability`, {
      method: 'PATCH',
      body: { is_available: nuevoEstado }
    });
    if (data.success) {
      await cargarTablaProductos();
    }
  } catch (e) {}
};

window.eliminarProducto = async function(prodId) {
  if (!confirm('¿Deseas eliminar este platillo permanentemente?')) return;
  try {
    const data = await apiFetch(`/products/${prodId}`, { method: 'DELETE' });
    if (data.success) {
      await cargarTablaProductos();
    } else {
      alert(`No se pudo eliminar: ${data.message}`);
    }
  } catch (e) {
    alert('Error al comunicarse con el servidor.');
  }
};

window.abrirModalNuevoProducto = function() {
  document.getElementById('modal-product-title').textContent = 'Nuevo Platillo o Bebida';
  document.getElementById('prod-id').value = '';
  document.getElementById('prod-name').value = '';
  document.getElementById('prod-desc').value = '';
  document.getElementById('prod-price').value = '';
  document.getElementById('prod-stock').value = '20';
  document.getElementById('prod-prep').value = '10';
  document.getElementById('prod-calories').value = '';
  document.getElementById('prod-is-veg').checked = false;

  const selectCat = document.getElementById('prod-cat-select');
  selectCat.innerHTML = categoriesList.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

  abrirModal('modal-product-form');
};

window.abrirEditarProducto = function(prodId) {
  const p = productsList.find(item => item.id === prodId);
  if (!p) return;

  document.getElementById('modal-product-title').textContent = 'Editar Platillo';
  document.getElementById('prod-id').value = p.id;
  document.getElementById('prod-name').value = p.name;
  document.getElementById('prod-desc').value = p.description || '';
  document.getElementById('prod-price').value = p.price;
  document.getElementById('prod-stock').value = p.stock_quantity;
  document.getElementById('prod-prep').value = p.prep_time_minutes || 10;
  document.getElementById('prod-calories').value = p.calories || '';
  document.getElementById('prod-is-veg').checked = Boolean(p.is_vegetarian);

  const selectCat = document.getElementById('prod-cat-select');
  selectCat.innerHTML = categoriesList.map(c => `<option value="${c.id}" ${c.id === p.category_id ? 'selected' : ''}>${c.name}</option>`).join('');

  abrirModal('modal-product-form');
};

window.guardarProducto = async function() {
  const prodId = document.getElementById('prod-id').value;
  const payload = {
    store_id: selectedStoreId,
    category_id: Number(document.getElementById('prod-cat-select').value),
    name: document.getElementById('prod-name').value.trim(),
    description: document.getElementById('prod-desc').value.trim(),
    price: Number(document.getElementById('prod-price').value),
    stock_quantity: Number(document.getElementById('prod-stock').value),
    prep_time_minutes: Number(document.getElementById('prod-prep').value),
    calories: document.getElementById('prod-calories').value ? Number(document.getElementById('prod-calories').value) : undefined,
    is_vegetarian: document.getElementById('prod-is-veg').checked ? 1 : 0
  };

  try {
    let data;
    if (prodId) {
      data = await apiFetch(`/products/${prodId}`, { method: 'PUT', body: payload });
    } else {
      data = await apiFetch('/products', { method: 'POST', body: payload });
    }

    if (data.success) {
      cerrarModal('modal-product-form');
      await cargarProductos(selectedStoreId);
      await cargarTablaProductos();
    } else {
      alert(`Error: ${data.message}`);
    }
  } catch (e) {
    alert('Error al guardar el producto.');
  }
};

// Categorías
async function cargarTablaCategorias() {
  const tbody = document.getElementById('tabla-categorias-body');
  try {
    const data = await apiFetch(`/categories?store_id=${selectedStoreId}`);
    if (data.success && data.data) {
      const cats = data.data;
      if (cats.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align: center;">No hay categorías registradas.</td></tr>`;
        return;
      }
      tbody.innerHTML = cats.map(c => `
        <tr>
          <td>${c.id}</td>
          <td><strong>${c.name}</strong></td>
          <td>${c.sort_order}</td>
          <td style="text-align: right;">
            <button class="btn-danger-action" style="padding: 4px 8px;" onclick="eliminarCategoria(${c.id})">🗑️</button>
          </td>
        </tr>
      `).join('');
    }
  } catch (e) {}
}

window.guardarCategoria = async function() {
  const name = document.getElementById('cat-name-input').value.trim();
  const sort_order = Number(document.getElementById('cat-order-input').value) || 0;
  try {
    const data = await apiFetch('/categories', {
      method: 'POST',
      body: { store_id: selectedStoreId, name, sort_order }
    });
    if (data.success) {
      cerrarModal('modal-category-form');
      await cargarCategorias(selectedStoreId);
      await cargarTablaCategorias();
    } else {
      alert(`Error: ${data.message}`);
    }
  } catch (e) {}
};

window.eliminarCategoria = async function(catId) {
  if (!confirm('¿Eliminar esta categoría? Los productos asociados se podrían ver afectados.')) return;
  try {
    const data = await apiFetch(`/categories/${catId}`, { method: 'DELETE' });
    if (data.success) {
      await cargarCategorias(selectedStoreId);
      await cargarTablaCategorias();
    } else {
      alert(`Error: ${data.message}`);
    }
  } catch (e) {}
};

// Staff
async function cargarTablaStaff() {
  const tbody = document.getElementById('tabla-staff-body');
  try {
    const data = await apiFetch(`/stores/${selectedStoreId}/staff`);
    if (data.success && data.data) {
      const staffList = data.data;
      if (staffList.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center;">No hay personal asignado a esta lonchería.</td></tr>`;
        return;
      }
      tbody.innerHTML = staffList.map(s => `
        <tr>
          <td>${s.id}</td>
          <td><strong>${s.name}</strong></td>
          <td>${s.email}</td>
          <td>${s.phone || 'N/A'}</td>
          <td><span class="role-badge-tag role-${s.role}">${s.role}</span></td>
          <td style="text-align: right;">
            <button class="btn-danger-action" style="padding: 4px 8px;" onclick="removerStaff(${s.id})">Remover</button>
          </td>
        </tr>
      `).join('');
    }
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="6" style="color:var(--danger);">Error al cargar staff.</td></tr>`;
  }
}

window.abrirModalStaff = async function() {
  try {
    const data = await apiFetch('/users?role=STORE_STAFF');
    if (data.success && data.data) {
      const select = document.getElementById('staff-user-select');
      select.innerHTML = data.data.map(u => `<option value="${u.id}">${u.name} (${u.email})</option>`).join('');
      abrirModal('modal-staff-form');
    }
  } catch (e) {}
};

window.asignarStaff = async function() {
  const userId = Number(document.getElementById('staff-user-select').value);
  try {
    const data = await apiFetch(`/stores/${selectedStoreId}/staff`, {
      method: 'POST',
      body: { user_id: userId }
    });
    if (data.success) {
      cerrarModal('modal-staff-form');
      await cargarTablaStaff();
    } else {
      alert(`Error: ${data.message}`);
    }
  } catch (e) {}
};

window.removerStaff = async function(userId) {
  if (!confirm('¿Remover a este usuario del equipo de la tienda?')) return;
  try {
    const data = await apiFetch(`/stores/${selectedStoreId}/staff/${userId}`, { method: 'DELETE' });
    if (data.success) {
      await cargarTablaStaff();
    } else {
      alert(`Error: ${data.message}`);
    }
  } catch (e) {}
};

// ============================================================
// 10. MÉTRICAS Y ANALÍTICA DE LONCHERÍA (GET /metrics/store/:id)
// ============================================================
async function cargarMetricas() {
  try {
    const data = await apiFetch(`/metrics/store/${selectedStoreId}`);
    if (data.success && data.data) {
      const m = data.data;

      document.getElementById('metric-revenue').textContent = `$${m.today.revenue || 0}`;
      document.getElementById('metric-orders-count').textContent = m.today.orders_count || 0;
      document.getElementById('metric-rating').textContent = m.ratings.average_rating ? Number(m.ratings.average_rating).toFixed(1) : '0.0';
      document.getElementById('metric-reviews-count').textContent = m.ratings.total_reviews || 0;
      document.getElementById('metric-low-stock-count').textContent = (m.low_stock_alerts || []).length;

      // Desglose de estados
      const sb = m.status_breakdown;
      const totalStatuses = Object.values(sb).reduce((a, b) => a + b, 0) || 1;
      const statusColors = {
        PENDING: '#ffab00',
        ACCEPTED: '#4c9aff',
        PREPARING: '#6554c0',
        READY_FOR_PICKUP: '#36b37e',
        COMPLETED: '#00875a',
        CANCELLED: '#de350b'
      };

      document.getElementById('metric-status-bars').innerHTML = Object.entries(sb).map(([st, cnt]) => {
        const pct = Math.round((cnt / totalStatuses) * 100);
        return `
          <div class="status-bar-row">
            <span class="status-bar-label">${st}</span>
            <div class="status-bar-track">
              <div class="status-bar-fill" style="width: ${pct}%; background-color: ${statusColors[st] || '#4c9aff'};"></div>
            </div>
            <span class="status-bar-count">${cnt}</span>
          </div>
        `;
      }).join('');

      // Top 5 Productos
      const topTbody = document.getElementById('metric-top-products-body');
      if (m.top_selling_products && m.top_selling_products.length > 0) {
        topTbody.innerHTML = m.top_selling_products.map(p => `
          <tr>
            <td><strong>${p.name}</strong></td>
            <td>${p.units_sold} piezas</td>
            <td><strong>$${p.total_sales}</strong></td>
          </tr>
        `).join('');
      } else {
        topTbody.innerHTML = `<tr><td colspan="3" style="text-align: center;">Sin ventas registradas aún.</td></tr>`;
      }

      // Alertas de Stock Crítico
      const lowTbody = document.getElementById('metric-low-stock-body');
      if (m.low_stock_alerts && m.low_stock_alerts.length > 0) {
        lowTbody.innerHTML = m.low_stock_alerts.map(p => `
          <tr>
            <td>#${p.id}</td>
            <td><strong>${p.name}</strong></td>
            <td><span class="stock-number-pill low">${p.stock_quantity} unidades</span></td>
            <td>${p.is_available ? 'Activo' : 'Agotado'}</td>
            <td style="text-align: right;">
              <button class="btn-primary-action" style="padding: 4px 10px; font-size: 0.78rem;" onclick="ajustarStock(${p.id}, ${p.stock_quantity + 10})">+10 Reabastecer</button>
            </td>
          </tr>
        `).join('');
      } else {
        lowTbody.innerHTML = `<tr><td colspan="5" style="text-align: center;">Todos los platillos tienen inventario óptimo (&gt; 5 piezas).</td></tr>`;
      }
    }
  } catch (e) {
    console.error('Error al cargar métricas:', e);
  }
}

// ============================================================
// 11. PANEL DE ADMINISTRACIÓN GLOBAL (GET /metrics/system, Campuses, Stores, Users)
// ============================================================
async function cargarAdmin() {
  await cargarMetricasSistema();
  await cargarAdminCampuses();
  await cargarAdminStores();
  await cargarAdminUsers();
}

async function cargarMetricasSistema() {
  try {
    const data = await apiFetch('/metrics/system');
    if (data.success && data.data) {
      const s = data.data;
      document.getElementById('sys-campuses-count').textContent = s.campuses_count || 0;
      document.getElementById('sys-stores-count').textContent = s.stores.total || 0;
      document.getElementById('sys-stores-open').textContent = s.stores.open || 0;
      document.getElementById('sys-consumers-count').textContent = s.consumers_count || 0;
      document.getElementById('sys-revenue-total').textContent = `$${s.orders.revenue || 0}`;
      document.getElementById('sys-orders-total').textContent = s.orders.completed || 0;
    }
  } catch (e) {}
}

async function cargarAdminCampuses() {
  const tbody = document.getElementById('tabla-admin-campuses-body');
  try {
    const data = await apiFetch('/campuses');
    if (data.success && data.data) {
      tbody.innerHTML = data.data.map(c => `
        <tr>
          <td>${c.id}</td>
          <td><strong>${c.name}</strong></td>
          <td><code>${c.code}</code></td>
          <td>${c.address}</td>
          <td>${c.city}</td>
          <td style="text-align: right;">
            <button class="btn-danger-action" style="padding: 4px 8px;" onclick="eliminarCampus(${c.id})">🗑️</button>
          </td>
        </tr>
      `).join('');
    }
  } catch (e) {}
}

window.guardarCampus = async function() {
  const payload = {
    name: document.getElementById('camp-name').value.trim(),
    code: document.getElementById('camp-code').value.trim(),
    address: document.getElementById('camp-addr').value.trim(),
    city: document.getElementById('camp-city').value.trim()
  };
  try {
    const data = await apiFetch('/campuses', { method: 'POST', body: payload });
    if (data.success) {
      cerrarModal('modal-campus-form');
      await cargarCampuses();
      await cargarAdminCampuses();
    } else {
      alert(`Error: ${data.message}`);
    }
  } catch (e) {}
};

window.eliminarCampus = async function(campusId) {
  if (!confirm('¿Eliminar este campus?')) return;
  try {
    const data = await apiFetch(`/campuses/${campusId}`, { method: 'DELETE' });
    if (data.success) {
      await cargarCampuses();
      await cargarAdminCampuses();
    } else {
      alert(`Error: ${data.message}`);
    }
  } catch (e) {}
};

async function cargarAdminStores() {
  const tbody = document.getElementById('tabla-admin-stores-body');
  try {
    const data = await apiFetch('/stores');
    if (data.success && data.data) {
      tbody.innerHTML = data.data.map(s => `
        <tr>
          <td>${s.id}</td>
          <td><strong>${s.name}</strong></td>
          <td>${s.campus_name || `Campus #${s.campus_id}`}</td>
          <td>${s.owner_name || 'N/A'}</td>
          <td>${s.opening_time} - ${s.closing_time}</td>
          <td>
            <span class="availability-pill ${s.is_open ? 'active' : 'inactive'}">
              ${s.is_open ? 'Abierta' : 'Cerrada'}
            </span>
          </td>
          <td style="text-align: right;">
            <button class="btn-secondary-action" style="padding: 4px 8px;" onclick="cambiarTienda(${s.id}); cambiarVista('inventario');">Ver menú</button>
          </td>
        </tr>
      `).join('');
    }
  } catch (e) {}
}

window.abrirModalNuevaTienda = async function() {
  try {
    const usersData = await apiFetch('/users?role=STORE_OWNER');
    if (usersData.success && usersData.data) {
      const ownerSelect = document.getElementById('store-new-owner');
      ownerSelect.innerHTML = usersData.data.map(u => `<option value="${u.id}">${u.name} (${u.email})</option>`).join('');
      abrirModal('modal-store-form');
    }
  } catch (e) {}
};

window.guardarNuevaTienda = async function() {
  const payload = {
    campus_id: Number(document.getElementById('store-new-campus').value),
    owner_id: Number(document.getElementById('store-new-owner').value),
    name: document.getElementById('store-new-name').value.trim(),
    location_details: document.getElementById('store-new-loc').value.trim(),
    opening_time: document.getElementById('store-new-open').value,
    closing_time: document.getElementById('store-new-close').value,
    prep_time_avg_minutes: Number(document.getElementById('store-new-prep').value)
  };
  try {
    const data = await apiFetch('/stores', { method: 'POST', body: payload });
    if (data.success) {
      cerrarModal('modal-store-form');
      await cargarTiendas();
      await cargarAdminStores();
    } else {
      alert(`Error: ${data.message}`);
    }
  } catch (e) {}
};

async function cargarAdminUsers() {
  const tbody = document.getElementById('tabla-admin-users-body');
  try {
    const data = await apiFetch('/users');
    if (data.success && data.data) {
      tbody.innerHTML = data.data.map(u => `
        <tr>
          <td>${u.id}</td>
          <td><strong>${u.name}</strong></td>
          <td>${u.email}</td>
          <td><span class="role-badge-tag role-${u.role}">${u.role}</span></td>
          <td>${u.campus_name || 'Global'}</td>
          <td>${u.student_or_staff_id || 'N/A'}</td>
          <td>
            <span class="availability-pill ${u.is_active ? 'active' : 'inactive'}" onclick="toggleUserStatus(${u.id}, ${u.is_active ? 0 : 1})">
              ${u.is_active ? 'Activo' : 'Inactivo'}
            </span>
          </td>
          <td style="text-align: right;">
            <button class="btn-secondary-action" style="padding: 4px 8px;" onclick="loginRapido('${u.email}')" title="Simular usuario">⚡ Probar</button>
          </td>
        </tr>
      `).join('');
    }
  } catch (e) {}
}

window.toggleUserStatus = async function(userId, newStatus) {
  try {
    const data = await apiFetch(`/users/${userId}/status`, {
      method: 'PATCH',
      body: { is_active: newStatus }
    });
    if (data.success) {
      await cargarAdminUsers();
    }
  } catch (e) {}
};

window.abrirModalNuevoUsuario = function() {
  abrirModal('modal-user-form');
};

window.guardarNuevoUsuario = async function() {
  const payload = {
    name: document.getElementById('nu-name').value.trim(),
    email: document.getElementById('nu-email').value.trim(),
    password: document.getElementById('nu-pass').value,
    role: document.getElementById('nu-role').value,
    campus_id: document.getElementById('nu-campus').value ? Number(document.getElementById('nu-campus').value) : undefined,
    phone: document.getElementById('nu-phone').value.trim() || undefined
  };
  try {
    const data = await apiFetch('/users', { method: 'POST', body: payload });
    if (data.success) {
      cerrarModal('modal-user-form');
      await cargarAdminUsers();
    } else {
      alert(`Error: ${data.message}`);
    }
  } catch (e) {}
};

// ============================================================
// 12. RESEÑAS Y CALIFICACIONES (GET /reviews?store_id=X, POST /reviews)
// ============================================================
window.abrirModalResenasTienda = async function() {
  const container = document.getElementById('store-reviews-list-container');
  const store = storesList.find(s => s.id === selectedStoreId);
  document.getElementById('reviews-store-title').textContent = store ? store.name : 'Lonchería';
  container.innerHTML = `<p class="cargando-texto">Cargando opiniones...</p>`;
  abrirModal('modal-store-reviews');

  try {
    const data = await apiFetch(`/reviews?store_id=${selectedStoreId}`);
    if (data.success && data.data && data.data.length > 0) {
      container.innerHTML = data.data.map(r => `
        <div style="background-color: #f4f5f7; border-radius: 10px; padding: 12px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
            <strong>${r.consumer_name || 'Estudiante'}</strong>
            <span style="color: #ffab00; font-weight: 800;">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
          </div>
          <p style="font-size: 0.85rem; color: #172b4d;">${r.comment || 'Sin comentario escrito.'}</p>
          <small style="color: #5e6c84; font-size: 0.72rem;">Pedido #${r.order_number} · ${new Date(r.created_at).toLocaleDateString()}</small>
        </div>
      `).join('');
    } else {
      container.innerHTML = `<p style="text-align: center; color: #5e6c84; padding: 20px;">Aún no hay opiniones publicadas para esta lonchería.</p>`;
    }
  } catch (e) {
    container.innerHTML = `<p style="color:var(--danger);">Error al cargar las reseñas.</p>`;
  }
};

window.calificarOrden = async function() {
  if (!currentOrder) return;
  const comment = document.getElementById('review-comment').value.trim();
  try {
    const data = await apiFetch('/reviews', {
      method: 'POST',
      body: {
        order_id: currentOrder.id,
        rating: selectedRating,
        comment: comment || undefined
      }
    });
    if (data.success) {
      alert('¡Gracias por tu calificación! Ayuda a mejorar la cafetería.');
      cerrarModal('modal-review');
      document.getElementById('btn-calificar-orden').classList.add('hidden');
    } else {
      alert(`No se pudo registrar la calificación: ${data.message}`);
    }
  } catch (e) {
    alert('Error al enviar la reseña.');
  }
};

// ============================================================
// 13. CONFIGURACIÓN DE EVENTOS Y MODALES
// ============================================================
function configurarEventos() {
  // Selector de Tienda
  selectTienda.addEventListener('change', (e) => {
    cambiarTienda(e.target.value);
  });

  // Navegación de Vistas
  navBtnMenu.addEventListener('click', () => cambiarVista('menu'));
  navBtnPedidos.addEventListener('click', () => cambiarVista('pedidos'));
  navBtnSeguimiento.addEventListener('click', () => cambiarVista('seguimiento'));
  navBtnCocina.addEventListener('click', () => cambiarVista('cocina'));
  navBtnInventario.addEventListener('click', () => cambiarVista('inventario'));
  navBtnMetricas.addEventListener('click', () => cambiarVista('metricas'));
  navBtnAdmin.addEventListener('click', () => cambiarVista('admin'));
  document.getElementById('nav-brand').addEventListener('click', () => cambiarVista('menu'));
  document.getElementById('btn-volver-catalogo').addEventListener('click', () => cambiarVista('menu'));

  // Perfil de Usuario y Cambio Rápido
  document.getElementById('user-profile-badge').addEventListener('click', () => {
    abrirModal('modal-user-session');
  });
  document.getElementById('btn-cerrar-user-modal').addEventListener('click', () => {
    cerrarModal('modal-user-session');
  });
  document.getElementById('btn-logout').addEventListener('click', () => {
    localStorage.removeItem('token');
    authToken = null;
    currentUser = null;
    verificarSesion();
    cerrarModal('modal-user-session');
  });

  // Filtros de Menú
  inputBuscar.addEventListener('input', (e) => {
    searchTerm = e.target.value;
    renderizarProductos();
  });
  chkVegetariano.addEventListener('change', (e) => {
    onlyVegetarian = e.target.checked;
    renderizarProductos();
  });
  pillsContainer.addEventListener('click', (e) => {
    if (e.target.classList.contains('pill')) {
      document.querySelectorAll('#pills-container .pill').forEach(p => p.classList.remove('active'));
      e.target.classList.add('active');
      activeCategory = e.target.getAttribute('data-category');
      renderizarProductos();
    }
  });

  // Confirmar Orden
  btnConfirmarOrden.addEventListener('click', confirmarPedido);
  document.getElementById('btn-cancelar-orden').addEventListener('click', cancelarPedido);

  // Calificación
  document.getElementById('btn-calificar-orden').addEventListener('click', () => abrirModal('modal-review'));
  document.getElementById('btn-cerrar-review').addEventListener('click', () => cerrarModal('modal-review'));
  document.getElementById('btn-enviar-review').addEventListener('click', calificarOrden);
  document.getElementById('star-rating-box').addEventListener('click', (e) => {
    if (e.target.classList.contains('star')) {
      selectedRating = Number(e.target.getAttribute('data-value'));
      document.querySelectorAll('#star-rating-box .star').forEach(st => {
        const val = Number(st.getAttribute('data-value'));
        st.classList.toggle('active', val <= selectedRating);
      });
    }
  });

  // Reseñas de Tienda
  document.getElementById('store-reviews-link').addEventListener('click', abrirModalResenasTienda);
  document.getElementById('btn-cerrar-reviews-modal').addEventListener('click', () => cerrarModal('modal-store-reviews'));

  // Botones de Cocina
  document.getElementById('btn-refresh-kds').addEventListener('click', cargarKds);
  document.getElementById('btn-inspect-qr').addEventListener('click', inspeccionarQr);
  document.getElementById('btn-redeem-qr').addEventListener('click', canjearQr);

  // Botones de Inventario
  document.getElementById('btn-toggle-store-status').addEventListener('click', toggleStoreOpenStatus);
  document.getElementById('btn-nuevo-producto-modal').addEventListener('click', abrirModalNuevoProducto);
  document.getElementById('btn-cerrar-product-modal').addEventListener('click', () => cerrarModal('modal-product-form'));
  document.getElementById('btn-cancelar-prod').addEventListener('click', () => cerrarModal('modal-product-form'));

  document.getElementById('btn-nueva-categoria-modal').addEventListener('click', () => abrirModal('modal-category-form'));
  document.getElementById('btn-cerrar-cat-modal').addEventListener('click', () => cerrarModal('modal-category-form'));

  document.getElementById('btn-nuevo-staff-modal').addEventListener('click', abrirModalStaff);
  document.getElementById('btn-cerrar-staff-modal').addEventListener('click', () => cerrarModal('modal-staff-form'));

  // Subtabs de Inventario
  document.querySelectorAll('.subtabs-bar button[data-subtab]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.subtabs-bar button[data-subtab]').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      const target = e.target.getAttribute('data-subtab');
      document.querySelectorAll('.subtab-panel').forEach(p => p.classList.add('hidden'));
      document.getElementById(`subtab-content-${target}`).classList.remove('hidden');
    });
  });

  // Botones de Métricas
  document.getElementById('btn-refresh-metricas').addEventListener('click', cargarMetricas);

  // Botones de Admin
  document.getElementById('btn-refresh-admin').addEventListener('click', cargarAdmin);
  document.getElementById('btn-nuevo-campus-modal').addEventListener('click', () => abrirModal('modal-campus-form'));
  document.getElementById('btn-cerrar-campus-modal').addEventListener('click', () => cerrarModal('modal-campus-form'));

  document.getElementById('btn-nueva-tienda-modal').addEventListener('click', abrirModalNuevaTienda);
  document.getElementById('btn-cerrar-store-modal').addEventListener('click', () => cerrarModal('modal-store-form'));

  document.getElementById('btn-nuevo-usuario-modal').addEventListener('click', abrirModalNuevoUsuario);
  document.getElementById('btn-cerrar-newuser-modal').addEventListener('click', () => cerrarModal('modal-user-form'));

  // Subtabs de Admin
  document.querySelectorAll('.subtabs-bar button[data-admintab]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.subtabs-bar button[data-admintab]').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      const target = e.target.getAttribute('data-admintab');
      document.querySelectorAll('.admin-panel-sub').forEach(p => p.classList.add('hidden'));
      document.getElementById(`admintab-content-${target}`).classList.remove('hidden');
    });
  });

  // Subtabs de Modal Usuario (quick, login, register)
  document.querySelectorAll('.subtabs-bar button[data-usertab]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.subtabs-bar button[data-usertab]').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      const target = e.target.getAttribute('data-usertab');
      ['quick', 'login', 'register'].forEach(tab => {
        document.getElementById(`usertab-content-${tab}`).classList.add('hidden');
      });
      document.getElementById(`usertab-content-${target}`).classList.remove('hidden');
    });
  });

  // Carrito Móvil
  const mobileBarBtn = document.getElementById('mobile-bar-btn');
  const modalMobileCart = document.getElementById('modal-mobile-cart');
  const btnCerrarModal = document.getElementById('btn-cerrar-modal');
  const btnConfirmarModal = document.getElementById('btn-confirmar-modal');

  if (mobileBarBtn) {
    mobileBarBtn.addEventListener('click', () => {
      const modalItems = document.getElementById('modal-items-list');
      modalItems.innerHTML = pedidoItemsLista.innerHTML;
      document.getElementById('modal-total-monto').textContent = pedidoTotalMonto.textContent;
      abrirModal('modal-mobile-cart');
    });
  }
  if (btnCerrarModal) {
    btnCerrarModal.addEventListener('click', () => cerrarModal('modal-mobile-cart'));
  }
  if (btnConfirmarModal) {
    btnConfirmarModal.addEventListener('click', () => {
      cerrarModal('modal-mobile-cart');
      confirmarPedido();
    });
  }
}

function abrirModal(modalId) {
  const m = document.getElementById(modalId);
  if (m) m.classList.remove('hidden');
}

function cerrarModal(modalId) {
  const m = document.getElementById(modalId);
  if (m) m.classList.add('hidden');
}
