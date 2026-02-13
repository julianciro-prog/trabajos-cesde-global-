/**
 * ==========================================
 * SISTEMA DE INVENTARIO CON IA
 * Aplicación Principal - app.js
 * ==========================================
 * 
 * Módulo principal que gestiona:
 * - Inicialización de la aplicación
 * - Autenticación y autorización
 * - Navegación y enrutamiento
 * - Persistencia de datos (localStorage)
 */

// ==================== ESTADO GLOBAL ====================
let currentUser = null;

// ==================== UTILIDADES ====================
/**
 * Objeto con funciones de utilidad general
 */
const utils = {
    /**
     * Valida formato de email
     * @param {string} email - Email a validar
     * @returns {boolean} True si es válido
     */
    isValidEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    },

    /**
     * Genera un ID único
     * @returns {string} ID único generado
     */
    generateId() {
        return `_${Math.random().toString(36).substr(2, 9)}_${Date.now()}`;
    },

    /**
     * Formatea una fecha
     * @param {string|Date} date - Fecha a formatear
     * @returns {string} Fecha formateada
     */
    formatDate(date) {
        return new Date(date).toLocaleDateString('es-ES');
    },

    /**
     * Formatea un valor a moneda
     * @param {number} amount - Cantidad a formatear
     * @returns {string} Cantidad formateada
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat('es-ES', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    },

    /**
     * Convierte objeto a parámetros URL
     * @param {object} obj - Objeto a convertir
     * @returns {string} Parámetros URL
     */
    objectToParams(obj) {
        return new URLSearchParams(obj).toString();
    }
};

// ==================== MÓDULO DE AUTENTICACIÓN ====================
/**
 * Módulo que gestiona:
 * - Login y registro de usuarios
 * - Gestión de roles y permisos
 * - Persistencia de sesiones
 */
const auth = {
    // Definición de roles y permisos
    roles: {
        usuario: {
            id: 'usuario',
            nombre: '👤 Usuario',
            permisos: [
                'registrar_ingresos',
                'registrar_gastos',
                'crear_categorias',
                'definir_presupuesto',
                'visualizar_balance',
                'consultar_historial',
                'filtrar_por_fecha',
                'filtrar_por_categoria'
            ]
        },
        admin_financiero: {
            id: 'admin_financiero',
            nombre: '💼 Admin Financiero',
            permisos: [
                'registrar_ingresos',
                'registrar_gastos',
                'crear_categorias',
                'editar_categorias',
                'eliminar_categorias',
                'definir_presupuesto',
                'editar_presupuesto',
                'visualizar_balance',
                'consultar_historial',
                'filtrar_por_fecha',
                'filtrar_por_categoria',
                'generar_reportes',
                'gestionar_usuarios',
                'gestionar_finanzas',
                'ver_auditorias'
            ]
        }
    },

    // Base de usuarios desde localStorage
    users: JSON.parse(localStorage.getItem('users')) || [],

    /**
     * Inicializa los listeners de eventos de autenticación
     */
    init() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');

        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister();
            });
        }
    },

    /**
     * Alterna entre formularios de login y registro
     * @param {Event} e - Evento del click
     */
    toggleForms(e) {
        e.preventDefault();
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');

        const isLoginVisible = loginForm.style.display !== 'none';

        if (isLoginVisible) {
            loginForm.style.display = 'none';
            registerForm.style.display = 'block';
        } else {
            loginForm.style.display = 'block';
            registerForm.style.display = 'none';
        }

        this.clearAllErrors();
    },

    /**
     * Maneja el evento de login
     */
    handleLogin() {
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;

        this.clearAllErrors();

        // Validación
        if (!email || !password) {
            this.showFormError('login', 'Todos los campos son requeridos');
            return;
        }

        if (!utils.isValidEmail(email)) {
            this.showFieldError('loginEmail', 'Correo electrónico inválido');
            return;
        }

        // Buscar usuario
        const user = this.users.find(u => u.email === email && u.password === password);

        if (!user) {
            this.showFormError('login', 'Correo o contraseña incorrectos');
            return;
        }

        // Guardar sesión
        currentUser = {
            id: user.id,
            nombre: user.nombre,
            email: user.email,
            role: user.role,
            fechaLogin: new Date().toISOString()
        };

        localStorage.setItem('userSession', JSON.stringify(currentUser));

        // Mostrar éxito y cambiar vista
        this.showSuccess('login', 'Sesión iniciada correctamente');
        setTimeout(() => {
            app.showMainApp();
            app.setupEventListeners();
            app.updateUserInfo();
        }, 800);
    },

    /**
     * Maneja el evento de registro
     */
    handleRegister() {
        const nombre = document.getElementById('registerName').value.trim();
        const email = document.getElementById('registerEmail').value.trim();
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('registerConfirmPassword').value;
        const role = document.querySelector('input[name="role"]:checked').value;

        this.clearAllErrors();

        // Validaciones
        if (!nombre || !email || !password || !confirmPassword) {
            this.showFormError('register', 'Todos los campos son requeridos');
            return;
        }

        if (nombre.length < 3) {
            this.showFieldError('registerName', 'El nombre debe tener al menos 3 caracteres');
            return;
        }

        if (!utils.isValidEmail(email)) {
            this.showFieldError('registerEmail', 'Correo electrónico inválido');
            return;
        }

        if (password.length < 6) {
            this.showFieldError('registerPassword', 'La contraseña debe tener al menos 6 caracteres');
            return;
        }

        if (password !== confirmPassword) {
            this.showFieldError('registerConfirmPassword', 'Las contraseñas no coinciden');
            return;
        }

        if (this.users.find(u => u.email === email)) {
            this.showFieldError('registerEmail', 'Este correo ya está registrado');
            return;
        }

        // Crear usuario
        const newUser = {
            id: utils.generateId(),
            nombre: nombre,
            email: email,
            password: password,
            role: role,
            fechaRegistro: new Date().toISOString()
        };

        // Guardar en storage
        this.users.push(newUser);
        localStorage.setItem('users', JSON.stringify(this.users));
        localStorage.setItem(`user_${newUser.id}`, JSON.stringify(newUser));
        localStorage.setItem(`user_registro_${newUser.email}`, JSON.stringify({
            timestamp: new Date().toISOString(),
            userId: newUser.id,
            email: newUser.email,
            role: newUser.role
        }));

        // Iniciar sesión automáticamente
        this.showSuccess('register', 'Cuenta creada correctamente. Iniciando sesión...');
        
        setTimeout(() => {
            currentUser = {
                id: newUser.id,
                nombre: newUser.nombre,
                email: newUser.email,
                role: newUser.role,
                fechaLogin: new Date().toISOString()
            };

            localStorage.setItem('userSession', JSON.stringify(currentUser));
            app.showMainApp();
            app.setupEventListeners();
            app.updateUserInfo();
        }, 1000);
    },

    /**
     * Muestra un error en un campo específico
     * @param {string} fieldId - ID del campo
     * @param {string} message - Mensaje de error
     */
    showFieldError(fieldId, message) {
        const errorElement = document.getElementById(`${fieldId}Error`);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.classList.add('show');
        }
    },

    /**
     * Muestra un error general del formulario
     * @param {string} form - Tipo de formulario (login/register)
     * @param {string} message - Mensaje de error
     */
    showFormError(form, message) {
        const errorElement = document.getElementById(`${form}FormError`);
        if (errorElement) {
            errorElement.textContent = '❌ ' + message;
            errorElement.classList.add('show');
        }
    },

    /**
     * Muestra un mensaje de éxito
     * @param {string} form - Tipo de formulario
     * @param {string} message - Mensaje de éxito
     */
    showSuccess(form, message) {
        const successElement = document.getElementById(`${form}Success`);
        if (successElement) {
            successElement.textContent = '✓ ' + message;
            successElement.classList.add('show');
        }
    },

    /**
     * Limpia todos los mensajes de error
     */
    clearAllErrors() {
        document.querySelectorAll('.error-message').forEach(el => {
            el.classList.remove('show');
            el.textContent = '';
        });
        document.querySelectorAll('.auth-error').forEach(el => {
            el.classList.remove('show');
            el.textContent = '';
        });
        document.querySelectorAll('.auth-success').forEach(el => {
            el.classList.remove('show');
            el.textContent = '';
        });
    },

    /**
     * Logout del usuario actual
     */
    logout() {
        if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
            currentUser = null;
            localStorage.removeItem('userSession');
            app.showAuthModule();
            this.clearAllErrors();
        }
    },

    /**
     * Verifica si el usuario actual tiene un permiso específico
     * @param {string} permission - Permiso a verificar
     * @returns {boolean} True si tiene permiso
     */
    hasPermission(permission) {
        if (!currentUser) return false;
        const role = this.roles[currentUser.role];
        return role && role.permisos.includes(permission);
    }
};

// ==================== MÓDULO PRINCIPAL ====================
/**
 * Módulo principal que controla:
 * - Inicialización de la aplicación
 * - Manejo de vistas (autenticación vs aplicación)
 * - Navegación entre secciones
 * - Gestión del estado general
 */
const app = {
    apiUrl: 'http://localhost:3000/api',
    isInitialized: false,

    /**
     * Inicializa la aplicación
     */
    init() {
        // Verificar sesión existente
        const userSession = localStorage.getItem('userSession');
        
        if (userSession) {
            try {
                currentUser = JSON.parse(userSession);
                this.showMainApp();
                this.setupEventListeners();
                this.updateUserInfo();
            } catch (error) {
                // Sesión corrupta, mostrar login
                localStorage.removeItem('userSession');
                this.showAuthModule();
                auth.init();
            }
        } else {
            this.showAuthModule();
            auth.init();
        }

        this.isInitialized = true;
    },

    /**
     * Muestra la pantalla de autenticación
     */
    showAuthModule() {
        const authSection = document.getElementById('authSection');
        const appSection = document.getElementById('appSection');

        if (authSection) authSection.classList.remove('hidden');
        if (appSection) appSection.classList.add('hidden');
    },

    /**
     * Muestra la aplicación principal
     */
    showMainApp() {
        const authSection = document.getElementById('authSection');
        const appSection = document.getElementById('appSection');

        if (authSection) authSection.classList.add('hidden');
        if (appSection) appSection.classList.remove('hidden');
    },

    /**
     * Configura todos los listeners de eventos de la aplicación
     */
    setupEventListeners() {
        // Listeners de navegación
        document.querySelectorAll('.app-nav a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const sectionId = link.getAttribute('data-section');
                this.navigateToSection(sectionId);
            });
        });

        // Botón de logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                auth.logout();
            });
        }
    },

    /**
     * Navega a una sección específica
     * @param {string} sectionId - ID de la sección
     */
    navigateToSection(sectionId) {
        // Ocultar todas las secciones
        document.querySelectorAll('.app-section').forEach(section => {
            section.style.display = 'none';
        });

        // Mostrar sección seleccionada
        const section = document.getElementById(sectionId);
        if (section) {
            section.style.display = 'block';

            // Generar gráficas si es la sección de inicio
            if (sectionId === 'inicio') {
                if (auth.hasPermission('registrar_ingresos')) {
                    graficas.generarGraficasUsuario();
                }
                if (auth.hasPermission('generar_reportes')) {
                    graficas.generarGraficasAdmin();
                }
            }
        }
    },

    /**
     * Actualiza la información del usuario en la interfaz
     */
    updateUserInfo() {
        if (!currentUser) return;

        // Actualizar nombre en header
        const userInfo = document.getElementById('userInfo');
        if (userInfo) {
            userInfo.textContent = `👤 ${currentUser.nombre}`;
        }

        // Actualizar información en dashboard
        const userNameEl = document.getElementById('userName');
        const userEmailEl = document.getElementById('userEmail');
        const userRoleEl = document.getElementById('userRole');

        if (userNameEl) userNameEl.textContent = currentUser.nombre;
        if (userEmailEl) userEmailEl.textContent = currentUser.email;
        if (userRoleEl) {
            const roleName = auth.roles[currentUser.role]?.nombre || 'Desconocido';
            userRoleEl.textContent = roleName;
        }

        // Mostrar/ocultar menú de administración
        const adminMenu = document.getElementById('adminMenu');
        if (adminMenu) {
            adminMenu.style.display = currentUser.role === 'admin_financiero' ? 'block' : 'none';
        }

        // Inicializar módulo de finanzas para usuarios regulares
        if (auth.hasPermission('registrar_ingresos')) {
            finanzas.init();
        }

        // Inicializar módulo admin para administradores
        if (auth.hasPermission('generar_reportes')) {
            admin.init();
        }
    },

    /**
     * Carga datos iniciales de la aplicación
     */
    loadInitialData() {
        // Placeholder para cargar datos del servidor
        // Aquí irá la lógica para obtener datos de una API
    },

    /**
     * Realiza una petición HTTP
     * @param {string} endpoint - Endpoint de la API
     * @param {object} options - Opciones de la petición
     * @returns {Promise} Respuesta de la petición
     */
    async fetchData(endpoint, options = {}) {
        try {
            const url = `${this.apiUrl}${endpoint}`;
            const response = await fetch(url, {
                method: options.method || 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                body: options.body ? JSON.stringify(options.body) : undefined
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            this.showError(`Error en la petición: ${error.message}`);
            throw error;
        }
    },

    /**
     * Muestra un mensaje de error
     * @param {string} message - Mensaje de error
     */
    showError(message) {
        // Puede implementarse con un toast o modal
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #fee2e2;
            color: #991b1b;
            padding: 15px 20px;
            border-radius: 6px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            z-index: 9999;
            border: 1px solid #fecaca;
        `;
        errorDiv.textContent = '❌ ' + message;
        document.body.appendChild(errorDiv);
        setTimeout(() => errorDiv.remove(), 5000);
    },

    /**
     * Muestra un mensaje de éxito
     * @param {string} message - Mensaje de éxito
     */
    showSuccess(message) {
        const successDiv = document.createElement('div');
        successDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #ecfdf5;
            color: #065f46;
            padding: 15px 20px;
            border-radius: 6px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            z-index: 9999;
            border: 1px solid #d1fae5;
        `;
        successDiv.textContent = '✓ ' + message;
        document.body.appendChild(successDiv);
        setTimeout(() => successDiv.remove(), 3000);
    }
};

// ==================== MÓDULO DE FINANZAS ====================
/**
 * Módulo que gestiona:
 * - Registro de ingresos y gastos
 * - Gestión de categorías personalizadas
 * - Presupuesto mensual
 * - Balance y historial
 */
const finanzas = {
    // Datos de usuario
    get userId() {
        return currentUser ? currentUser.id : null;
    },

    /**
     * Inicializa los listeners del módulo de finanzas
     */
    init() {
        if (!auth.hasPermission('registrar_ingresos')) return;

        // Forms de ingresos y gastos
        const ingresoForm = document.getElementById('ingresoForm');
        const gastoForm = document.getElementById('gastoForm');
        const categoriaForm = document.getElementById('categoriaForm');
        const presupuestoForm = document.getElementById('presupuestoForm');

        if (ingresoForm) {
            ingresoForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.registrarIngreso();
            });
        }

        if (gastoForm) {
            gastoForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.registrarGasto();
            });
        }

        if (categoriaForm) {
            categoriaForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.crearCategoria();
            });
        }

        if (presupuestoForm) {
            presupuestoForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.guardarPresupuesto();
            });
        }

        // Cargar datos iniciales
        this.cargarCategorias();
        this.actualizarBalance();
    },

    /**
     * Registra un nuevo ingreso
     */
    registrarIngreso() {
        const monto = parseFloat(document.getElementById('ingresoMonto').value);
        const categoria = document.getElementById('ingresoCategoria').value;
        const descripcion = document.getElementById('ingresoDescripcion').value;

        if (!monto || !categoria || !descripcion) {
            app.showError('Todos los campos son requeridos');
            return;
        }

        const movimiento = {
            id: utils.generateId(),
            tipo: 'ingreso',
            monto: monto,
            categoria: categoria,
            descripcion: descripcion,
            fecha: new Date().toISOString(),
            usuarioId: this.userId
        };

        this.guardarMovimiento(movimiento);
        
        // Limpiar formulario
        document.getElementById('ingresoForm').reset();
        app.showSuccess('Ingreso registrado correctamente');
        this.actualizarBalance();
    },

    /**
     * Registra un nuevo gasto
     */
    registrarGasto() {
        const monto = parseFloat(document.getElementById('gastoMonto').value);
        const categoria = document.getElementById('gastoCategoria').value;
        const descripcion = document.getElementById('gastoDescripcion').value;

        if (!monto || !categoria || !descripcion) {
            app.showError('Todos los campos son requeridos');
            return;
        }

        const movimiento = {
            id: utils.generateId(),
            tipo: 'gasto',
            monto: monto,
            categoria: categoria,
            descripcion: descripcion,
            fecha: new Date().toISOString(),
            usuarioId: this.userId
        };

        this.guardarMovimiento(movimiento);
        
        // Limpiar formulario
        document.getElementById('gastoForm').reset();
        app.showSuccess('Gasto registrado correctamente');
        this.actualizarBalance();
    },

    /**
     * Crea una nueva categoría personalizada
     */
    crearCategoria() {
        const nombre = document.getElementById('categoriaNombre').value.trim();
        const tipo = document.getElementById('categoriaTipo').value;

        if (!nombre || !tipo) {
            app.showError('Todos los campos son requeridos');
            return;
        }

        const categoria = {
            id: utils.generateId(),
            nombre: nombre,
            tipo: tipo,
            usuarioId: this.userId,
            fechaCreacion: new Date().toISOString()
        };

        const categorias = this.obtenerCategorias();
        categorias.push(categoria);
        localStorage.setItem(`categorias_${this.userId}`, JSON.stringify(categorias));

        document.getElementById('categoriaForm').reset();
        app.showSuccess('Categoría creada correctamente');
        this.cargarCategorias();
    },

    /**
     * Guarda un presupuesto mensual
     */
    guardarPresupuesto() {
        const monto = parseFloat(document.getElementById('presupuestoMonto').value);
        const mes = document.getElementById('presupuestoMes').value;

        if (!monto || !mes) {
            app.showError('Todos los campos son requeridos');
            return;
        }

        const presupuesto = {
            id: utils.generateId(),
            monto: monto,
            mes: mes,
            usuarioId: this.userId,
            fechaCreacion: new Date().toISOString()
        };

        const presupuestos = this.obtenerPresupuestos();
        const index = presupuestos.findIndex(p => p.mes === mes);
        
        if (index >= 0) {
            presupuestos[index] = presupuesto;
        } else {
            presupuestos.push(presupuesto);
        }

        localStorage.setItem(`presupuestos_${this.userId}`, JSON.stringify(presupuestos));

        document.getElementById('presupuestoForm').reset();
        app.showSuccess('Presupuesto guardado correctamente');
        this.mostrarPresupuestos();
    },

    /**
     * Guarda un movimiento (ingreso o gasto) en localStorage
     */
    guardarMovimiento(movimiento) {
        const movimientos = this.obtenerMovimientos();
        movimientos.push(movimiento);
        localStorage.setItem(`movimientos_${this.userId}`, JSON.stringify(movimientos));
    },

    /**
     * Obtiene todos los movimientos del usuario
     */
    obtenerMovimientos() {
        const data = localStorage.getItem(`movimientos_${this.userId}`);
        return data ? JSON.parse(data) : [];
    },

    /**
     * Obtiene todas las categorías del usuario
     */
    obtenerCategorias() {
        const data = localStorage.getItem(`categorias_${this.userId}`);
        return data ? JSON.parse(data) : [];
    },

    /**
     * Obtiene todos los presupuestos del usuario
     */
    obtenerPresupuestos() {
        const data = localStorage.getItem(`presupuestos_${this.userId}`);
        return data ? JSON.parse(data) : [];
    },

    /**
     * Carga las categorías en los selectores
     */
    cargarCategorias() {
        const categorias = this.obtenerCategorias();
        
        // Cargar en selectors de ingresos y gastos
        const selectsIngreso = [
            document.getElementById('ingresoCategoria'),
            document.getElementById('gastoCategoria'),
            document.getElementById('historialCategoria')
        ];

        selectsIngreso.forEach(select => {
            if (select) {
                select.innerHTML = '<option value="">Selecciona una categoría</option>';
                categorias.forEach(cat => {
                    const option = document.createElement('option');
                    option.value = cat.id;
                    option.textContent = cat.nombre;
                    select.appendChild(option);
                });
            }
        });

        // Mostrar lista de categorías
        this.mostrarCategorias();
    },

    /**
     * Muestra la lista de categorías creadas
     */
    mostrarCategorias() {
        const categorias = this.obtenerCategorias();
        const lista = document.getElementById('categoriasLista');

        if (!lista) return;

        if (categorias.length === 0) {
            lista.innerHTML = '<p style="color: #64748b;">No hay categorías creadas aún</p>';
            return;
        }

        lista.innerHTML = categorias.map(cat => `
            <div style="padding: 10px; background: #f8fafc; border-radius: 6px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <strong>${cat.nombre}</strong>
                    <p style="margin: 5px 0 0 0; color: #64748b; font-size: 12px;">Tipo: ${cat.tipo}</p>
                </div>
                <button class="btn-sm btn-danger" onclick="finanzas.eliminarCategoria('${cat.id}')">Eliminar</button>
            </div>
        `).join('');
    },

    /**
     * Elimina una categoría
     */
    eliminarCategoria(categoriaId) {
        if (confirm('¿Estás seguro de que deseas eliminar esta categoría?')) {
            let categorias = this.obtenerCategorias();
            categorias = categorias.filter(c => c.id !== categoriaId);
            localStorage.setItem(`categorias_${this.userId}`, JSON.stringify(categorias));
            app.showSuccess('Categoría eliminada');
            this.cargarCategorias();
        }
    },

    /**
     * Muestra los presupuestos guardados
     */
    mostrarPresupuestos() {
        const presupuestos = this.obtenerPresupuestos();
        const lista = document.getElementById('presupuestoLista');

        if (!lista) return;

        if (presupuestos.length === 0) {
            lista.innerHTML = '<p style="color: #64748b;">No hay presupuestos definidos</p>';
            return;
        }

        lista.innerHTML = presupuestos.map(p => `
            <div style="padding: 10px; background: #f8fafc; border-radius: 6px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <strong>${p.mes}</strong>
                    <p style="margin: 5px 0 0 0; color: #2563eb; font-size: 14px; font-weight: bold;">$${p.monto.toFixed(2)}</p>
                </div>
                <button class="btn-sm btn-danger" onclick="finanzas.eliminarPresupuesto('${p.id}')">Eliminar</button>
            </div>
        `).join('');
    },

    /**
     * Elimina un presupuesto
     */
    eliminarPresupuesto(presupuestoId) {
        if (confirm('¿Estás seguro de que deseas eliminar este presupuesto?')) {
            let presupuestos = this.obtenerPresupuestos();
            presupuestos = presupuestos.filter(p => p.id !== presupuestoId);
            localStorage.setItem(`presupuestos_${this.userId}`, JSON.stringify(presupuestos));
            app.showSuccess('Presupuesto eliminado');
            this.mostrarPresupuestos();
        }
    },

    /**
     * Actualiza el balance general
     */
    actualizarBalance() {
        const movimientos = this.obtenerMovimientos();
        
        let totalIngresos = 0;
        let totalGastos = 0;

        movimientos.forEach(mov => {
            if (mov.tipo === 'ingreso') {
                totalIngresos += mov.monto;
            } else if (mov.tipo === 'gasto') {
                totalGastos += mov.monto;
            }
        });

        const balance = totalIngresos - totalGastos;

        const ingresoEl = document.getElementById('balanceTotalIngresos');
        const gastoEl = document.getElementById('balanceTotalGastos');
        const balanceEl = document.getElementById('balanceNeto');

        if (ingresoEl) ingresoEl.textContent = '$' + totalIngresos.toFixed(2);
        if (gastoEl) gastoEl.textContent = '$' + totalGastos.toFixed(2);
        if (balanceEl) balanceEl.textContent = '$' + balance.toFixed(2);

        // Cambiar color del balance según si es positivo o negativo
        if (balanceEl) {
            balanceEl.style.color = balance >= 0 ? '#10b981' : '#ef4444';
        }
    },

    /**
     * Filtra el historial por fecha y categoría
     */
    filtrarHistorial() {
        const fechaInicio = document.getElementById('historialFechaInicio').value;
        const fechaFin = document.getElementById('historialFechaFin').value;
        const categoria = document.getElementById('historialCategoria').value;

        let movimientos = this.obtenerMovimientos();

        // Filtrar por rango de fechas
        if (fechaInicio) {
            const inicio = new Date(fechaInicio).getTime();
            movimientos = movimientos.filter(m => new Date(m.fecha).getTime() >= inicio);
        }

        if (fechaFin) {
            const fin = new Date(fechaFin).getTime();
            movimientos = movimientos.filter(m => new Date(m.fecha).getTime() <= fin);
        }

        // Filtrar por categoría
        if (categoria) {
            movimientos = movimientos.filter(m => m.categoria === categoria);
        }

        this.mostrarHistorial(movimientos);
    },

    /**
     * Muestra el historial de movimientos
     */
    mostrarHistorial(movimientos = null) {
        if (!movimientos) {
            movimientos = this.obtenerMovimientos();
        }

        const lista = document.getElementById('historialLista');

        if (!lista) return;

        if (movimientos.length === 0) {
            lista.innerHTML = '<p style="color: #64748b;">No hay movimientos registrados</p>';
            return;
        }

        // Ordenar por fecha descendente
        movimientos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

        lista.innerHTML = movimientos.map(mov => `
            <div style="padding: 12px; background: #f8fafc; border-left: 4px solid ${mov.tipo === 'ingreso' ? '#10b981' : '#ef4444'}; border-radius: 4px; margin-bottom: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <strong>${mov.descripcion}</strong>
                        <p style="margin: 5px 0 0 0; color: #64748b; font-size: 12px;">${new Date(mov.fecha).toLocaleDateString('es-ES')}</p>
                    </div>
                    <div style="text-align: right;">
                        <span style="font-weight: bold; color: ${mov.tipo === 'ingreso' ? '#10b981' : '#ef4444'}; font-size: 16px;">
                            ${mov.tipo === 'ingreso' ? '+' : '-'}$${mov.monto.toFixed(2)}
                        </span>
                    </div>
                </div>
            </div>
        `).join('');
    }
};

// ==================== MÓDULO DE ADMINISTRACIÓN ====================
/**
 * Módulo que gestiona:
 * - Visualizar datos de todos los usuarios
 * - Generar reportes financieros generales
 * - Identificar usuarios con sobrepresupuesto
 * - Solo lectura, sin permisos de modificación
 */
const admin = {
    /**
     * Inicializa el módulo administrativo
     */
    init() {
        if (!auth.hasPermission('generar_reportes')) return;

        // Event listener para búsqueda de usuarios
        const buscarUsuario = document.getElementById('buscarUsuario');
        if (buscarUsuario) {
            buscarUsuario.addEventListener('input', (e) => {
                this.buscarUsuarios(e.target.value);
            });
        }

        // Cargar datos iniciales
        this.actualizarDashboard();
        this.cargarReportes();
        this.cargarSobrepresupuesto();
        this.cargarUsuarios();
    },

    /**
     * Obtiene todos los usuarios del sistema
     */
    obtenerTodosUsuarios() {
        const usuarios = JSON.parse(localStorage.getItem('users')) || [];
        return usuarios;
    },

    /**
     * Actualiza el dashboard principal del admin
     */
    actualizarDashboard() {
        const usuarios = this.obtenerTodosUsuarios();
        let totalIngresos = 0;
        let totalGastos = 0;
        let sobrepresupuesto = 0;

        // Iterar por cada usuario
        usuarios.forEach(usuario => {
            const movimientos = JSON.parse(localStorage.getItem(`movimientos_${usuario.id}`)) || [];
            const presupuestos = JSON.parse(localStorage.getItem(`presupuestos_${usuario.id}`)) || [];

            // Calcular ingresos y gastos
            movimientos.forEach(mov => {
                if (mov.tipo === 'ingreso') {
                    totalIngresos += mov.monto;
                } else if (mov.tipo === 'gasto') {
                    totalGastos += mov.monto;
                }
            });

            // Verificar sobrepresupuesto del mes actual
            const mesActual = new Date().toISOString().slice(0, 7); // YYYY-MM
            const presupuestoMes = presupuestos.find(p => p.mes === mesActual);

            if (presupuestoMes) {
                const gastosMes = movimientos
                    .filter(m => m.tipo === 'gasto' && m.fecha.startsWith(mesActual))
                    .reduce((sum, m) => sum + m.monto, 0);

                if (gastosMes > presupuestoMes.monto) {
                    sobrepresupuesto++;
                }
            }
        });

        // Actualizar UI
        const totalUsuariosEl = document.getElementById('adminTotalUsuarios');
        const totalIngresosEl = document.getElementById('adminTotalIngresos');
        const totalGastosEl = document.getElementById('adminTotalGastos');
        const sobrepresupuestoEl = document.getElementById('adminSobrepresupuesto');

        if (totalUsuariosEl) totalUsuariosEl.textContent = usuarios.length;
        if (totalIngresosEl) totalIngresosEl.textContent = '$' + totalIngresos.toFixed(2);
        if (totalGastosEl) totalGastosEl.textContent = '$' + totalGastos.toFixed(2);
        if (sobrepresupuestoEl) sobrepresupuestoEl.textContent = sobrepresupuesto;
    },

    /**
     * Carga los reportes financieros por usuario
     */
    cargarReportes() {
        const usuarios = this.obtenerTodosUsuarios();
        const lista = document.getElementById('reportesLista');

        if (!lista) return;

        if (usuarios.length === 0) {
            lista.innerHTML = '<p style="color: #64748b;">No hay usuarios en el sistema</p>';
            return;
        }

        lista.innerHTML = usuarios.map(usuario => {
            const movimientos = JSON.parse(localStorage.getItem(`movimientos_${usuario.id}`)) || [];
            
            let totalIngresos = 0;
            let totalGastos = 0;

            movimientos.forEach(mov => {
                if (mov.tipo === 'ingreso') {
                    totalIngresos += mov.monto;
                } else if (mov.tipo === 'gasto') {
                    totalGastos += mov.monto;
                }
            });

            const balance = totalIngresos - totalGastos;

            return `
                <div style="padding: 15px; background: #f8fafc; border-radius: 8px; margin-bottom: 15px; border-left: 4px solid #2563eb;">
                    <div style="display: flex; justify-content: space-between; align-items: start;">
                        <div>
                            <h4 style="margin: 0 0 5px 0;">${usuario.nombre}</h4>
                            <p style="margin: 0; color: #64748b; font-size: 12px;">${usuario.email}</p>
                            <p style="margin: 5px 0 0 0; color: #64748b; font-size: 12px;">Registrado: ${new Date(usuario.fechaRegistro).toLocaleDateString('es-ES')}</p>
                        </div>
                        <div style="text-align: right;">
                            <p style="margin: 0 0 5px 0;">Ingresos: <strong style="color: #10b981;">$${totalIngresos.toFixed(2)}</strong></p>
                            <p style="margin: 0 0 5px 0;">Gastos: <strong style="color: #ef4444;">$${totalGastos.toFixed(2)}</strong></p>
                            <p style="margin: 0; font-size: 14px;"><strong style="color: ${balance >= 0 ? '#10b981' : '#ef4444'};">Balance: $${balance.toFixed(2)}</strong></p>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    },

    /**
     * Identifica usuarios con sobrepresupuesto
     */
    cargarSobrepresupuesto() {
        const usuarios = this.obtenerTodosUsuarios();
        const lista = document.getElementById('sobrepresupuestoLista');

        if (!lista) return;

        const mesActual = new Date().toISOString().slice(0, 7); // YYYY-MM
        const usuariosAlerta = [];

        usuarios.forEach(usuario => {
            const movimientos = JSON.parse(localStorage.getItem(`movimientos_${usuario.id}`)) || [];
            const presupuestos = JSON.parse(localStorage.getItem(`presupuestos_${usuario.id}`)) || [];

            const presupuestoMes = presupuestos.find(p => p.mes === mesActual);

            if (presupuestoMes) {
                const gastosMes = movimientos
                    .filter(m => m.tipo === 'gasto' && m.fecha.startsWith(mesActual))
                    .reduce((sum, m) => sum + m.monto, 0);

                if (gastosMes > presupuestoMes.monto) {
                    const exceso = gastosMes - presupuestoMes.monto;
                    const porcentaje = ((gastosMes / presupuestoMes.monto) * 100).toFixed(1);
                    
                    usuariosAlerta.push({
                        usuario,
                        presupuesto: presupuestoMes.monto,
                        gastos: gastosMes,
                        exceso,
                        porcentaje
                    });
                }
            }
        });

        if (usuariosAlerta.length === 0) {
            lista.innerHTML = '<p style="color: #10b981; font-weight: bold;">✓ Todos los usuarios están dentro del presupuesto</p>';
            return;
        }

        lista.innerHTML = usuariosAlerta.map(item => `
            <div style="padding: 15px; background: #fef2f2; border-radius: 8px; margin-bottom: 15px; border-left: 4px solid #ef4444;">
                <div style="display: flex; justify-content: space-between; align-items: start;">
                    <div>
                        <h4 style="margin: 0 0 5px 0; color: #991b1b;">${item.usuario.nombre}</h4>
                        <p style="margin: 0; color: #7c2d12; font-size: 12px;">${item.usuario.email}</p>
                    </div>
                    <div style="background: #fed7aa; color: #92400e; padding: 8px 12px; border-radius: 6px; text-align: right; font-weight: bold;">
                        +${item.exceso.toFixed(2)} (${item.porcentaje}%)
                    </div>
                </div>
                <div style="margin-top: 10px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 13px;">
                    <div>Presupuesto: <strong>$${item.presupuesto.toFixed(2)}</strong></div>
                    <div>Gastado: <strong style="color: #ef4444;">$${item.gastos.toFixed(2)}</strong></div>
                </div>
            </div>
        `).join('');
    },

    /**
     * Carga la lista de todos los usuarios
     */
    cargarUsuarios() {
        const usuarios = this.obtenerTodosUsuarios();
        this.mostrarUsuarios(usuarios);
    },

    /**
     * Muestra lista de usuarios con opción de búsqueda
     */
    mostrarUsuarios(usuariosAMostrar) {
        const lista = document.getElementById('usuariosLista');

        if (!lista) return;

        if (usuariosAMostrar.length === 0) {
            lista.innerHTML = '<p style="color: #64748b;">No hay usuarios en el sistema</p>';
            return;
        }

        lista.innerHTML = usuariosAMostrar.map(usuario => {
            const movimientos = JSON.parse(localStorage.getItem(`movimientos_${usuario.id}`)) || [];
            const presupuestos = JSON.parse(localStorage.getItem(`presupuestos_${usuario.id}`)) || [];

            let totalIngresos = 0;
            let totalGastos = 0;

            movimientos.forEach(mov => {
                if (mov.tipo === 'ingreso') {
                    totalIngresos += mov.monto;
                } else if (mov.tipo === 'gasto') {
                    totalGastos += mov.monto;
                }
            });

            return `
                <div style="padding: 15px; background: #f8fafc; border-radius: 8px; margin-bottom: 15px;">
                    <div style="display: flex; justify-content: space-between; align-items: start;">
                        <div>
                            <h4 style="margin: 0 0 5px 0;">${usuario.nombre}</h4>
                            <p style="margin: 0 0 3px 0; color: #64748b; font-size: 13px;">📧 ${usuario.email}</p>
                            <p style="margin: 0 0 3px 0; color: #64748b; font-size: 13px;">👤 Rol: ${auth.roles[usuario.role]?.nombre || 'Desconocido'}</p>
                            <p style="margin: 0; color: #64748b; font-size: 13px;">📅 Registrado: ${new Date(usuario.fechaRegistro).toLocaleDateString('es-ES')}</p>
                        </div>
                        <div style="text-align: right; background: #eff6ff; padding: 10px 15px; border-radius: 6px;">
                            <p style="margin: 0 0 5px 0; font-size: 12px; color: #0c4a6e;">Movimientos: <strong>${movimientos.length}</strong></p>
                            <p style="margin: 0 0 5px 0; color: #10b981;"><strong>$${totalIngresos.toFixed(2)}</strong></p>
                            <p style="margin: 0; color: #ef4444;"><strong>-$${totalGastos.toFixed(2)}</strong></p>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    },

    /**
     * Busca usuarios por nombre o email
     */
    buscarUsuarios(termino) {
        const usuarios = this.obtenerTodosUsuarios();
        const terminoLower = termino.toLowerCase();

        const filtrados = usuarios.filter(u => 
            u.nombre.toLowerCase().includes(terminoLower) ||
            u.email.toLowerCase().includes(terminoLower)
        );

        this.mostrarUsuarios(filtrados);
    }
};

// ==================== MÓDULO DE GRÁFICAS ====================
/**
 * Módulo que genera gráficas para visualizar datos
 */
const graficas = {
    charts: {}, // Almacena instancias de gráficas

    /**
     * Genera gráficas para usuario
     */
    generarGraficasUsuario() {
        if (!auth.hasPermission('registrar_ingresos')) return;

        const movimientos = finanzas.obtenerMovimientos();
        const container = document.getElementById('graficasUsuario');
        
        if (!container) return;
        container.style.display = 'block';

        this.crearChartIngresosGastos(movimientos);
        this.crearChartCategorias(movimientos);
        this.crearChartTendencia(movimientos);
    },

    /**
     * Gráfica de Ingresos vs Gastos (Dona)
     */
    crearChartIngresosGastos(movimientos) {
        const ctx = document.getElementById('chartIngresosGastos');
        if (!ctx) return;

        let totalIngresos = 0;
        let totalGastos = 0;

        movimientos.forEach(mov => {
            if (mov.tipo === 'ingreso') totalIngresos += mov.monto;
            else if (mov.tipo === 'gasto') totalGastos += mov.monto;
        });

        // Destruir gráfica anterior si existe
        if (this.charts.ingresosGastos) this.charts.ingresosGastos.destroy();

        this.charts.ingresosGastos = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Ingresos', 'Gastos'],
                datasets: [{
                    data: [totalIngresos, totalGastos],
                    backgroundColor: ['#10b981', '#ef4444'],
                    borderColor: '#ffffff',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    },

    /**
     * Gráfica de Movimientos por Categoría (Barras)
     */
    crearChartCategorias(movimientos) {
        const ctx = document.getElementById('chartCategorias');
        if (!ctx) return;

        const categorias = finanzas.obtenerCategorias();
        const labels = categorias.map(c => c.nombre);
        const datosMovimientos = labels.map(label => {
            const cat = categorias.find(c => c.nombre === label);
            return movimientos
                .filter(m => m.categoria === cat.id)
                .reduce((sum, m) => sum + m.monto, 0);
        });

        // Destruir gráfica anterior si existe
        if (this.charts.categorias) this.charts.categorias.destroy();

        this.charts.categorias = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Monto Total',
                    data: datosMovimientos,
                    backgroundColor: '#2563eb',
                    borderColor: '#1d4ed8',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    },

    /**
     * Gráfica de Tendencia de Balance (Línea)
     */
    crearChartTendencia(movimientos) {
        const ctx = document.getElementById('chartTendencia');
        if (!ctx) return;

        // Agrupar movimientos por día
        const movimientosPorDia = {};
        const ahora = new Date();
        const hace30Dias = new Date(ahora.getTime() - 30 * 24 * 60 * 60 * 1000);

        for (let i = 0; i < 30; i++) {
            const fecha = new Date(hace30Dias.getTime() + i * 24 * 60 * 60 * 1000);
            const fechaStr = fecha.toISOString().split('T')[0];
            movimientosPorDia[fechaStr] = 0;
        }

        let balanceAcumulado = 0;
        movimientos.forEach(mov => {
            const fechaStr = mov.fecha.split('T')[0];
            if (movimientosPorDia.hasOwnProperty(fechaStr)) {
                if (mov.tipo === 'ingreso') {
                    movimientosPorDia[fechaStr] += mov.monto;
                } else {
                    movimientosPorDia[fechaStr] -= mov.monto;
                }
            }
        });

        const fechas = Object.keys(movimientosPorDia).sort();
        const datos = [];
        balanceAcumulado = 0;

        fechas.forEach(fecha => {
            balanceAcumulado += movimientosPorDia[fecha];
            datos.push(balanceAcumulado);
        });

        // Destruir gráfica anterior si existe
        if (this.charts.tendencia) this.charts.tendencia.destroy();

        this.charts.tendencia = new Chart(ctx, {
            type: 'line',
            data: {
                labels: fechas.map(f => new Date(f).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })),
                datasets: [{
                    label: 'Balance Acumulado',
                    data: datos,
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    },

    /**
     * Genera gráficas para administrador
     */
    generarGraficasAdmin() {
        if (!auth.hasPermission('generar_reportes')) return;

        const container = document.getElementById('graficasAdmin');
        if (!container) return;
        container.style.display = 'block';

        this.crearChartUsuariosComparacion();
        this.crearChartSobrepresupuestoDistribucion();
        this.crearChartMovimientosSistema();
    },

    /**
     * Gráfica Top Usuarios - Ingresos vs Gastos (Barras)
     */
    crearChartUsuariosComparacion() {
        const ctx = document.getElementById('chartUsuariosComparacion');
        if (!ctx) return;

        const usuarios = admin.obtenerTodosUsuarios();
        const datosUsuarios = [];

        usuarios.forEach(usuario => {
            const movimientos = JSON.parse(localStorage.getItem(`movimientos_${usuario.id}`)) || [];
            let totalIngresos = 0;
            let totalGastos = 0;

            movimientos.forEach(mov => {
                if (mov.tipo === 'ingreso') totalIngresos += mov.monto;
                else if (mov.tipo === 'gasto') totalGastos += mov.monto;
            });

            if (totalIngresos > 0 || totalGastos > 0) {
                datosUsuarios.push({
                    nombre: usuario.nombre.split(' ')[0],
                    ingresos: totalIngresos,
                    gastos: totalGastos
                });
            }
        });

        // Ordenar por ingresos descendentes y tomar top 5
        const top5 = datosUsuarios.sort((a, b) => b.ingresos - a.ingresos).slice(0, 5);

        // Destruir gráfica anterior si existe
        if (this.charts.usuariosComparacion) this.charts.usuariosComparacion.destroy();

        this.charts.usuariosComparacion = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: top5.map(u => u.nombre),
                datasets: [
                    {
                        label: 'Ingresos',
                        data: top5.map(u => u.ingresos),
                        backgroundColor: '#10b981'
                    },
                    {
                        label: 'Gastos',
                        data: top5.map(u => u.gastos),
                        backgroundColor: '#ef4444'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        stacked: false
                    },
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    },

    /**
     * Gráfica Estado de Presupuesto (Dona)
     */
    crearChartSobrepresupuestoDistribucion() {
        const ctx = document.getElementById('chartSobrepresupuestoDistribucion');
        if (!ctx) return;

        const usuarios = admin.obtenerTodosUsuarios();
        const mesActual = new Date().toISOString().slice(0, 7);
        let dentroDePres = 0;
        let sobreDePres = 0;

        usuarios.forEach(usuario => {
            const movimientos = JSON.parse(localStorage.getItem(`movimientos_${usuario.id}`)) || [];
            const presupuestos = JSON.parse(localStorage.getItem(`presupuestos_${usuario.id}`)) || [];

            const presupuestoMes = presupuestos.find(p => p.mes === mesActual);

            if (presupuestoMes) {
                const gastosMes = movimientos
                    .filter(m => m.tipo === 'gasto' && m.fecha.startsWith(mesActual))
                    .reduce((sum, m) => sum + m.monto, 0);

                if (gastosMes > presupuestoMes.monto) {
                    sobreDePres++;
                } else {
                    dentroDePres++;
                }
            }
        });

        // Destruir gráfica anterior si existe
        if (this.charts.sobrepresupuesto) this.charts.sobrepresupuesto.destroy();

        this.charts.sobrepresupuesto = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Dentro del Presupuesto', 'Sobre el Presupuesto'],
                datasets: [{
                    data: [dentroDePres, sobreDePres],
                    backgroundColor: ['#10b981', '#ef4444'],
                    borderColor: '#ffffff',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    },

    /**
     * Gráfica Movimientos del Sistema (Línea)
     */
    crearChartMovimientosSistema() {
        const ctx = document.getElementById('chartMovimientosSistema');
        if (!ctx) return;

        const usuarios = admin.obtenerTodosUsuarios();
        const movimientosPorDia = {};
        const ahora = new Date();
        const hace30Dias = new Date(ahora.getTime() - 30 * 24 * 60 * 60 * 1000);

        // Inicializar días
        for (let i = 0; i < 30; i++) {
            const fecha = new Date(hace30Dias.getTime() + i * 24 * 60 * 60 * 1000);
            const fechaStr = fecha.toISOString().split('T')[0];
            movimientosPorDia[fechaStr] = { ingresos: 0, gastos: 0 };
        }

        // Contar movimientos
        usuarios.forEach(usuario => {
            const movimientos = JSON.parse(localStorage.getItem(`movimientos_${usuario.id}`)) || [];
            movimientos.forEach(mov => {
                const fechaStr = mov.fecha.split('T')[0];
                if (movimientosPorDia.hasOwnProperty(fechaStr)) {
                    if (mov.tipo === 'ingreso') {
                        movimientosPorDia[fechaStr].ingresos += mov.monto;
                    } else {
                        movimientosPorDia[fechaStr].gastos += mov.monto;
                    }
                }
            });
        });

        const fechas = Object.keys(movimientosPorDia).sort();
        const datosIngresos = fechas.map(f => movimientosPorDia[f].ingresos);
        const datosGastos = fechas.map(f => movimientosPorDia[f].gastos);

        // Destruir gráfica anterior si existe
        if (this.charts.movimientosSistema) this.charts.movimientosSistema.destroy();

        this.charts.movimientosSistema = new Chart(ctx, {
            type: 'line',
            data: {
                labels: fechas.map(f => new Date(f).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })),
                datasets: [
                    {
                        label: 'Ingresos',
                        data: datosIngresos,
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        borderWidth: 2,
                        fill: false,
                        tension: 0.4
                    },
                    {
                        label: 'Gastos',
                        data: datosGastos,
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        borderWidth: 2,
                        fill: false,
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
};

// ==================== INICIALIZACIÓN ====================
/**
 * Inicializa la aplicación cuando el DOM está completamente cargado
 */
document.addEventListener('DOMContentLoaded', function() {
    app.init();
});
