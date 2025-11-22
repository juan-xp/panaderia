<?php
/**
 * LOGIN DE USUARIOS
 * 
 * Funcionalidad: Autentica usuarios y crea sesiones
 * Características:
 * - Validación de credenciales
 * - Verificación de contraseña con MD5
 * - Creación de sesión PHP
 * - Respuesta en formato JSON
 */

header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/conex.php';

// Iniciar sesión PHP
session_start();

// Verificar que sea una petición POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'msg' => 'Método no permitido']);
    exit;
}

// Obtener y sanitizar datos del formulario
$email = trim($_POST['email'] ?? '');
$password = trim($_POST['password'] ?? '');

// Validación de campos requeridos
if ($email === '' || $password === '') {
    echo json_encode(['ok' => false, 'msg' => 'Email y contraseña son obligatorios']);
    exit;
}

// Buscar usuario en la base de datos con prepared statement
$stmt = mysqli_prepare($link, 'SELECT id, nombre, email, password FROM usuarios WHERE email = ?');
mysqli_stmt_bind_param($stmt, 's', $email);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);

// Verificar si se encontró el usuario
if ($row = mysqli_fetch_assoc($result)) {
    // Verificar contraseña con hash
    if (password_verify($password, $row['password'])) {
        // Credenciales correctas: crear sesión
        $_SESSION['user_id'] = $row['id'];
        $_SESSION['user_nombre'] = $row['nombre'];
        $_SESSION['user_email'] = $row['email'];
        
        echo json_encode([
            'ok' => true, 
            'msg' => '¡Bienvenido ' . $row['nombre'] . '!',
            'usuario' => [
                'id' => $row['id'],
                'nombre' => $row['nombre'],
                'email' => $row['email']
            ]
        ]);
    } else {
        // Contraseña incorrecta
        echo json_encode(['ok' => false, 'msg' => 'Email o contraseña incorrectos']);
    }
} else {
    // Usuario no encontrado
    echo json_encode(['ok' => false, 'msg' => 'Email o contraseña incorrectos']);
}

mysqli_stmt_close($stmt);
mysqli_close($link);
