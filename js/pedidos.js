/**
 * ============================================================
 * MÓDULO DE PEDIDOS - LA MIGA DE ORO
 * ============================================================
 * 
 * Procesamiento de pedidos y checkout del carrito
 */

// Referencia DOM
const formularioPedido = document.getElementById('formulario-pedido');

/**
 * Procesa el formulario de pedido (checkout)
 * @param {Event} e - Evento del submit
 * REQUISITO: Fetch API + JSON + Guardar en BD
 */
function procesarPedido(e) {
    e.preventDefault();

    // Obtener datos del formulario
    const nombre = document.getElementById('nombre-pedido').value;
    const telefono = document.getElementById('telefono-pedido').value;
    const direccion = document.getElementById('direccion-pedido').value;
    const metodoPago = document.getElementById('metodo-pago').value;
    const comentarios = document.getElementById('comentarios').value;

    // Validar formulario
    if (!nombre || !telefono || !direccion || !metodoPago) {
        mostrarAlerta('Por favor completa todos los campos', 'warning');
        return;
    }

    // Validar que el nombre no tenga números
    const nombreRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    if (!nombreRegex.test(nombre)) {
        mostrarAlerta('El nombre no puede contener números', 'error');
        return;
    }

    // Validar que el teléfono no tenga letras
    const telefonoRegex = /^[0-9\+\-\s]+$/;
    if (!telefonoRegex.test(telefono)) {
        mostrarAlerta('El teléfono no puede contener letras', 'error');
        return;
    }

    // Obtener datos del carrito (desde cart.js)
    if (typeof shoppingCart === 'undefined') {
        mostrarAlerta('Error: El carrito no está disponible', 'error');
        return;
    }

    const totals = shoppingCart.getTotals();
    const items = shoppingCart.items;

    if (items.length === 0) {
        mostrarAlerta('El carrito está vacío', 'warning');
        return;
    }

    // Preparar datos para enviar
    const formData = new FormData();
    formData.append('nombre', nombre);
    formData.append('telefono', telefono);
    formData.append('direccion', direccion);
    formData.append('metodo_pago', metodoPago);
    formData.append('comentarios', comentarios);
    formData.append('total', totals.total);
    formData.append('productos', JSON.stringify(items));

    // Enviar pedido al servidor
    fetch('php/guardar_pedido.php', {
        method: 'POST',
        body: formData
    })
        .then(res => res.json())
        .then(data => {
            if (data.ok) {
                // Cerrar modal del carrito
                const modalPedido = bootstrap.Modal.getInstance(document.getElementById('cart-modal'));
                if (modalPedido) modalPedido.hide();

                // Mostrar totales en el modal de confirmación
                document.getElementById('success-total').textContent = `$${formatearPrecio(totals.total)}`;
                document.getElementById('success-method').textContent = metodoPago;

                // Mostrar modal de éxito
                const modalExito = new bootstrap.Modal(document.getElementById('order-success-modal'));
                modalExito.show();

                // Limpiar carrito
                shoppingCart.clear();
                if (typeof cartUI !== 'undefined') {
                    cartUI.update();
                }

                // Limpiar formulario
                e.target.reset();

                // Mostrar alerta de éxito
                mostrarAlerta(data.msg, 'success');
            } else {
                mostrarAlerta(data.msg || 'Error al procesar el pedido', 'error');
            }
        })
        .catch(error => {
            console.error('Error al procesar pedido:', error);
            mostrarAlerta('Error de conexión al procesar el pedido', 'error');
        });
}

// Función auxiliar para formatear precios (si no existe en utils.js)
function formatearPrecio(precio) {
    return precio.toLocaleString('es-CL');
}

