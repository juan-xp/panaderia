<?php
/**
 * LISTAR MENSAJES DE CONTACTO
 * 
 * Funcionalidad: Obtiene todos los mensajes de contacto de la BD
 * Método: GET
 * Características:
 * - Límite configurable de resultados
 * - Formato de fecha legible
 * - Respuesta en formato JSON
 * 
 * REQUISITO: Fetch API con JSON
 */

header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/conex.php';

// Verificar que sea una petición GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'msg' => 'Método no permitido']);
    exit;
}

// Obtener límite de resultados (por defecto 50, máximo 200)
$limit = (int)($_GET['limit'] ?? 50);
$limit = max(1, min(200, $limit)); // Entre 1 y 200

// Query con formato de fecha legible
$sql = "SELECT id, nombre, email, mensaje, DATE_FORMAT(fecha, '%d/%m/%Y %H:%i') as fecha_formato
        FROM contactos 
        ORDER BY fecha DESC 
        LIMIT $limit";

$res = mysqli_query($link, $sql);

// Verificar si hubo error en la consulta
if (!$res) {
  echo json_encode(['ok'=>false,'data'=>[],'msg'=>'Error en consulta: ' . mysqli_error($link)]);
  mysqli_close($link);
  exit;
}

// Construir array con los resultados
$data = [];
while ($row = mysqli_fetch_assoc($res)) {
  $data[] = $row;
}

// Retornar respuesta en JSON
echo json_encode(['ok'=>true,'data'=>$data]);
mysqli_close($link);
