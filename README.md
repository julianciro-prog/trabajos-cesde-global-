# Sistema de Inventario con IA 🔐

## Descripción General
Sistema web completo de gestión de inventario con autenticación, roles de usuario y interface moderna. Proyecto optimizado y completamente funcional.

## ✨ Características Principales

### 1. **Autenticación Segura**
- Login y Registro de usuarios
- Validación de email y contraseña
- Selección de rol de usuario durante el registro
- Gestión de sesiones con localStorage

### 2. **Sistema de Roles**
- **Usuario**: Acceso básico (ver inventario, ver reportes)
- **Administrador Financiero**: Acceso completo (editar, generar reportes, gestión financiera)

### 3. **Interface Moderna y Responsiva**
- Diseño limpio y profesional
- Totalmente responsive (desktop, tablet, mobile)
- Animaciones suaves
- CSS variables para fácil personalización

### 4. **Gestión de Datos**
- Almacenamiento en localStorage
- Múltiples claves de almacenamiento para diferentes tipos de datos
- Persistencia de sesiones

## 📁 Estructura del Proyecto

```
sistema inventario con ia/
├── index.html          # Archivo principal HTML (248 líneas)
├── style.css           # Estilos CSS modernos (485 líneas)
├── app.js              # Lógica principal (359 líneas)
└── README.md           # Este archivo
```

## 🚀 Cómo Usar

### 1. Abrir la Aplicación
Abre el archivo `index.html` en tu navegador web.

```bash
# En Windows, simplemente haz doble clic en index.html
# O arrastra el archivo a tu navegador
```

### 2. Registrarse
1. Haz clic en "Regístrate aquí"
2. Completa el formulario con:
   - Nombre completo
   - Correo electrónico válido
   - Contraseña (mínimo 6 caracteres)
   - Confirmar contraseña
   - Seleccionar rol (Usuario o Admin Financiero)
3. Haz clic en "Registrarse"

### 3. Iniciar Sesión
1. Usa el correo y contraseña que registraste
2. Haz clic en "Ingresar"

### 4. Explorar la Aplicación
- **Inicio**: Ver información personal
- **Productos**: Gestión de productos (en desarrollo)
- **Reportes**: Reportes del inventario (en desarrollo)
- **Administración** (Solo Admins): Panel financiero (en desarrollo)

## 💾 Datos de Almacenamiento (localStorage)

```javascript
// Clave 1: Array de todos los usuarios
localStorage.getItem('users')
// Ej: [{ id, nombre, email, password, role, fechaRegistro }, ...]

// Clave 2: Usuario individual
localStorage.getItem('user_{id}')
// Ej: { id, nombre, email, password, role, fechaRegistro }

// Clave 3: Registro de usuario
localStorage.getItem('user_registro_{email}')
// Ej: { timestamp, userId, email, role }

// Clave 4: Sesión actual
localStorage.getItem('userSession')
// Ej: { id, nombre, email, role, fechaLogin }
```

## 🛠️ Tecnologías Utilizadas

- **Frontend**: HTML5, CSS3, JavaScript ES6+
- **Storage**: localStorage (navegador)
- **Estilos**: CSS con variables y animaciones
- **Compatibilidad**: Todos los navegadores modernos

## 📋 Validaciones Implementadas

### Login
✅ Email válido
✅ Campos requeridos
✅ Usuario existe en la base de datos
✅ Contraseña correcta

### Registro
✅ Nombre con mínimo 3 caracteres
✅ Email válido
✅ Email no duplicado
✅ Contraseña mínimo 6 caracteres
✅ Confirmación de contraseña coincide
✅ Todos los campos requeridos

## 🔒 Seguridad

⚠️ **Nota Importante**: 
- Este proyecto almacena contraseñas en texto plano (localStorage)
- Para producción, NUNCA guardes contraseñas sin encriptar
- Usa un backend seguro con autenticación JWT o similar
- Implementa HTTPS para conexiones seguras

## 🎨 Personalización

### Cambiar Colores
Edita las variables CSS en `style.css`:

```css
:root {
    --primary-color: #2563eb;      /* Azul principal */
    --primary-hover: #1d4ed8;      /* Azul hover */
    --secondary-color: #64748b;    /* Gris secundario */
    --danger-color: #ef4444;       /* Rojo peligro */
    --success-color: #10b981;      /* Verde éxito */
    /* ... más variables */
}
```

### Agregar Nuevas Secciones
1. Abre `index.html`
2. Agrega un nuevo `<section>` en la aplicación principal
3. Anade el enlace en la navegación
4. Actualiza la lógica en `app.js` si es necesario

## 📊 Módulos JavaScript

### `utils` - Utilidades
- `isValidEmail()` - Valida formato de email
- `generateId()` - Genera IDs únicos
- `formatDate()` - Formatea fechas
- `formatCurrency()` - Formatea moneda
- `objectToParams()` - Convierte objetos a URL params

### `auth` - Autenticación
- `init()` - Inicializa listeners
- `handleLogin()` - Procesa login
- `handleRegister()` - Procesa registro
- `toggleForms()` - Cambia entre formularios
- `logout()` - Cierra sesión
- `hasPermission()` - Verifica permisos

### `app` - Aplicación Principal
- `init()` - Inicializa la app
- `showAuthModule()` - Muestra login
- `showMainApp()` - Muestra aplicación
- `navigateToSection()` - Navega entre secciones
- `updateUserInfo()` - Actualiza datos del usuario
- `setupEventListeners()` - Configura eventos

## 🐛 Solución de Problemas

### "No puedo iniciar sesión"
- Verifica que el correo sea correcto
- Asegúrate de haber registrado la cuenta primero
- Comprueba que la contraseña sea exacta

### "Mi sesión no se guarda"
- Verifica que localStorage esté habilitado en tu navegador
- No uses la navegación privada/incógnito
- Limpia el caché del navegador

### "No veo el menú de Admin"
- Solo aparece para usuarios con rol "Admin Financiero"
- Registra una nueva cuenta seleccionando ese rol

## 📱 Responsividad

La aplicación es totalmente responsive:
- **Desktop** (> 1200px): Vista completa
- **Tablet** (768px - 1200px): Optimizado
- **Mobile** (< 480px): Interfaz móvil completa

## 🔄 Próximas Mejoras

- [ ] Conectar con backend real (Node.js, Python, etc.)
- [ ] Encriptación de contraseñas
- [ ] Autenticación JWT
- [ ] Base de datos (MongoDB, PostgreSQL, etc.)
- [ ] Sistema de notificaciones
- [ ] Exportar datos a PDF/Excel
- [ ] Modo oscuro
- [ ] Internacionalización (i18n)

## 📄 Licencia

Proyecto de demostración. Libre para usar y modificar.

## 🤝 Soporte

Para reportar errores o sugerencias, revisa el código y ajusta según tus necesidades.

---

**Última actualización**: 2026  
**Versión**: 1.0.0 (Refactorizada y Optimizada)  
**Estado**: ✅ Listo para Ejecutar
