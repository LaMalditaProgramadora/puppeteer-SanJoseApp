# 🏥 Proyecto Puppeteer - Prescripción Médica

Proyecto de automatización con Puppeteer para explorar y probar los tres roles de la aplicación Prescripción Médica.

## 📋 Roles a Probar

1. **Administrador** - jyellow363@gmail.com
2. **Doctor** - lamalditaprogramadora@gmail.com
3. **Paciente** - jimenaruizcerna@gmail.com

## 🚀 Instalación

```bash
npm install
```

## 🍪 Configuración de Cookies (Autenticación)

Como la aplicación usa autenticación de Gmail, necesitas proporcionar cookies de sesión manualmente. Hay 2 métodos simples:

### Método 1: Extracción desde Console (Recomendado - Más Rápido)

1. Abre Chrome y ve a `https://prescripcion-medica.onrender.com`
2. Inicia sesión con tu cuenta de Gmail
3. Abre DevTools (F12) → Pestaña "Console"
4. Copia y pega este código:

```javascript
(function() {
  const cookies = document.cookie.split(';').map(cookie => {
    const [name, value] = cookie.trim().split('=');
    return {
      name: name,
      value: value,
      domain: window.location.hostname,
      path: '/',
      expires: Date.now() / 1000 + 86400 * 30,
      httpOnly: false,
      secure: window.location.protocol === 'https:',
      sameSite: 'Lax'
    };
  });
  
  console.log(JSON.stringify(cookies, null, 2));
  navigator.clipboard.writeText(JSON.stringify(cookies, null, 2));
  console.log('✅ Cookies copiadas al portapapeles!');
})();
```

5. Presiona Enter
6. El JSON se copia automáticamente al portapapeles
7. Crea un archivo `cookies.json` en la raíz del proyecto
8. Pega el contenido (Ctrl+V)

### Método 2: Extracción desde DevTools → Application

1. Abre Chrome y ve a `https://prescripcion-medica.onrender.com`
2. Inicia sesión
3. Abre DevTools (F12) → Pestaña "Application"
4. En el menú izquierdo: Storage → Cookies → https://prescripcion-medica.onrender.com
5. Verás todas las cookies en una tabla
6. Crea manualmente un archivo `cookies.json` con este formato:

```json
[
  {
    "name": "nombre_de_la_cookie",
    "value": "valor_de_la_cookie",
    "domain": "prescripcion-medica.onrender.com",
    "path": "/",
    "expires": 1735689600,
    "httpOnly": false,
    "secure": true,
    "sameSite": "Lax"
  }
]
```

**Tip**: Para ver las instrucciones en cualquier momento, ejecuta:
```bash
npm run help
```

## 🎯 Ejecución de Tests

### Probar un rol específico:

```bash
# Solo Administrador
npm run test-admin

# Solo Doctor
npm run test-doctor

# Solo Paciente
npm run test-patient
```

### Probar todos los roles:

```bash
npm run test-all
```

Este comando:
- ✅ Ejecuta los 3 tests secuencialmente
- 📸 Toma screenshots de cada paso
- 📊 Genera reportes en JSON y HTML
- 🎨 Crea un reporte visual en el navegador

## 📁 Estructura del Proyecto

```
.
├── cookie-manager.js          # Utilidades para manejo de cookies
├── role-explorer.js           # Clase base para explorar roles
├── test-admin.js             # Test del rol Administrador
├── test-doctor.js            # Test del rol Doctor
├── test-patient.js           # Test del rol Paciente
├── test-all-roles.js         # Ejecuta todos los tests
├── extract-cookies-manual.js # Guía para extracción manual
├── cookies.json              # Cookies de sesión (crear manualmente)
├── screenshots/              # Screenshots organizados por rol
│   ├── administrador/
│   ├── doctor/
│   └── paciente/
└── results-*.json            # Reportes de ejecución
```

## 🔍 Qué Hace Cada Test

### Test de Administrador
- ✅ Verifica acceso al dashboard
- ✅ Explora gestión de usuarios
- ✅ Cuenta usuarios en el sistema
- ✅ Verifica navegación del admin
- 📸 Toma 5+ screenshots

### Test de Doctor
- ✅ Verifica acceso al dashboard
- ✅ Explora lista de pacientes
- ✅ Revisa citas/llamadas
- ✅ Consulta historial médico
- ✅ Verifica funcionalidades de creación
- 📸 Toma 7+ screenshots

### Test de Paciente
- ✅ Verifica acceso al dashboard
- ✅ Explora perfil personal
- ✅ Revisa citas agendadas
- ✅ Consulta historial médico
- ✅ Verifica restricciones de acceso
- 📸 Toma 7+ screenshots

## 📊 Reportes Generados

Después de ejecutar los tests, se generan:

1. **JSON por rol**: `results-{rol}-{timestamp}.json`
   - Datos estructurados del test
   - Lista de verificaciones realizadas
   - Conteos y estadísticas

2. **JSON consolidado**: `report-all-roles-{timestamp}.json`
   - Resultados de los 3 roles
   - Estadísticas generales

3. **HTML visual**: `report-all-roles-{timestamp}.html`
   - Reporte visual con diseño profesional
   - Gráficos de éxito/fallo
   - Abrir en cualquier navegador

## 🎨 Modo de Ejecución

Por defecto, los tests corren en **modo visible** (headless: false) para que puedas ver qué está haciendo Puppeteer.

Para ejecutar en modo invisible, edita los archivos de test y cambia:

```javascript
await explorer.init(false);  // visible
```

a:

```javascript
await explorer.init(true);   // invisible (headless)
```

## 🐛 Resolución de Problemas

### "Error al instalar dependencias" o "sqlite3 build failed"
- ✅ **Solucionado**: Este proyecto ya NO necesita compilar módulos nativos
- Simplemente ejecuta `npm install` y debería funcionar sin problemas
- Solo necesita Puppeteer, que se instala sin compilación

### "No se encontraron cookies"
- Asegúrate de haber creado el archivo `cookies.json` en la raíz del proyecto
- Verifica que el archivo tenga el formato JSON correcto
- Ejecuta `npm run help` para ver las instrucciones nuevamente

### "Las cookies no funcionan" o "No se detectó autenticación"
- Las cookies pueden haber expirado
- Extrae nuevas cookies después de iniciar sesión nuevamente
- Verifica que hayas iniciado sesión en el navegador antes de extraer cookies
- Asegúrate de que el dominio en las cookies sea correcto: `prescripcion-medica.onrender.com`

### Tests fallan o no encuentran elementos
- La aplicación puede haber cambiado su estructura HTML
- Revisa los screenshots para ver qué está pasando
- Ajusta los selectores en los archivos de test si es necesario

### Chrome no se abre o se comporta extraño
- Asegúrate de tener Chrome instalado
- Puppeteer descarga su propia versión de Chromium automáticamente
- Si tienes problemas, intenta desinstalar y reinstalar las dependencias

## 📝 Personalización

Puedes modificar los tests editando:
- `test-admin.js` - Comportamiento del test de Admin
- `test-doctor.js` - Comportamiento del test de Doctor
- `test-patient.js` - Comportamiento del test de Paciente
- `role-explorer.js` - Funcionalidades compartidas

## 🔒 Seguridad

⚠️ **IMPORTANTE**: 
- No subas `cookies.json` a Git (ya está en .gitignore)
- Las cookies contienen tokens de sesión sensibles
- Regenera cookies frecuentemente
- No compartas tus cookies

## 📸 Screenshots

Los screenshots se guardan automáticamente en:
```
screenshots/
├── administrador/01-home.png
├── administrador/02-dashboard.png
├── doctor/01-home.png
└── paciente/01-home.png
```

## 🎯 Ejemplo de Uso Completo

```bash
# 1. Instalar dependencias
npm install

# 2. Extraer cookies (elige un método)
npm run extract-cookies
# O usa el método manual

# 3. Verificar que cookies.json existe
ls cookies.json

# 4. Ejecutar todos los tests
npm run test-all

# 5. Abrir el reporte HTML generado
# Busca el archivo report-all-roles-*.html y ábrelo en tu navegador
```

## 🚀 Próximos Pasos

Este proyecto puede extenderse para:
- ✨ Tests de interacción (crear citas, editar usuarios, etc.)
- 🔄 Tests de flujos completos
- 📊 Integración con CI/CD
- 🎯 Tests de regresión automatizados
- 📈 Monitoreo continuo de la aplicación

## 📞 Soporte

Si tienes problemas:
1. Revisa los screenshots generados
2. Consulta los reportes JSON
3. Verifica los logs en consola
4. Asegúrate de que las cookies sean válidas

---

**Desarrollado para el proyecto Prescripción Médica**