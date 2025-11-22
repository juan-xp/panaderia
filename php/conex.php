<?php
/**
 * CONEXIÓN A BASE DE DATOS
 * 
 * Archivo de configuración para la conexión MySQL
 * Características:
 * - Conexión usando mysqli
 * - Manejo de errores
 * - Charset UTF-8
 * - Respuesta JSON en caso de error
 */

// Configuración de la base de datos
$host = 'mysql.inf.uct.cl';
$user = 'jcarrera';  
$pass = 'Sp4rkingmegaman*';      
$db   = 'jcarrera';

// Intentar conexión
$link = mysqli_connect($host, $user, $pass, $db);

// Verificar si la conexión fue exitosa
if (!$link) {
  http_response_code(500);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode(['ok' => false, 'msg' => 'Error de conexión DB']);
  exit;
}

// Establecer charset para manejar caracteres especiales (ñ, acentos, etc.)
mysqli_set_charset($link, 'utf8mb4');
