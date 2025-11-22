<?php
/**
 * GUARDAR PEDIDOS
 * 
 * Funcionalidad: Guarda pedidos del carrito en la base de datos
 * Método: POST
 * Características:
 * - Validación de datos del pedido
 * - Almacenamiento de productos en formato JSON
 * - Cálculo de total
 * - Prepared statements para seguridad
 * - Respuesta en formato JSON
 */

header('Content-Type: application/json; charset=utf-8');

// Habilitar reporte de errores para debugging
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);

// Capturar salida no deseada
ob_start();

try {
    require __DIR__ . '/conex.php';
} catch (Exception $e) {
    ob_end_clean();
    echo json_encode(['ok' => false, 'msg' => 'Error de conexión a la base de datos']);
    exit;
}

// Verificar que sea una petición POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    ob_end_clean();
    http_response_code(405);
    echo json_encode(['ok' => false, 'msg' => 'Método no permitido']);
    exit;
}

// Obtener datos del formulario
$nombre = trim($_POST['nombre'] ?? '');
$telefono = trim($_POST['telefono'] ?? '');
$direccion = trim($_POST['direccion'] ?? '');
$metodoPago = trim($_POST['metodo_pago'] ?? '');
$comentarios = trim($_POST['comentarios'] ?? '');
$total = floatval($_POST['total'] ?? 0);
$productosJson = $_POST['productos'] ?? '';

// Validación de campos requeridos
if ($nombre === '') {
    ob_end_clean();
    echo json_encode(['ok' => false, 'msg' => 'El nombre es obligatorio']);
    exit;
}

if ($telefono === '') {
    ob_end_clean();
    echo json_encode(['ok' => false, 'msg' => 'El teléfono es obligatorio']);
    exit;
}

if ($direccion === '') {
    ob_end_clean();
    echo json_encode(['ok' => false, 'msg' => 'La dirección es obligatoria']);
    exit;
}

if ($metodoPago === '') {
    ob_end_clean();
    echo json_encode(['ok' => false, 'msg' => 'Debe seleccionar un método de pago']);
    exit;
}

if ($total <= 0) {
    ob_end_clean();
    echo json_encode(['ok' => false, 'msg' => 'El total del pedido es inválido']);
    exit;
}

// Validar que productos sea un JSON válido
$productos = json_decode($productosJson, true);
if ($productos === null || !is_array($productos) || count($productos) === 0) {
    ob_end_clean();
    echo json_encode(['ok' => false, 'msg' => 'El carrito está vacío o los datos de productos son inválidos']);
    exit;
}

// Insertar pedido en la base de datos
$stmt = mysqli_prepare($link, 
    'INSERT INTO pedidos (nombre, telefono, direccion, metodo_pago, comentarios, total, productos, fecha, estado) 
     VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), "pendiente")'
);

if (!$stmt) {
    ob_end_clean();
    echo json_encode([
        'ok' => false, 
        'msg' => 'Error preparando consulta',
        'error' => mysqli_error($link)
    ]);
    exit;
}

// Vincular parámetros
mysqli_stmt_bind_param($stmt, 'sssssds', 
    $nombre, 
    $telefono, 
    $direccion, 
    $metodoPago, 
    $comentarios, 
    $total, 
    $productosJson
);

$ok = mysqli_stmt_execute($stmt);

if ($ok) {
    $pedido_id = mysqli_insert_id($link);
    ob_end_clean();
    echo json_encode([
        'ok' => true, 
        'msg' => '¡Pedido registrado exitosamente!',
        'pedido_id' => $pedido_id,
        'total' => $total,
        'metodo_pago' => $metodoPago
    ]);
} else {
    $error_msg = mysqli_stmt_error($stmt);
    ob_end_clean();
    echo json_encode([
        'ok' => false, 
        'msg' => 'Error al guardar el pedido',
        'error' => $error_msg
    ]);
}

mysqli_stmt_close($stmt);
mysqli_close($link);
