import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { loadCookiesFromFile, applyCookiesToPage } from './cookie-manager.js';

export class RoleExplorer {
  constructor(roleName, email, baseUrl = 'https://prescripcion-medica.onrender.com') {
    this.roleName = roleName;
    this.email = email;
    this.baseUrl = baseUrl;
    this.browser = null;
    this.page = null;
    this.screenshotsDir = `./screenshots/${roleName.toLowerCase()}`;
    this.results = {
      role: roleName,
      email: email,
      timestamp: new Date().toISOString(),
      tests: []
    };
  }

  /**
   * Inicializa el navegador y la página
   */
  async init(headless = false) {
    console.log(`\n🚀 Iniciando explorer para rol: ${this.roleName}`);
    console.log(`📧 Email: ${this.email}\n`);

    // Crear directorio de screenshots
    if (!fs.existsSync(this.screenshotsDir)) {
      fs.mkdirSync(this.screenshotsDir, { recursive: true });
    }

    // Lanzar navegador
    this.browser = await puppeteer.launch({
      headless,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-web-security',
        '--disable-features=IsolateOrigins,site-per-process'
      ]
    });

    this.page = await this.browser.newPage();
    await this.page.setViewport({ width: 1920, height: 1080 });

    // Cargar cookies
    const cookies = loadCookiesFromFile('cookies.json');
    if (cookies.length > 0) {
      await applyCookiesToPage(this.page, cookies);
      console.log('✓ Cookies aplicadas\n');
    } else {
      console.log('⚠ No se encontraron cookies. Intenta con autenticación manual.\n');
    }
  }

  /**
   * Toma un screenshot y lo guarda
   */
  async takeScreenshot(name) {
    const filename = `${name}-${Date.now()}.png`;
    const filepath = path.join(this.screenshotsDir, filename);
    await this.page.screenshot({ path: filepath, fullPage: true });
    console.log(`📸 Screenshot guardado: ${filepath}`);
    return filepath;
  }

  /**
   * Espera y verifica que un selector exista
   */
  async waitAndVerify(selector, name, timeout = 5000) {
    console.log(`🔍 Verificando: ${name}`);
    const testResult = {
      name,
      selector,
      success: false,
      error: null
    };

    try {
      await this.page.waitForSelector(selector, { timeout });
      testResult.success = true;
      console.log(`  ✓ ${name} encontrado`);
    } catch (error) {
      testResult.error = error.message;
      console.log(`  ✗ ${name} NO encontrado`);
    }

    this.results.tests.push(testResult);
    return testResult.success;
  }

  /**
   * Navega a una URL y espera a que cargue
   */
  async navigateTo(path, waitForSelector = null) {
    const url = `${this.baseUrl}${path}`;
    console.log(`🌐 Navegando a: ${url}`);
    
    await this.page.goto(url, { 
      waitUntil: 'networkidle2',
      timeout: 30000 
    });

    if (waitForSelector) {
      await this.page.waitForSelector(waitForSelector, { timeout: 10000 });
    }

    await this.delay(1000);
  }

  /**
   * Espera un tiempo determinado
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Obtiene el texto de un elemento
   */
  async getText(selector) {
    try {
      return await this.page.$eval(selector, el => el.textContent);
    } catch {
      return null;
    }
  }

  /**
   * Hace clic en un elemento
   */
  async clickElement(selector, name) {
    console.log(`🖱️  Haciendo clic en: ${name}`);
    try {
      await this.page.click(selector);
      await this.delay(1000);
      return true;
    } catch (error) {
      console.log(`  ✗ Error al hacer clic: ${error.message}`);
      return false;
    }
  }

  /**
   * Guarda los resultados en un archivo JSON
   */
  saveResults() {
    const filename = `results-${this.roleName.toLowerCase()}-${Date.now()}.json`;
    fs.writeFileSync(filename, JSON.stringify(this.results, null, 2));
    console.log(`\n💾 Resultados guardados en: ${filename}`);
  }

  /**
   * Cierra el navegador
   */
  async close() {
    if (this.browser) {
      await this.browser.close();
      console.log('\n👋 Navegador cerrado');
    }
  }

  /**
   * Genera un reporte resumido
   */
  generateReport() {
    const total = this.results.tests.length;
    const passed = this.results.tests.filter(t => t.success).length;
    const failed = total - passed;

    console.log('\n' + '='.repeat(60));
    console.log(`📊 REPORTE - ${this.roleName}`);
    console.log('='.repeat(60));
    console.log(`Total de tests: ${total}`);
    console.log(`✓ Exitosos: ${passed}`);
    console.log(`✗ Fallidos: ${failed}`);
    console.log(`Porcentaje de éxito: ${((passed/total) * 100).toFixed(1)}%`);
    console.log('='.repeat(60) + '\n');
  }
}