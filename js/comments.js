/**
 * ============================================================
 * MÓDULO DE COMENTARIOS - LA MIGA DE ORO
 * ============================================================
 * 
 * Sistema CRUD completo de comentarios con autenticación
 */

// Variable global para el usuario actual (se maneja desde auth-functions.js)
let usuarioActual = null;

/**
 * CREATE: Envía un nuevo comentario
 * @param {Event} e - Evento del submit
 * REQUISITO: Fetch API + JSON + Solo usuarios logueados
 */
function enviarComentario(e) {
    e.preventDefault();

    if (!usuarioActual) {
        mostrarAlerta('Debes iniciar sesión para comentar', 'warning');
        return;
    }

    const formData = new FormData(e.target);

    fetch('php/comentarios.php', {
        method: 'POST',
        body: formData
    })
        .then(res => res.json())
        .then(data => {
            if (data.ok) {
                mostrarAlerta(data.msg, 'success');
                e.target.reset();
                cargarComentarios(); // Recargar lista de comentarios
            } else {
                mostrarAlerta(data.msg, 'error');
            }
        })
        .catch(error => {
            console.error('Error al enviar comentario:', error);
            mostrarAlerta('Error al enviar comentario', 'error');
        });
}

/**
 * READ: Carga y muestra todos los comentarios
 * REQUISITO: Fetch API + JSON
 */
function cargarComentarios() {
    const contenedorComentarios = document.getElementById('lista-comentarios');
    if (!contenedorComentarios) return;

    contenedorComentarios.innerHTML = '<p class="text-center"><i class="fas fa-spinner fa-spin"></i> Cargando comentarios...</p>';

    fetch('php/comentarios.php?limit=100')
        .then(res => res.json())
        .then(data => {
            if (!data.ok) {
                contenedorComentarios.innerHTML = '<p class="text-danger">Error al cargar comentarios</p>';
                return;
            }

            if (data.data.length === 0) {
                contenedorComentarios.innerHTML = '<p class="text-muted text-center">No hay comentarios aún. ¡Sé el primero en comentar!</p>';
                return;
            }

            // Renderizar comentarios
            let html = '';
            data.data.forEach(comentario => {
                html += renderizarComentario(comentario);
            });

            contenedorComentarios.innerHTML = html;

            // Configurar botones de editar y eliminar
            configurarBotonesComentarios();
        })
        .catch(error => {
            console.error('Error al cargar comentarios:', error);
            contenedorComentarios.innerHTML = '<p class="text-danger">Error al cargar comentarios</p>';
        });
}

/**
 * Renderiza un comentario individual en HTML
 * @param {Object} comentario - Datos del comentario
 * @returns {string} HTML del comentario
 */
function renderizarComentario(comentario) {
    const estrellas = '⭐'.repeat(comentario.calificacion);
    const botonesAccion = comentario.es_dueno ? `
        <div class="btn-group btn-group-sm" role="group">
            <button class="btn btn-outline-primary btn-editar-comentario" data-id="${comentario.id}" data-texto="${comentario.comentario}" data-calificacion="${comentario.calificacion}">
                <i class="fas fa-edit"></i> Editar
            </button>
            <button class="btn btn-outline-danger btn-eliminar-comentario" data-id="${comentario.id}">
                <i class="fas fa-trash"></i> Eliminar
            </button>
        </div>
    ` : '';

    return `
        <div class="card mb-3 comentario-card" data-id="${comentario.id}">
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-start mb-2">
                    <div>
                        <h6 class="mb-0"><i class="fas fa-user-circle"></i> ${comentario.usuario_nombre}</h6>
                        <small class="text-muted">${comentario.fecha_formato}</small>
                    </div>
                    <div class="calificacion">${estrellas}</div>
                </div>
                <p class="card-text mb-2">${comentario.comentario}</p>
                ${botonesAccion}
            </div>
        </div>
    `;
}

/**
 * Configura los event listeners para los botones de editar y eliminar
 * REQUISITO: Solo el dueño puede editar/eliminar (lógica de negocio)
 */
function configurarBotonesComentarios() {
    // Botones de editar
    document.querySelectorAll('.btn-editar-comentario').forEach(btn => {
        btn.addEventListener('click', function () {
            const id = this.getAttribute('data-id');
            const texto = this.getAttribute('data-texto');
            const calificacion = this.getAttribute('data-calificacion');
            mostrarFormularioEdicion(id, texto, calificacion);
        });
    });

    // Botones de eliminar
    document.querySelectorAll('.btn-eliminar-comentario').forEach(btn => {
        btn.addEventListener('click', function () {
            const id = this.getAttribute('data-id');
            confirmarEliminarComentario(id);
        });
    });
}

/**
 * UPDATE: Muestra formulario para editar un comentario
 * @param {number} id - ID del comentario
 * @param {string} texto - Texto actual del comentario
 * @param {number} calificacion - Calificación actual
 */
function mostrarFormularioEdicion(id, texto, calificacion) {
    // Usar SweetAlert2 para mostrar formulario de edición
    Swal.fire({
        title: 'Editar Comentario',
        html: `
            <div class="mb-3">
                <label class="form-label">Comentario:</label>
                <textarea id="swal-comentario" class="form-control" rows="3">${texto}</textarea>
            </div>
            <div class="mb-3">
                <label class="form-label">Calificación:</label>
                <select id="swal-calificacion" class="form-select">
                    <option value="1" ${calificacion == 1 ? 'selected' : ''}>⭐ 1 estrella</option>
                    <option value="2" ${calificacion == 2 ? 'selected' : ''}>⭐⭐ 2 estrellas</option>
                    <option value="3" ${calificacion == 3 ? 'selected' : ''}>⭐⭐⭐ 3 estrellas</option>
                    <option value="4" ${calificacion == 4 ? 'selected' : ''}>⭐⭐⭐⭐ 4 estrellas</option>
                    <option value="5" ${calificacion == 5 ? 'selected' : ''}>⭐⭐⭐⭐⭐ 5 estrellas</option>
                </select>
            </div>
        `,
        showCancelButton: true,
        confirmButtonText: 'Guardar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#5D4037',
        preConfirm: () => {
            return {
                comentario: document.getElementById('swal-comentario').value,
                calificacion: document.getElementById('swal-calificacion').value
            };
        }
    }).then((result) => {
        if (result.isConfirmed) {
            editarComentario(id, result.value.comentario, result.value.calificacion);
        }
    });
}

/**
 * UPDATE: Envía la petición para actualizar el comentario
 * @param {number} id - ID del comentario
 * @param {string} comentario - Nuevo texto
 * @param {number} calificacion - Nueva calificación
 * REQUISITO: Fetch API + Solo dueño puede editar
 */
function editarComentario(id, comentario, calificacion) {
    const formData = new FormData();
    formData.append('_method', 'PUT');
    formData.append('id', id);
    formData.append('comentario', comentario);
    formData.append('calificacion', calificacion);

    fetch('php/comentarios.php', {
        method: 'POST',
        body: formData
    })
        .then(res => res.json())
        .then(data => {
            if (data.ok) {
                mostrarAlerta(data.msg, 'success');
                cargarComentarios();
            } else {
                mostrarAlerta(data.msg, 'error');
            }
        })
        .catch(error => {
            console.error('Error al editar comentario:', error);
            mostrarAlerta('Error al editar comentario', 'error');
        });
}

/**
 * DELETE: Confirma y elimina un comentario
 * @param {number} id - ID del comentario a eliminar
 * REQUISITO: Solo dueño puede eliminar
 */
function confirmarEliminarComentario(id) {
    Swal.fire({
        title: '¿Estás seguro?',
        text: 'Esta acción no se puede deshacer',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            eliminarComentario(id);
        }
    });
}

/**
 * DELETE: Envía la petición para eliminar el comentario
 * @param {number} id - ID del comentario
 */
function eliminarComentario(id) {
    const formData = new FormData();
    formData.append('_method', 'DELETE');
    formData.append('id', id);

    fetch('php/comentarios.php', {
        method: 'POST',
        body: formData
    })
        .then(res => res.json())
        .then(data => {
            if (data.ok) {
                mostrarAlerta(data.msg, 'success');
                cargarComentarios();
            } else {
                mostrarAlerta(data.msg, 'error');
            }
        })
        .catch(error => {
            console.error('Error al eliminar comentario:', error);
            mostrarAlerta('Error al eliminar comentario', 'error');
        });
}
