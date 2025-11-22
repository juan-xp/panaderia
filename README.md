# 🍞 LA MIGA DE ORO - Panadería Artesanal

## 📚 Proyecto Semestral - Desarrollo Web

Este proyecto es una aplicación web completa para una panadería artesanal que cumple con todos los requisitos técnicos académicos.

---

## ✅ Requisitos Técnicos Implementados

### 1. **HTML y CSS con Bootstrap**
- ✅ Sistema de grillas de Bootstrap (Container, Row, Col)
- ✅ Responsividad completa para móviles
- ✅ 4 Propiedades/componentes adicionales de Bootstrap:
  - **Navbar** con hamburger menu responsive
  - **Cards** para productos
  - **Modal** para login/registro y carrito
  - **Badge** para contador del carrito
- ✅ Diseño visual preservado (colores, tipografías, distribución)
- ✅ Código comentado indicando uso de Bootstrap

### 2. **JavaScript Refactorizado**
- ✅ Todo el código JS sin inline HTML
- ✅ Uso exclusivo de `addEventListener` para eventos
- ✅ Código limpio y bien organizado
- ✅ Funcionalidad completa mantenida

### 3. **Conexión Asíncrona (Fetch API + JSON)**
- ✅ Todos los formularios usan `fetch()` en lugar de submit tradicional
- ✅ Intercambio de datos en formato JSON
- ✅ Manejo de respuestas asíncronas

### 4. **Backend PHP y Base de Datos**

#### Sesiones:
- ✅ Sistema completo de Login/Registro
- ✅ Encriptación MD5 para contraseñas
- ✅ Manejo de sesiones PHP
- ✅ Verificación de usuario logueado

#### CRUD Completo:
- ✅ **CREATE**: Crear comentarios/reseñas
- ✅ **READ**: Listar todos los comentarios
- ✅ **UPDATE**: Editar comentarios propios
- ✅ **DELETE**: Eliminar comentarios propios

#### Lógica de Negocio:
- ✅ Solo usuarios logueados pueden comentar
- ✅ Solo el dueño del comentario puede editarlo/eliminarlo
- ✅ Validaciones del lado del servidor

### 5. **Framework Adicional: SweetAlert2**
- ✅ Reemplazo de alertas nativas
- ✅ Alertas visuales mejoradas
- ✅ Integración con el diseño del sitio

### 6. **Documentación**
- ✅ Código JavaScript comentado
- ✅ Código PHP documentado
- ✅ Explicación de funciones principales

---

## 🗄️ Estructura de Base de Datos

### Tablas necesarias:

```sql
-- Ejecutar el archivo database.sql para crear las tablas automáticamente
```

1. **usuarios**
   - id (INT, PRIMARY KEY, AUTO_INCREMENT)
   - nombre (VARCHAR)
   - email (VARCHAR, UNIQUE)
   - password (VARCHAR - MD5)
   - fecha_registro (DATETIME)

2. **comentarios**
   - id (INT, PRIMARY KEY, AUTO_INCREMENT)
   - usuario_id (INT, FOREIGN KEY)
   - comentario (TEXT)
   - calificacion (TINYINT)
   - fecha (DATETIME)

3. **contactos**
   - id (INT, PRIMARY KEY, AUTO_INCREMENT)
   - nombre (VARCHAR)
   - email (VARCHAR)
   - mensaje (TEXT)
   - asunto (VARCHAR)
   - fecha (DATETIME)

---

## 🚀 Instalación

### Paso 1: Configurar Base de Datos

1. Abre `conex.php` y configura tus credenciales:

```php
$host = 'tu_host';
$user = 'tu_usuario';
$pass = 'tu_contraseña';
$db   = 'tu_base_de_datos';
```

2. Ejecuta el script SQL:

```bash
mysql -u usuario -p nombre_bd < database.sql
```

O importa `database.sql` desde phpMyAdmin.

### Paso 2: Estructura de Archivos

Asegúrate de que todos los archivos estén en el mismo directorio:

```
proyecto/
├── index.html
├── estilos.css
├── script.js
├── conex.php
├── login.php
├── registro.php
├── logout.php
├── check_session.php
├── comentarios.php
├── guardar.php
├── listar.php
├── database.sql
└── img/
    ├── hero-bg.jpg
    ├── panadero.jpg
    ├── hogaza.jpg
    ├── croissant.jpg
    ├── baguette.jpg
    ├── torta.jpg
    ├── centeno.jpg
    └── muffin.jpg
```

### Paso 3: Servidor Web

Coloca el proyecto en tu servidor web (Apache, Nginx, etc.) o usa el servidor PHP integrado:

```bash
php -S localhost:8000
```

Luego abre: `http://localhost:8000`

---

## 🎯 Funcionalidades Principales

### 1. Sistema de Carrito
- Agregar productos al carrito
- Ver carrito con totales
- Cálculo automático de envío
- Persistencia con localStorage

### 2. Autenticación
- Registro de nuevos usuarios
- Login con validación
- Sesiones persistentes
- Logout

### 3. Comentarios/Reseñas (CRUD)
- Solo usuarios logueados pueden comentar
- Calificación con estrellas (1-5)
- Editar comentarios propios
- Eliminar comentarios propios
- Ver todos los comentarios

### 4. Contacto
- Formulario de contacto
- Guardado en base de datos
- Listado de mensajes recibidos

---

## 🎨 Diseño Visual Preservado

El diseño original ha sido completamente preservado:
- ✅ Colores corporativos mantenidos
- ✅ Tipografías originales (Lato + Playfair Display)
- ✅ Distribución visual idéntica
- ✅ Identidad visual coherente

Todos los cambios son **internos** (código backend y lógica) sin afectar la apariencia visual.

---

## 📱 Responsividad

El sitio es completamente responsive gracias a Bootstrap:
- Móviles: 1 columna
- Tablets: 2 columnas
- Desktop: 3 columnas
- Navbar con menú hamburguesa en móviles

---

## 🔒 Seguridad

### Implementado:
- ✅ Prepared statements para prevenir SQL Injection
- ✅ Validación de datos del lado del servidor
- ✅ Encriptación MD5 para contraseñas
- ✅ Verificación de permisos (solo dueño puede editar/eliminar)
- ✅ Sesiones PHP seguras

### Nota sobre MD5:
MD5 se usa por requisito académico. En producción, se recomienda usar `password_hash()` y `password_verify()` de PHP.

---

## 📖 Uso del Sistema

### Para Usuarios:

1. **Registrarse**: Click en "Registro" → Completar formulario
2. **Login**: Click en "Login" → Ingresar credenciales
3. **Comentar**: Ir a "Reseñas" → Escribir comentario y calificar
4. **Editar Comentario**: Click en "Editar" en tu propio comentario
5. **Eliminar Comentario**: Click en "Eliminar" en tu propio comentario
6. **Agregar al Carrito**: Click en "Añadir" en cualquier producto
7. **Ver Carrito**: Click en el icono del carrito
8. **Hacer Pedido**: Completar formulario en el carrito

---

## 🛠️ Tecnologías Utilizadas

### Frontend:
- HTML5
- CSS3
- Bootstrap 5.3
- JavaScript ES6+
- SweetAlert2

### Backend:
- PHP 7.4+
- MySQL 5.7+
- JSON

### Características:
- Fetch API
- LocalStorage
- Sesiones PHP
- Prepared Statements
- CRUD Completo

---

## 📝 Comentarios en el Código

Todo el código está documentado:

### JavaScript:
- Cada función tiene comentario JSDoc
- Bloques de código organizados por sección
- Requisitos técnicos marcados con comentarios

### PHP:
- Cada archivo tiene header explicativo
- Funcionalidades documentadas
- Validaciones explicadas

### HTML:
- Secciones marcadas con comentarios
- Uso de Bootstrap indicado
- Componentes identificados

---

## 🐛 Solución de Problemas

### Error de conexión a BD:
Verifica las credenciales en `conex.php`

### Las tablas no existen:
Ejecuta el script `database.sql`

### SweetAlert2 no funciona:
Verifica que la CDN esté cargando correctamente

### Sesión no persiste:
Verifica que PHP tenga permisos para crear sesiones

---

## 👨‍💻 Desarrollo

Proyecto desarrollado para cumplir con los requisitos académicos de:
- Desarrollo Web
- Programación Backend
- Bases de Datos
- Frameworks Frontend

---

## 📄 Licencia

Proyecto académico - 2023

---

## 🙋‍♂️ Soporte

Para dudas o problemas, revisar el código comentado o consultar la documentación de:
- [Bootstrap 5](https://getbootstrap.com/docs/5.3/)
- [SweetAlert2](https://sweetalert2.github.io/)
- [Fetch API](https://developer.mozilla.org/es/docs/Web/API/Fetch_API)
