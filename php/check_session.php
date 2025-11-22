<?php
/**
 * VERIFICACIÓN DE SESIÓN
 * 
 * Funcionalidad: Verifica si hay un usuario con sesión activa
 * Características:
 * - Retorna datos del usuario si está logueado
 * - Respuesta en formato JSON
 */

header('Content-Type: application/json; charset=utf-8');

// Iniciar sesión
session_start();

// Verificar si existe sesión activa
if (isset($_SESSION['user_id']) && isset($_SESSION['user_nombre'])) {
    echo json_encode([
        'ok' => true,
        'logueado' => true,
        'usuario' => [
            'id' => $_SESSION['user_id'],
            'nombre' => $_SESSION['user_nombre'],
            'email' => $_SESSION['user_email']
        ]
    ]);
} else {
    echo json_encode([
        'ok' => true,
        'logueado' => false
    ]);
}
