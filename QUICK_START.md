# 🚀 INICIO RÁPIDO - Puppeteer Prescripción Médica

## 📦 Paso 1: Instalar Dependencias

```bash
npm install
```

## 🍪 Paso 2: Obtener Cookies (IMPORTANTE)

### Método Recomendado: Extracción Manual desde Console

1. **Abre Chrome** y ve a: `https://prescripcion-medica.onrender.com`

2. **Inicia sesión** con tu cuenta de Gmail

3. **Abre DevTools**: Presiona `F12`

4. **Ve a la pestaña "Console"**

5. **Copia y pega** este código completo:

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

6. **Presiona Enter**

7. **Crea un archivo** llamado `cookies.json` en la carpeta del proyecto

8. **Pega el contenido** (Ctrl+V) que se copió automáticamente al portapapeles

💡 **Tip**: Ejecuta `npm run help` para ver estas instrucciones en cualquier momento

## ✅ Paso 3: Verificar Configuración

Ejecuta este comando para verificar que todo está listo:

```bash
npm run quick-test
```

Esto abrirá Chrome y verificará:
- ✅ Que las cookies funcionan
- ✅ Que puedes acceder al sitio
- ✅ Que la autenticación funciona
- 📸 Y tomará un screenshot de prueba

## 🎯 Paso 4: Ejecutar Tests

### Probar todos los roles a la vez:
```bash
npm run test-all
```

### O probar un rol específico:
```bash
npm run test-admin      # Solo administrador
npm run test-doctor     # Solo doctor
npm run test-patient    # Solo paciente
```

## 📊 Paso 5: Ver Resultados

Después de ejecutar los tests:

1. **Screenshots**: Revisa la carpeta `screenshots/`
2. **Reportes JSON**: Archivos `results-*.json` y `report-*.json`
3. **Reporte HTML**: Abre `report-all-roles-*.html` en tu navegador

## 🐛 Si algo falla:

1. **"No se encontraron cookies"**
   → Repite el Paso 2, asegúrate de crear el archivo cookies.json

2. **"Error al instalar dependencias"**
   → El proyecto ya no necesita compilar módulos nativos, solo usa:
   ```bash
   npm install
   ```

3. **"Error al conectar"**
   → Verifica tu conexión a internet
   → Asegúrate de que el sitio esté accesible

4. **"No se detectó autenticación"**
   → Las cookies expiraron, obtén nuevas cookies
   → Repite el Paso 2

5. **Chrome no se cierra**
   → Es normal, el test lo mantiene abierto para que veas el proceso
   → Puedes cerrar Chrome manualmente al terminar

## 📞 Comandos Útiles

```bash
npm run test-basico   # Test mínimo de Puppeteer (sin cookies)
npm run help          # Ver instrucciones de cookies
npm run quick-test    # Verificación rápida (con cookies)
npm run test-all      # Todos los tests
npm run test-admin    # Solo admin
npm run test-doctor   # Solo doctor
npm run test-patient  # Solo paciente
```

## 📝 Estructura de Archivos

```
proyecto-puppeteer/
├── 📄 package.json
├── 🍪 cookies.json          ← CREAR ESTE (Paso 2)
├── 📸 screenshots/          ← Se crea automáticamente
├── 📊 results-*.json        ← Resultados de tests
└── 📄 report-*.html         ← Reporte visual
```

## ⚡ Ejemplo Completo

```bash
# 1. Instalar
npm install

# 2. Probar que Puppeteer funciona (sin cookies)
npm run test-basico

# 3. Ver instrucciones de cookies
npm run help

# 4. Extraer cookies manualmente
# Sigue las instrucciones del Paso 2 (Console de Chrome)

# 5. Verificar que cookies.json existe
dir cookies.json     # Windows
ls cookies.json      # Mac/Linux

# 6. Verificar configuración completa (con cookies)
npm run quick-test

# 7. Ejecutar todos los tests
npm run test-all

# 8. Abrir el reporte HTML que se generó
# Busca el archivo report-all-roles-*.html y ábrelo en tu navegador
```

## 🎯 ¿Qué Hace Cada Test?

### 🔴 Administrador
- Explora gestión de usuarios
- Cuenta usuarios del sistema
- Verifica permisos de admin

### 🔵 Doctor  
- Lista pacientes
- Revisa citas/llamadas
- Consulta historiales médicos

### 🟢 Paciente
- Ve su perfil
- Revisa sus citas
- Consulta su historial
- Verifica que NO puede acceder a áreas restringidas

---

**¿Problemas? Lee el README.md completo para más detalles**