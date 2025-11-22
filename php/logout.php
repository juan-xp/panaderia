<?php
/**
 * LOGOUT DE USUARIOS
 * 
 * Funcionalidad: Cierra la sesión del usuario actual
 * Características:
 * - Destruye la sesión PHP
 * - Elimina todas las variables de sesión
 * - Respuesta en formato JSON
 */

header('Content-Type: application/json; charset=utf-8');

// Iniciar sesión para poder destruirla
session_start();

// Destruir todas las variables de sesión
$_SESSION = array();

// Si se desea destruir la sesión completamente, borrar también la cookie de sesión
if (isset($_COOKIE[session_name()])) {
    setcookie(session_name(), '', time()-3600, '/');
}

// Finalmente, destruir la sesión
session_destroy();

echo json_encode(['ok' => true, 'msg' => 'Sesión cerrada correctamente']);
