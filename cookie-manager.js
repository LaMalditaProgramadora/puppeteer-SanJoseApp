import fs from 'fs';

/**
 * Guarda cookies en un archivo JSON
 * @param {Array} cookies - Array de cookies
 * @param {string} filename - Nombre del archivo
 */
export function saveCookiesToFile(cookies, filename = 'cookies.json') {
  fs.writeFileSync(filename, JSON.stringify(cookies, null, 2));
  console.log(`✓ Cookies guardadas en ${filename}`);
}

/**
 * Carga cookies desde un archivo JSON
 * @param {string} filename - Nombre del archivo
 * @returns {Array} Array de cookies
 */
export function loadCookiesFromFile(filename = 'cookies.json') {
  if (!fs.existsSync(filename)) {
    console.log(`⚠ Archivo ${filename} no encontrado`);
    return [];
  }
  const data = fs.readFileSync(filename, 'utf8');
  const cookies = JSON.parse(data);
  console.log(`✓ ${cookies.length} cookies cargadas desde ${filename}`);
  return cookies;
}

/**
 * Aplica cookies a una página de Puppeteer
 * @param {Page} page - Página de Puppeteer
 * @param {Array} cookies - Array de cookies
 */
export async function applyCookiesToPage(page, cookies) {
  for (const cookie of cookies) {
    try {
      await page.setCookie(cookie);
    } catch (err) {
      console.warn(`⚠ No se pudo aplicar cookie: ${cookie.name}`);
    }
  }
  console.log(`✓ ${cookies.length} cookies aplicadas a la página`);
}

// Solo mostrar instrucciones si se ejecuta directamente (npm run help)
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║              EXTRACCIÓN DE COOKIES - INSTRUCCIONES            ║
╚═══════════════════════════════════════════════════════════════╝

⚠️  IMPORTANTE: Las cookies se renuevan con frecuencia, por eso usamos
    un solo archivo cookies.json que actualizas según el rol que pruebes.

📋 ROLES DISPONIBLES:
   👨‍💼 Administrador: jyellow363@gmail.com
   👨‍⚕️ Doctor: lamalditaprogramadora@gmail.com
   👤 Paciente: jimenaruizcerna@gmail.com

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎯 CÓMO OBTENER COOKIES:

1. Abre Chrome y ve a: https://prescripcion-medica.onrender.com

2. Inicia sesión con el email del rol que quieras probar

3. Presiona F12 para abrir DevTools

4. Ve a la pestaña "Console"

5. Copia y pega este código:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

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

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

6. Crea (o actualiza) el archivo: cookies.json

7. Pega el contenido del portapapeles

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💡 FLUJO DE TRABAJO RECOMENDADO:

Para probar diferentes roles:
  1. Obtén cookies del primer rol (ej: Admin) → cookies.json
  2. Ejecuta: npm run test-admin
  3. Cierra sesión e inicia con otro rol (ej: Doctor)
  4. Actualiza cookies.json con las nuevas cookies
  5. Ejecuta: npm run test-doctor
  6. Repite para paciente

⚠️  Para test-all: Necesitarás ir actualizando cookies.json manualmente
    entre cada rol, o ejecuta cada test individualmente.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📁 ESTRUCTURA DE ACCESO POR ROL:

👨‍💼 ADMINISTRADOR (jyellow363@gmail.com):
   ✅ /dashboard/users    - Gestión de usuarios

👨‍⚕️ DOCTOR (lamalditaprogramadora@gmail.com):
   ✅ /dashboard/callings  - Llamadas/Citas
   ✅ /dashboard/patients  - Lista de pacientes
   ✅ /dashboard/records   - Registros médicos

👤 PACIENTE (jimenaruizcerna@gmail.com):
   ✅ /dashboard/profile      - Perfil personal
   ✅ /dashboard/history      - Historial médico
   ✅ /dashboard/appointments - Citas

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`);
}