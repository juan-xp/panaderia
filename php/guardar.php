<?php
/**
 * GUARDAR MENSAJES DE CONTACTO
 * 
 * Funcionalidad: Guarda mensajes del formulario de contacto en la BD
 * Método: POST
 * Características:
 * - Validación de datos
 * - Validación de email
 * - Prepared statements para seguridad
 * - Respuesta en formato JSON
 * 
 * REQUISITO: Fetch API con JSON
 */

header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/conex.php';

// Verificar que sea una petición POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'msg' => 'Método no permitido']);
    exit;
}

// Obtener y sanitizar datos del formulario
$nombre  = trim($_POST['nombre']  ?? '');
$email   = trim($_POST['email']   ?? '');
$mensaje = trim($_POST['mensaje'] ?? '');

// Validación de campos requeridos
if ($nombre === '' || $email === '' || $mensaje === '') {
  echo json_encode(['ok'=>false,'msg'=>'Campos incompletos']);
  exit;
}

// Validación de formato de email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
  echo json_encode(['ok'=>false,'msg'=>'Email inválido']);
  exit;
}

// Insertar en base de datos usando prepared statement (previene SQL Injection)
$stmt = mysqli_prepare($link, 'INSERT INTO contactos (nombre, email, mensaje, fecha) VALUES (?, ?, ?, NOW())');
if (!$stmt) {
  echo json_encode(['ok'=>false,'msg'=>'Error preparando consulta']);
  exit;
}

// Vincular parámetros (sss = 3 strings)
mysqli_stmt_bind_param($stmt, 'sss', $nombre, $email, $mensaje);
$ok = mysqli_stmt_execute($stmt);

// Retornar respuesta en JSON
if ($ok) {
  echo json_encode(['ok'=>true,'msg'=>'Mensaje guardado correctamente']);
} else {
  echo json_encode(['ok'=>false,'msg'=>'No se pudo guardar el mensaje']);
}

mysqli_stmt_close($stmt);
mysqli_close($link);
