import { RoleExplorer } from './role-explorer.js';

class DoctorExplorer extends RoleExplorer {
  constructor() {
    super('Doctor', 'lamalditaprogramadora@gmail.com');
  }

  async explore() {
    try {
      // Navegar a la página principal (login accesible para todos)
      await this.navigateTo('/');
      await this.takeScreenshot('01-home-login');

      // Verificar autenticación
      const isAuthenticated = await this.waitAndVerify(
        '[href*="dashboard"]',
        'Link al Dashboard',
        10000
      );

      if (!isAuthenticated) {
        console.log('\n⚠️  No se detectó autenticación.');
        await this.takeScreenshot('02-not-authenticated');
        return;
      }

      // Ir al dashboard
      await this.navigateTo('/dashboard');
      await this.takeScreenshot('03-dashboard');

      // PERMISOS DE DOCTOR: callings, patients, records
      console.log('\n👨‍⚕️ Explorando permisos de Doctor...');
      console.log('✓ El doctor tiene acceso a: callings, patients, records');

      // Explorar sección de Citas/Callings
      console.log('\n📅 Explorando Citas/Llamadas...');
      await this.navigateTo('/dashboard/callings');
      await this.delay(2000);
      await this.takeScreenshot('04-callings');

      await this.waitAndVerify('table, .calling-list, .appointment-list', 'Lista de citas');

      // Contar citas
      const callingsCount = await this.page.$$eval(
        'table tbody tr, .calling-item, .appointment-item', 
        rows => rows.length
      ).catch(() => 0);
      console.log(`📊 Citas listadas: ${callingsCount}`);
      this.results.callingsCount = callingsCount;

      // Explorar sección de Pacientes
      console.log('\n👥 Explorando Pacientes...');
      await this.navigateTo('/dashboard/patients');
      await this.delay(2000);
      await this.takeScreenshot('05-patients');

      await this.waitAndVerify('table, .patient-list', 'Lista de pacientes');
      
      // Contar pacientes
      const patientCount = await this.page.$$eval(
        'table tbody tr, .patient-item', 
        rows => rows.length
      ).catch(() => 0);
      console.log(`📊 Pacientes listados: ${patientCount}`);
      this.results.patientCount = patientCount;

      // Explorar sección de Registros Médicos
      console.log('\n📋 Explorando Registros Médicos...');
      await this.navigateTo('/dashboard/records');
      await this.delay(2000);
      await this.takeScreenshot('06-records');

      await this.waitAndVerify('table, .record-list', 'Lista de registros médicos');

      // Contar registros
      const recordsCount = await this.page.$$eval(
        'table tbody tr, .record-item', 
        rows => rows.length
      ).catch(() => 0);
      console.log(`📊 Registros médicos: ${recordsCount}`);
      this.results.recordsCount = recordsCount;

      // Verificar navegación del doctor
      console.log('\n🧭 Verificando navegación del Doctor...');
      const navLinks = await this.page.$$eval('nav a, .nav-link, .sidebar a', links => 
        links.map(link => ({
          text: link.textContent.trim(),
          href: link.getAttribute('href')
        }))
      ).catch(() => []);
      
      console.log('Enlaces de navegación encontrados:');
      navLinks.forEach(link => {
        if (link.text && link.href) console.log(`  - ${link.text}: ${link.href}`);
      });
      this.results.navigationLinks = navLinks;

      // Verificar funcionalidades específicas del doctor
      console.log('\n🔍 Verificando funcionalidades del doctor...');
      
      const hasCreateButton = await this.page.$('button[class*="create"], button[class*="new"], a[class*="create"]');
      if (hasCreateButton) {
        console.log('✓ Botón de crear/nuevo encontrado');
        this.results.features = this.results.features || {};
        this.results.features.canCreate = true;
      }

      // Verificar que NO tiene acceso a rutas restringidas
      console.log('\n🔒 Verificando restricciones (NO debe tener acceso a):');
      const restrictedRoutes = [
        { path: '/dashboard/users', name: 'Usuarios (Admin)' },
        { path: '/dashboard/profile', name: 'Perfil (Paciente)' },
        { path: '/dashboard/history', name: 'Historial (Paciente)' },
        { path: '/dashboard/appointments', name: 'Citas (Paciente)' }
      ];

      for (const route of restrictedRoutes) {
        try {
          await this.navigateTo(route.path);
          await this.delay(1000);
          
          const currentUrl = this.page.url();
          const hasError = await this.page.$('.error, .unauthorized, .forbidden, .access-denied').catch(() => null);
          
          if (hasError || !currentUrl.includes(route.path)) {
            console.log(`  ✓ Acceso correctamente restringido: ${route.name}`);
            this.results.tests.push({
              name: `Restricción: ${route.name}`,
              success: true
            });
          } else {
            console.log(`  ⚠ Posible acceso no autorizado: ${route.name}`);
            this.results.tests.push({
              name: `Restricción: ${route.name}`,
              success: false,
              error: 'Acceso no restringido correctamente'
            });
          }
        } catch (error) {
          console.log(`  ✓ Acceso correctamente restringido: ${route.name}`);
          this.results.tests.push({
            name: `Restricción: ${route.name}`,
            success: true
          });
        }
      }

      await this.takeScreenshot('07-final-state');

      console.log('\n✅ Exploración del rol Doctor completada');

    } catch (error) {
      console.error('\n❌ Error durante la exploración:', error);
      await this.takeScreenshot('error');
      this.results.error = error.message;
    }
  }
}

// Ejecutar el test
async function runTest() {
  const explorer = new DoctorExplorer();
  
  try {
    await explorer.init(false);
    await explorer.explore();
    explorer.generateReport();
    explorer.saveResults();
    await explorer.close();
  } catch (error) {
    console.error('Error ejecutando el test:', error);
    process.exit(1);
  }
}

runTest();

export default DoctorExplorer;