/**
 * APP.JS - SINGLE ENTRY POINT
 * ============================================================
 * Consolidates Modal Loading, Cart Logic, and Main Orchestration
 * to guarantee execution order and eliminate race conditions.
 */

// ============================================================
// 1. MODAL LOADER LOGIC
// ============================================================
const MODAL_PARTIALS = [
    'partials/modal-cart.html',
    'partials/modal-order-success.html',
    'partials/modal-login.html',
    'partials/modal-registro.html'
];

async function loadModal(path) {
    try {
        const response = await fetch(path);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const html = await response.text();
        document.body.insertAdjacentHTML('beforeend', html);
    } catch (error) {
        console.error(`Error loading modal from ${path}:`, error);
    }
}

async function loadAllModals() {
    console.log('🔄 Cargando modales...');
    const promises = MODAL_PARTIALS.map(path => loadModal(path));
    await Promise.all(promises);
    console.log('✅ Modales cargados correctamente');
    return true;
}

// ============================================================
// 2. CART LOGIC
// ============================================================
const ENVIO_GRATIS_MINIMO = 5000;
const COSTO_ENVIO = 1500;

class ShoppingCart {
    constructor() {
        this.items = [];
        // this.load(); // Deshabilitado por petición del usuario
    }

    addItem(product) {
        const existingItem = this.items.find(item => item.nombre === product.nombre);
        if (existingItem) {
            existingItem.cantidad++;
        } else {
            this.items.push({ ...product, cantidad: 1 });
        }
        this.save();
    }

    removeItem(index) {
        if (index >= 0 && index < this.items.length) {
            this.items.splice(index, 1);
            this.save();
        }
    }

    clear() {
        this.items = [];
        this.save();
    }

    getTotals() {
        const subtotal = this.items.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
        const envio = subtotal >= ENVIO_GRATIS_MINIMO ? 0 : COSTO_ENVIO;
        return {
            subtotal,
            envio,
            total: subtotal + envio,
            itemCount: this.items.reduce((sum, item) => sum + item.cantidad, 0)
        };
    }

    save() {
        // localStorage.setItem('carritoPanaderia', JSON.stringify(this.items)); // Deshabilitado
    }

    load() {
        try {
            const stored = localStorage.getItem('carritoPanaderia');
            this.items = stored ? JSON.parse(stored) : [];
        } catch (e) {
            this.items = [];
        }
    }
}

class CartUI {
    constructor(cart) {
        this.cart = cart;
        this.elements = {
            icon: document.getElementById('cart-icon'),
            count: document.getElementById('cart-count'),
            itemsList: document.getElementById('cart-items'),
            subtotal: document.getElementById('subtotal'),
            envio: document.getElementById('envio'),
            total: document.getElementById('total'),
            checkoutBtn: document.getElementById('checkout-btn'),
            modal: null
        };

        // Initialize Bootstrap Modal safely
        const modalEl = document.getElementById('cart-modal');
        if (modalEl) {
            if (typeof bootstrap !== 'undefined') {
                this.elements.modal = new bootstrap.Modal(modalEl);
            } else {
                console.error('❌ Error: Bootstrap no está cargado');
            }
        } else {
            console.error('❌ Error: #cart-modal no encontrado en el DOM');
        }

        this.initEventListeners();
        this.update();
    }

    initEventListeners() {
        if (this.elements.icon) {
            this.elements.icon.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('🛒 Click en icono de carrito');
                this.open();
            });
        }

        if (this.elements.itemsList) {
            this.elements.itemsList.onclick = (e) => {
                const btn = e.target.closest('.remove-btn');
                if (btn) {
                    const index = parseInt(btn.dataset.index);
                    this.removeItem(index);
                }
            };
        }
    }

    addItem(product) {
        this.cart.addItem(product);
        this.update();
        this.animateIcon();
        mostrarAlerta(`${product.nombre} agregado al carrito`, 'success');
    }

    removeItem(index) {
        const item = this.cart.items[index];
        this.cart.removeItem(index);
        this.update();
        mostrarAlerta(`${item.nombre} eliminado`, 'info');
    }

    update() {
        // 1. Update Badge
        const totals = this.cart.getTotals();
        if (this.elements.count) {
            this.elements.count.textContent = totals.itemCount;
        }

        // 2. Render List
        if (this.elements.itemsList) {
            this.elements.itemsList.innerHTML = '';
            if (this.cart.items.length === 0) {
                this.elements.itemsList.innerHTML = '<li class="list-group-item text-center text-muted py-4">Carrito vacío</li>';
                if (this.elements.checkoutBtn) this.elements.checkoutBtn.disabled = true;
            } else {
                this.cart.items.forEach((item, index) => {
                    const li = document.createElement('li');
                    li.className = 'list-group-item d-flex justify-content-between align-items-center';
                    li.innerHTML = `
                        <div>
                            <div class="fw-bold">${item.nombre}</div>
                            <small class="text-muted">$${formatearPrecio(item.precio)} x ${item.cantidad}</small>
                        </div>
                        <button class="btn btn-sm btn-outline-danger remove-btn" data-index="${index}">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    `;
                    this.elements.itemsList.appendChild(li);
                });
                if (this.elements.checkoutBtn) this.elements.checkoutBtn.disabled = false;
            }
        }

        // 3. Update Modal Totals
        if (this.elements.subtotal) this.elements.subtotal.textContent = `$${formatearPrecio(totals.subtotal)}`;
        if (this.elements.total) this.elements.total.textContent = `$${formatearPrecio(totals.total)}`;
        if (this.elements.envio) this.elements.envio.textContent = totals.envio === 0 ? 'GRATIS' : `$${formatearPrecio(totals.envio)}`;
    }

    open() {
        console.log('📂 Intentando abrir modal...');
        if (this.elements.modal) {
            this.elements.modal.show();
            console.log('✅ Modal abierto');
        } else {
            console.error('❌ No se puede abrir: Modal no inicializado');
            const modalEl = document.getElementById('cart-modal');
            if (modalEl && typeof bootstrap !== 'undefined') {
                this.elements.modal = new bootstrap.Modal(modalEl);
                this.elements.modal.show();
            }
        }
    }

    animateIcon() {
        if (this.elements.icon) {
            this.elements.icon.style.transform = 'scale(1.2)';
            setTimeout(() => this.elements.icon.style.transform = 'scale(1)', 200);
        }
    }
}

// ============================================================
// 3. MAIN ORCHESTRATION
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Iniciando aplicación (Consolidated)...');

    // 1. Load Modals
    await loadAllModals();

    // 2. Initialize Cart
    console.log('🛒 Inicializando Carrito...');
    window.shoppingCart = new ShoppingCart();
    window.cartUI = new CartUI(window.shoppingCart);

    // 3. Setup Global Listeners
    setupGlobalListeners();

    // 4. Verify Session
    if (typeof verificarSesion === 'function') {
        verificarSesion();
    }

    console.log('✨ Aplicación cargada completamente');
});

function setupGlobalListeners() {
    console.log('⚙️ Configurando listeners globales...');

    // Add to Cart Buttons
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const producto = {
                nombre: e.target.dataset.producto,
                precio: parseInt(e.target.dataset.precio)
            };
            if (window.cartUI) {
                window.cartUI.addItem(producto);
            }
        });
    });

    // Modal Listeners
    const formLogin = document.getElementById('form-login');
    if (formLogin && typeof procesarLogin === 'function') formLogin.addEventListener('submit', procesarLogin);

    const formRegistro = document.getElementById('form-registro');
    if (formRegistro && typeof procesarRegistro === 'function') formRegistro.addEventListener('submit', procesarRegistro);

    const formPedido = document.getElementById('formulario-pedido');
    if (formPedido && typeof procesarPedido === 'function') formPedido.addEventListener('submit', procesarPedido);

    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout && typeof procesarLogout === 'function') btnLogout.addEventListener('click', procesarLogout);

    const btnCargarComentarios = document.getElementById('btn-cargar-comentarios');
    if (btnCargarComentarios && typeof cargarComentarios === 'function') btnCargarComentarios.addEventListener('click', cargarComentarios);

    const formComentario = document.getElementById('form-comentario');
    if (formComentario && typeof enviarComentario === 'function') formComentario.addEventListener('submit', enviarComentario);

    const formContacto = document.getElementById('form-contacto');
    if (formContacto && typeof procesarContacto === 'function') formContacto.addEventListener('submit', procesarContacto);

    const btnListarContactos = document.getElementById('btn-listar-contactos');
    if (btnListarContactos && typeof listarContactos === 'function') btnListarContactos.addEventListener('click', listarContactos);
}
