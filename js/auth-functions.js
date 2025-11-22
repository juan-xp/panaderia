/**
 * ============================================================
 * SISTEMA DE AUTENTICACIÓN  
 * ============================================================
 */

/**
 * Verifica si hay una sesión activa
 * REQUISITO: Sesiones PHP
 */
function verificarSesion() {
    fetch('php/check_session.php')
        .then(res => res.json())
        .then(data => {
            if (data.logueado) {
                actualizarUIAuth(true, data.usuario);
            } else {
                actualizarUIAuth(false);
            }
        })
        .catch(error => {
            console.error('Error verificando sesión:', error);
            actualizarUIAuth(false);
        });
}

/**
 * Actualiza la UI según el estado de autenticación
 * @param {boolean} logueado - Estado de autenticación
 * @param {object} usuario - Datos del usuario (opcional)
 */
function actualizarUIAuth(logueado, usuario = null) {
    const btnLogin = document.getElementById('btn-login');
    const btnRegistro = document.getElementById('btn-registro');
    const btnLogout = document.getElementById('btn-logout');
    const userInfo = document.getElementById('user-info');
    const seccionComentarios = document.getElementById('seccion-comentarios');
    const mensajeLoginComentarios = document.getElementById('mensaje-login-comentarios');

    if (logueado && usuario) {
        // Usuario logueado
        btnLogin.style.display = 'none';
        btnRegistro.style.display = 'none';
        btnLogout.style.display = 'inline-block';
        userInfo.style.display = 'inline-block';
        userInfo.textContent = `¡Hola, ${usuario.nombre}!`;

        // Actualizar variable global para comments.js
        if (typeof usuarioActual !== 'undefined') {
            usuarioActual = usuario;
        }

        // Mostrar formulario de comentarios
        if (seccionComentarios) seccionComentarios.style.display = 'block';
        if (mensajeLoginComentarios) mensajeLoginComentarios.style.display = 'none';

        // Cargar comentarios para mostrar botones de edición
        if (typeof cargarComentarios === 'function') {
            cargarComentarios();
        }
    } else {
        // Usuario no logueado
        btnLogin.style.display = 'inline-block';
        btnRegistro.style.display = 'inline-block';
        btnLogout.style.display = 'none';
        userInfo.style.display = 'none';

        // Limpiar variable global
        if (typeof usuarioActual !== 'undefined') {
            usuarioActual = null;
        }

        // Ocultar formulario de comentarios
        if (seccionComentarios) seccionComentarios.style.display = 'none';
        if (mensajeLoginComentarios) mensajeLoginComentarios.style.display = 'block';
    }
}

/**
 * Procesa el formulario de login
 * @param {Event} e - Evento del submit
 * REQUISITO: Fetch API con JSON + Sesiones PHP
 */
function procesarLogin(e) {
    e.preventDefault();

    const formData = new FormData(e.target);

    fetch('php/login.php', {
        method: 'POST',
        body: formData
    })
        .then(res => res.json())
        .then(data => {
            if (data.ok) {
                mostrarAlerta(data.msg, 'success');
                // Cerrar modal
                const modalLogin = bootstrap.Modal.getInstance(document.getElementById('modal-login'));
                if (modalLogin) modalLogin.hide();
                // Actualizar UI
                verificarSesion();
                // Limpiar formulario
                e.target.reset();
            } else {
                mostrarAlerta(data.msg, 'error');
            }
        })
        .catch(error => {
            console.error('Error en login:', error);
            mostrarAlerta('Error al iniciar sesión', 'error');
        });
}

/**
 * Procesa el formulario de registro
 * @param {Event} e - Evento del submit
 * REQUISITO: Fetch API con JSON + Validación
 */
function procesarRegistro(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const password = formData.get('password');
    const passwordConfirm = formData.get('password_confirm');

    // Validar que las contraseñas coincidan
    if (password !== passwordConfirm) {
        mostrarAlerta('Las contraseñas no coinciden', 'error');
        return;
    }

    fetch('php/registro.php', {
        method: 'POST',
        body: formData
    })
        .then(res => res.json())
        .then(data => {
            if (data.ok) {
                mostrarAlerta(data.msg, 'success');
                // Cerrar modal de registro
                const modalRegistro = bootstrap.Modal.getInstance(document.getElementById('modal-registro'));
                if (modalRegistro) modalRegistro.hide();
                // Abrir modal de login
                const modalLogin = new bootstrap.Modal(document.getElementById('modal-login'));
                modalLogin.show();
                // Limpiar formulario
                e.target.reset();
            } else {
                mostrarAlerta(data.msg, 'error');
            }
        })
        .catch(error => {
            console.error('Error en registro:', error);
            mostrarAlerta('Error al registrar usuario', 'error');
        });
}

/**
 * Procesa el logout del usuario
 * REQUISITO: Sesiones PHP
 */
function procesarLogout() {
    fetch('php/logout.php')
        .then(res => res.json())
        .then(data => {
            if (data.ok) {
                mostrarAlerta(data.msg, 'success');
                verificarSesion();
                // Recargar comentarios para ocultar botones de edición/eliminación
                if (typeof cargarComentarios === 'function') {
                    cargarComentarios();
                }
            } else {
                mostrarAlerta(data.msg, 'error');
            }
        })
        .catch(error => {
            console.error('Error en logout:', error);
            mostrarAlerta('Error al cerrar sesión', 'error');
        });
}
