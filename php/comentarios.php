<?php
/**
 * CRUD DE COMENTARIOS/RESEÑAS
 * 
 * Funcionalidad: Create, Read, Update, Delete para comentarios de usuarios
 * Características:
 * - CREATE: Crear nuevo comentario (requiere sesión)
 * - READ: Listar todos los comentarios
 * - UPDATE: Editar comentario propio (solo el dueño)
 * - DELETE: Eliminar comentario propio (solo el dueño)
 * - Respuesta en formato JSON
 */

header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/conex.php';

// Iniciar sesión para verificar usuario
session_start();

$metodo = $_SERVER['REQUEST_METHOD'];

/**
 * CREATE: Crear un nuevo comentario
 */
if ($metodo === 'POST' && !isset($_POST['_method'])) {
    
    // Verificar que el usuario esté logueado
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['ok' => false, 'msg' => 'Debes iniciar sesión para comentar']);
        exit;
    }
    
    $comentario = trim($_POST['comentario'] ?? '');
    $calificacion = (int)($_POST['calificacion'] ?? 5);
    
    // Validación
    if ($comentario === '') {
        echo json_encode(['ok' => false, 'msg' => 'El comentario no puede estar vacío']);
        exit;
    }
    
    if ($calificacion < 1 || $calificacion > 5) {
        echo json_encode(['ok' => false, 'msg' => 'La calificación debe estar entre 1 y 5']);
        exit;
    }
    
    // Insertar comentario en la base de datos
    $stmt = mysqli_prepare($link, 'INSERT INTO comentarios (usuario_id, comentario, calificacion, fecha) VALUES (?, ?, ?, NOW())');
    mysqli_stmt_bind_param($stmt, 'isi', $_SESSION['user_id'], $comentario, $calificacion);
    $ok = mysqli_stmt_execute($stmt);
    
    if ($ok) {
        $id = mysqli_insert_id($link);
        echo json_encode([
            'ok' => true, 
            'msg' => '¡Comentario publicado exitosamente!',
            'id' => $id
        ]);
    } else {
        echo json_encode(['ok' => false, 'msg' => 'Error al guardar el comentario']);
    }
    
    mysqli_stmt_close($stmt);
}

/**
 * READ: Listar todos los comentarios
 */
else if ($metodo === 'GET') {
    
    $limit = (int)($_GET['limit'] ?? 50);
    $limit = max(1, min(200, $limit));
    
    // Query con JOIN para obtener datos del usuario
    $sql = "SELECT c.id, c.comentario, c.calificacion, c.fecha,
                   u.nombre as usuario_nombre, u.id as usuario_id,
                   DATE_FORMAT(c.fecha, '%d/%m/%Y %H:%i') as fecha_formato
            FROM comentarios c
            INNER JOIN usuarios u ON c.usuario_id = u.id
            ORDER BY c.fecha DESC
            LIMIT $limit";
    
    $res = mysqli_query($link, $sql);
    if (!$res) {
        echo json_encode(['ok' => false, 'data' => [], 'msg' => 'Error en consulta']);
        exit;
    }
    
    $data = [];
    while ($row = mysqli_fetch_assoc($res)) {
        // Agregar flag indicando si el usuario actual es el dueño
        $row['es_dueno'] = isset($_SESSION['user_id']) && $_SESSION['user_id'] == $row['usuario_id'];
        $data[] = $row;
    }
    
    echo json_encode(['ok' => true, 'data' => $data]);
}

/**
 * UPDATE: Editar un comentario existente
 */
else if ($metodo === 'POST' && isset($_POST['_method']) && $_POST['_method'] === 'PUT') {
    
    // Verificar que el usuario esté logueado
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['ok' => false, 'msg' => 'Debes iniciar sesión']);
        exit;
    }
    
    $id = (int)($_POST['id'] ?? 0);
    $comentario = trim($_POST['comentario'] ?? '');
    $calificacion = (int)($_POST['calificacion'] ?? 5);
    
    // Validación
    if ($id <= 0) {
        echo json_encode(['ok' => false, 'msg' => 'ID inválido']);
        exit;
    }
    
    if ($comentario === '') {
        echo json_encode(['ok' => false, 'msg' => 'El comentario no puede estar vacío']);
        exit;
    }
    
    // Verificar que el comentario pertenezca al usuario actual (LÓGICA DE NEGOCIO)
    $stmt = mysqli_prepare($link, 'SELECT usuario_id FROM comentarios WHERE id = ?');
    mysqli_stmt_bind_param($stmt, 'i', $id);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    $row = mysqli_fetch_assoc($result);
    mysqli_stmt_close($stmt);
    
    if (!$row) {
        echo json_encode(['ok' => false, 'msg' => 'Comentario no encontrado']);
        exit;
    }
    
    if ($row['usuario_id'] != $_SESSION['user_id']) {
        echo json_encode(['ok' => false, 'msg' => 'No tienes permiso para editar este comentario']);
        exit;
    }
    
    // Actualizar el comentario
    $stmt = mysqli_prepare($link, 'UPDATE comentarios SET comentario = ?, calificacion = ? WHERE id = ?');
    mysqli_stmt_bind_param($stmt, 'sii', $comentario, $calificacion, $id);
    $ok = mysqli_stmt_execute($stmt);
    
    if ($ok) {
        echo json_encode(['ok' => true, 'msg' => 'Comentario actualizado exitosamente']);
    } else {
        echo json_encode(['ok' => false, 'msg' => 'Error al actualizar el comentario']);
    }
    
    mysqli_stmt_close($stmt);
}

/**
 * DELETE: Eliminar un comentario
 */
else if ($metodo === 'POST' && isset($_POST['_method']) && $_POST['_method'] === 'DELETE') {
    
    // Verificar que el usuario esté logueado
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['ok' => false, 'msg' => 'Debes iniciar sesión']);
        exit;
    }
    
    $id = (int)($_POST['id'] ?? 0);
    
    // Validación
    if ($id <= 0) {
        echo json_encode(['ok' => false, 'msg' => 'ID inválido']);
        exit;
    }
    
    // Verificar que el comentario pertenezca al usuario actual (LÓGICA DE NEGOCIO)
    $stmt = mysqli_prepare($link, 'SELECT usuario_id FROM comentarios WHERE id = ?');
    mysqli_stmt_bind_param($stmt, 'i', $id);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    $row = mysqli_fetch_assoc($result);
    mysqli_stmt_close($stmt);
    
    if (!$row) {
        echo json_encode(['ok' => false, 'msg' => 'Comentario no encontrado']);
        exit;
    }
    
    if ($row['usuario_id'] != $_SESSION['user_id']) {
        echo json_encode(['ok' => false, 'msg' => 'No tienes permiso para eliminar este comentario']);
        exit;
    }
    
    // Eliminar el comentario
    $stmt = mysqli_prepare($link, 'DELETE FROM comentarios WHERE id = ?');
    mysqli_stmt_bind_param($stmt, 'i', $id);
    $ok = mysqli_stmt_execute($stmt);
    
    if ($ok) {
        echo json_encode(['ok' => true, 'msg' => 'Comentario eliminado exitosamente']);
    } else {
        echo json_encode(['ok' => false, 'msg' => 'Error al eliminar el comentario']);
    }
    
    mysqli_stmt_close($stmt);
}

else {
    http_response_code(405);
    echo json_encode(['ok' => false, 'msg' => 'Método no permitido']);
}

mysqli_close($link);
