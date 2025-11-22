/**
 * ============================================================
 * FUNCIONES UTILITARIAS - LA MIGA DE ORO
 * ============================================================
 * 
 * Funciones helper y utilidades compartidas por toda la aplicación
 */

/**
 * Formatea un número como precio en formato chileno
 * @param {number} precio - Precio a formatear
 * @returns {string} Precio formateado
 */
function formatearPrecio(precio) {
    return precio.toLocaleString('es-CL');
}

/**
 * Valida formato de email
 * @param {string} email - Email a validar
 * @returns {boolean} true si es válido
 */
function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

/**
 * Valida formato de teléfono
 * @param {string} telefono - Teléfono a validar
 * @returns {boolean} true si es válido
 */
function validarTelefono(telefono) {
    // admite solo dígitos (7 a 15 caracteres), opcional "+" al inicio
    const regex = /^\+?\d{7,15}$/;
    return regex.test(telefono);
}

/**
 * Valida cantidad de productos
 * @param {Event} e - Evento del input
 */
function validarCantidad(e) {
    const input = e.target;
    let valor = parseInt(input.value);

    if (isNaN(valor) || valor < 0) {
        input.value = 0;
    } else if (valor > 50) {
        input.value = 50;
        mostrarAlerta('La cantidad máxima es 50 unidades', 'warning');
    }
}

/**
 * Muestra alertas usando SweetAlert2
 * REQUISITO: Framework adicional (SweetAlert2)
 * @param {string} mensaje - Mensaje a mostrar
 * @param {string} tipo - Tipo de alerta (success, error, warning, info)
 */
function mostrarAlerta(mensaje, tipo = 'info') {
    // Configuración de SweetAlert2 con el tema del sitio
    const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
            toast.addEventListener('mouseenter', Swal.stopTimer);
            toast.addEventListener('mouseleave', Swal.resumeTimer);
        },
        customClass: {
            popup: 'colored-toast'
        }
    });

    Toast.fire({
        icon: tipo,
        title: mensaje
    });
}

/**
 * Configura el scroll suave para los enlaces internos
 */
function configurarSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}
