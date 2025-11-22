<?php
/**
 * REGISTRO DE USUARIOS
 * 
 * Funcionalidad: Registra nuevos usuarios en la base de datos
 * Características:
 * - Validación de datos del formulario
 * - Verificación de email único
 * - Encriptación bcrypt para contraseñas
 * - Respuesta en formato JSON
 */

// Habilitar reporte de errores para debugging
error_reporting(E_ALL);
ini_set('display_errors', 0); // No mostrar errores directamente
ini_set('log_errors', 1);

// Capturar cualquier salida no deseada
ob_start();

header('Content-Type: application/json; charset=utf-8');

try {
    require __DIR__ . '/conex.php';
} catch (Exception $e) {
    ob_end_clean();
    echo json_encode(['ok' => false, 'msg' => 'Error de conexión', 'error' => $e->getMessage()]);
    exit;
}

// Verificar que sea una petición POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    ob_end_clean();
    http_response_code(405);
    echo json_encode(['ok' => false, 'msg' => 'Método no permitido']);
    exit;
}

// Obtener y sanitizar datos del formulario
$nombre = trim($_POST['nombre'] ?? '');
$email = trim($_POST['email'] ?? '');
$password = trim($_POST['password'] ?? '');

// Validación de campos requeridos
if ($nombre === '' || $email === '' || $password === '') {
    ob_end_clean();
    echo json_encode(['ok' => false, 'msg' => 'Todos los campos son obligatorios']);
    exit;
}

// Validación de formato de email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    ob_end_clean();
    echo json_encode(['ok' => false, 'msg' => 'Email inválido']);
    exit;
}

// Validación de longitud de contraseña (mínimo 6 caracteres)
if (strlen($password) < 6) {
    ob_end_clean();
    echo json_encode(['ok' => false, 'msg' => 'La contraseña debe tener al menos 6 caracteres']);
    exit;
}

// Verificar si el email ya existe en la base de datos
$stmt = mysqli_prepare($link, 'SELECT id FROM usuarios WHERE email = ?');
mysqli_stmt_bind_param($stmt, 's', $email);
mysqli_stmt_execute($stmt);
mysqli_stmt_store_result($stmt);

if (mysqli_stmt_num_rows($stmt) > 0) {
    mysqli_stmt_close($stmt);
    ob_end_clean();
    echo json_encode(['ok' => false, 'msg' => 'Este email ya está registrado']);
    exit;
}
mysqli_stmt_close($stmt);

// Encriptar contraseña con bcrypt (seguro)
$password_hash = password_hash($password, PASSWORD_DEFAULT);

// Insertar nuevo usuario usando prepared statement
$stmt = mysqli_prepare($link, 'INSERT INTO usuarios (nombre, email, password, fecha_registro) VALUES (?, ?, ?, NOW())');
if (!$stmt) {
    ob_end_clean();
    echo json_encode(['ok' => false, 'msg' => 'Error preparando consulta', 'error' => mysqli_error($link)]);
    exit;
}

mysqli_stmt_bind_param($stmt, 'sss', $nombre, $email, $password_hash);
$ok = mysqli_stmt_execute($stmt);

if ($ok) {
    ob_end_clean(); // Limpiar buffer de salida
    echo json_encode(['ok' => true, 'msg' => '¡Registro exitoso! Ya puedes iniciar sesión']);
} else {
    // Mostrar error específico de MySQL para debugging
    $error_msg = mysqli_stmt_error($stmt);
    $mysql_errno = mysqli_stmt_errno($stmt);
    ob_end_clean(); // Limpiar buffer de salida
    echo json_encode([
        'ok' => false, 
        'msg' => 'Error al registrar usuario', 
        'error_detail' => $error_msg,
        'error_code' => $mysql_errno
    ]);
}

mysqli_stmt_close($stmt);
mysqli_close($link);
