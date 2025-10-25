/**
 * SCRIPT PARA EXTRAER COOKIES MANUALMENTE DESDE CHROME DEVTOOLS
 * 
 * INSTRUCCIONES:
 * 1. Abre Chrome y ve a https://prescripcion-medica.onrender.com
 * 2. Inicia sesión con tu cuenta de Gmail
 * 3. Una vez autenticado, abre DevTools (F12)
 * 4. Ve a la pestaña "Console"
 * 5. Copia y pega el código de abajo y presiona Enter
 * 6. Copia el resultado JSON que aparece
 * 7. Pégalo en un archivo llamado "cookies.json" en este proyecto
 */

// CÓDIGO PARA COPIAR EN LA CONSOLA DE CHROME:
/*

(function() {
  const cookies = document.cookie.split(';').map(cookie => {
    const [name, value] = cookie.trim().split('=');
    return {
      name: name,
      value: value,
      domain: window.location.hostname,
      path: '/',
      expires: Date.now() / 1000 + 86400 * 30, // 30 días
      httpOnly: false,
      secure: window.location.protocol === 'https:',
      sameSite: 'Lax'
    };
  });
  
  console.log('🍪 Cookies extraídas:', cookies.length);
  console.log('\n📋 Copia el siguiente JSON:\n');
  console.log(JSON.stringify(cookies, null, 2));
  
  // También lo copiamos al portapapeles
  navigator.clipboard.writeText(JSON.stringify(cookies, null, 2))
    .then(() => console.log('\n✅ JSON copiado al portapapeles!'))
    .catch(() => console.log('\n⚠ No se pudo copiar automáticamente, cópialo manualmente'));
  
  return cookies;
})();

*/

console.log('ℹ️  Lee las instrucciones en este archivo para extraer cookies manualmente');
