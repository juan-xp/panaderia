-- Script SQL para actualizar la base de datos
-- Ejecutar DESPUÉS de haber ejecutado database.sql

-- ===========================================================
-- TABLA DE PEDIDOS
-- ===========================================================
-- Almacena los pedidos realizados por los clientes
-- Incluye información de entrega y productos en formato JSON

CREATE TABLE IF NOT EXISTS pedidos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL COMMENT 'Nombre completo del cliente',
    telefono VARCHAR(20) NOT NULL COMMENT 'Teléfono de contacto',
    direccion TEXT NOT NULL COMMENT 'Dirección de entrega',
    metodo_pago VARCHAR(50) NOT NULL COMMENT 'Método de pago seleccionado',
    comentarios TEXT COMMENT 'Comentarios adicionales del pedido',
    total DECIMAL(10,2) NOT NULL COMMENT 'Total del pedido en pesos',
    productos JSON NOT NULL COMMENT 'Array de productos en formato JSON',
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora del pedido',
    estado VARCHAR(20) DEFAULT 'pendiente' COMMENT 'Estado del pedido',
    INDEX idx_fecha (fecha),
    INDEX idx_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===========================================================
-- VERIFICACIÓN DE TABLAS
-- ===========================================================
-- Ejecuta este query para verificar que todas las tablas existen:
-- SHOW TABLES;

-- Debería mostrar:
-- - comentarios
-- - contactos  
-- - pedidos
-- - usuarios
