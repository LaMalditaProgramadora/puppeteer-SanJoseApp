import puppeteer from 'puppeteer';
import { loadCookiesFromFile, applyCookiesToPage } from './cookie-manager.js';
import fs from 'fs';

/**
 * Script de verificación rápida para depurar problemas
 */
async function quickTest() {
  console.log('\n🔍 VERIFICACIÓN RÁPIDA DEL SISTEMA\n');
  console.log('='.repeat(60));

  // 1. Verificar archivo de cookies
  console.log('\n1️⃣  Verificando cookies...');
  if (fs.existsSync('cookies.json')) {
    const cookies = loadCookiesFromFile('cookies.json');
    console.log(`   ✓ Archivo cookies.json encontrado (${cookies.length} cookies)`);
    
    if (cookies.length > 0) {
      console.log('   Cookies disponibles:');
      cookies.forEach(c => {
        console.log(`     - ${c.name} (${c.domain})`);
      });
    }
  } else {
    console.log('   ✗ No se encontró cookies.json');
    console.log('   💡 Crea este archivo siguiendo las instrucciones del README');
  }

  // 2. Verificar Puppeteer
  console.log('\n2️⃣  Verificando Puppeteer...');
  try {
    const browser = await puppeteer.launch({ 
      headless: false,
      args: ['--no-sandbox']
    });
    console.log('   ✓ Puppeteer funciona correctamente');
    
    const page = await browser.newPage();
    
    // 3. Probar navegación básica
    console.log('\n3️⃣  Probando navegación...');
    await page.goto('https://prescripcion-medica.onrender.com', {
      waitUntil: 'networkidle2',
      timeout: 30000
    });
    console.log('   ✓ Sitio web accesible');
    
    const title = await page.title();
    console.log(`   📄 Título de la página: "${title}"`);
    
    // 4. Aplicar cookies si existen
    if (fs.existsSync('cookies.json')) {
      console.log('\n4️⃣  Aplicando cookies...');
      const cookies = loadCookiesFromFile('cookies.json');
      await applyCookiesToPage(page, cookies);
      
      await page.reload({ waitUntil: 'networkidle2' });
      console.log('   ✓ Cookies aplicadas y página recargada');
      
      // Verificar si estamos autenticados
      await new Promise(resolve => setTimeout(resolve, 2000));
      const url = page.url();
      console.log(`   📍 URL actual: ${url}`);
      
      if (url.includes('dashboard')) {
        console.log('   ✓ ¡Autenticación exitosa! Ya estás en el dashboard');
      } else {
        console.log('   ⚠ No se detectó autenticación automática');
        console.log('   💡 Es posible que necesites iniciar sesión manualmente');
      }
    }
    
    console.log('\n5️⃣  Tomando screenshot de prueba...');
    if (!fs.existsSync('./screenshots')) {
      fs.mkdirSync('./screenshots', { recursive: true });
    }
    await page.screenshot({ 
      path: './screenshots/quick-test.png',
      fullPage: true 
    });
    console.log('   ✓ Screenshot guardado en: ./screenshots/quick-test.png');
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ VERIFICACIÓN COMPLETADA');
    console.log('='.repeat(60));
    console.log('\n💡 Puedes cerrar el navegador presionando Ctrl+C\n');
    
    // Mantener el navegador abierto por 10 segundos
    await new Promise(resolve => setTimeout(resolve, 10000));
    
    await browser.close();
    console.log('\n👋 Navegador cerrado\n');
    
  } catch (error) {
    console.error('\n❌ Error durante la verificación:', error.message);
    console.log('\n💡 Posibles soluciones:');
    console.log('   1. Verifica tu conexión a internet');
    console.log('   2. Asegúrate de que el sitio esté accesible');
    console.log('   3. Intenta ejecutar: npm install');
  }
}

// Ejecutar
quickTest().catch(console.error);