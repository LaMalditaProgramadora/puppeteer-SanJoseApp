import puppeteer from 'puppeteer';

console.log('Iniciando test simple...');

const browser = await puppeteer.launch({ headless: false });
const page = await browser.newPage();
await page.goto('https://google.com');
console.log('✓ Google cargado');

setTimeout(async () => {
  await browser.close();
  console.log('✓ Navegador cerrado');
}, 3000);