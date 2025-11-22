/**
 * ============================================================
 * MÓDULO DE CONTACTO - LA MIGA DE ORO
 * ============================================================
 * 
 * Gestión del formulario de contacto y listado de mensajes
 */

// Referencias DOM
const formularioContacto = document.getElementById('form-contacto');
const btnListar = document.getElementById('btn-listar-contactos');
const listaContactos = document.getElementById('lista-contactos');

/**
 * Procesa el formulario de contacto
 * @param {Event} e - Evento del submit
 * REQUISITO: Usa Fetch API con JSON
 */
function procesarContacto(e) {
    e.preventDefault();

    const formData = new FormData(formularioContacto);
    const nombre = formData.get('nombre');
    const email = formData.get('email');
    const mensaje = formData.get('mensaje');

    // Validación
    if (!nombre || !email || !mensaje) {
        mostrarAlerta('Por favor completa todos los campos', 'warning');
        return;
    }

    // Envío real a guardar.php
    fetch('php/guardar.php', {
        method: 'POST',
        body: formData
    })
        .then(res => res.json())
        .then(data => {
            if (data.ok) {
                mostrarAlerta(data.msg, 'success');
                formularioContacto.reset();
            } else {
                mostrarAlerta(data.msg, 'error');
            }
        })
        .catch(error => {
            console.error('Error en fetch guardar.php:', error);
            mostrarAlerta('Error al enviar mensaje', 'error');
        });
}

/**
 * Lista todos los mensajes de contacto recibidos
 * REQUISITO: Usa Fetch API para obtener datos en JSON
 */
function listarContactos() {
    fetch('php/listar.php?limit=100')
        .then(res => res.json())
        .then(resp => {
            if (!resp.ok) throw new Error(resp.msg);
            const datos = resp.data;
            if (datos.length === 0) {
                listaContactos.innerHTML = '<p class="text-muted">No hay mensajes.</p>';
                return;
            }
            let html = '<table class="table table-striped table-hover"><thead><tr>'
                + '<th>Nombre</th><th>Email</th><th>Mensaje</th><th>Fecha</th>'
                + '</tr></thead><tbody>';
            datos.forEach(c => {
                // Sanitización básica para evitar XSS
                const nombreSafe = c.nombre.replace(/</g, "&lt;").replace(/>/g, "&gt;");
                const emailSafe = c.email.replace(/</g, "&lt;").replace(/>/g, "&gt;");
                const mensajeSafe = c.mensaje.replace(/</g, "&lt;").replace(/>/g, "&gt;");

                html += `<tr>
                   <td>${nombreSafe}</td>
                   <td>${emailSafe}</td>
                   <td>${mensajeSafe}</td>
                   <td>${c.fecha_formato}</td>
                  </tr>`;
            });
            html += '</tbody></table>';
            listaContactos.innerHTML = html;
        })
        .catch(err => {
            console.error('Error al listar:', err);
            mostrarAlerta(err.message || 'No se pudo listar los mensajes', 'error');
        });
}
