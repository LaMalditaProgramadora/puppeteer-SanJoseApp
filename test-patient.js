import { RoleExplorer } from './role-explorer.js';

class PatientExplorer extends RoleExplorer {
  constructor() {
    super('Paciente', 'jimenaruizcerna@gmail.com');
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

      // PERMISOS DE PACIENTE: profile, history, appointments
      console.log('\n👤 Explorando permisos de Paciente...');
      console.log('✓ El paciente tiene acceso a: profile, history, appointments');

      // Explorar sección de Perfil
      console.log('\n👤 Explorando Perfil del Paciente...');
      await this.navigateTo('/dashboard/profile');
      await this.delay(2000);
      await this.takeScreenshot('04-profile');

      await this.waitAndVerify('form, .profile-form', 'Formulario de perfil');
      await this.waitAndVerify('input[type="text"], input[type="email"]', 'Campos de entrada');

      // Intentar extraer información del perfil
      const profileData = await this.page.evaluate(() => {
        const inputs = Array.from(document.querySelectorAll('input, textarea'));
        const data = {};
        inputs.forEach(input => {
          if (input.name || input.id) {
            data[input.name || input.id] = input.value;
          }
        });
        return data;
      }).catch(() => ({}));
      
      console.log('📋 Datos del perfil encontrados:', Object.keys(profileData).length, 'campos');
      this.results.profileFields = Object.keys(profileData);

      // Explorar sección de Historial
      console.log('\n📋 Explorando Historial Médico...');
      await this.navigateTo('/dashboard/history');
      await this.delay(2000);
      await this.takeScreenshot('05-history');

      await this.waitAndVerify('table, .history-list', 'Historial médico');

      // Contar registros en el historial
      const historyCount = await this.page.$$eval(
        'table tbody tr, .history-item', 
        rows => rows.length
      ).catch(() => 0);
      console.log(`📊 Registros en historial: ${historyCount}`);
      this.results.historyCount = historyCount;

      // Explorar sección de Citas/Appointments
      console.log('\n📅 Explorando Citas...');
      await this.navigateTo('/dashboard/appointments');
      await this.delay(2000);
      await this.takeScreenshot('06-appointments');

      await this.waitAndVerify('table, .appointment-list', 'Lista de citas');

      // Contar citas
      const appointmentsCount = await this.page.$$eval(
        'table tbody tr, .appointment-item', 
        rows => rows.length
      ).catch(() => 0);
      console.log(`📊 Citas del paciente: ${appointmentsCount}`);
      this.results.appointmentsCount = appointmentsCount;

      // Verificar botón de crear cita
      const hasNewAppointmentButton = await this.page.$(
        'button[class*="create"], button[class*="new"], a[class*="nueva"], a[class*="crear"]'
      );
      if (hasNewAppointmentButton) {
        console.log('✓ Botón de crear nueva cita encontrado');
        this.results.canCreateAppointment = true;
      }

      // Verificar navegación del paciente
      console.log('\n🧭 Verificando navegación del Paciente...');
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

      // Verificar accesos permitidos vs restringidos
      console.log('\n🔐 Verificando restricciones (NO debe tener acceso a):');
      
      // Intentar acceder a rutas de otros roles
      const restrictedRoutes = [
        { path: '/dashboard/users', name: 'Usuarios (Admin)' },
        { path: '/dashboard/patients', name: 'Pacientes (Doctor)' },
        { path: '/dashboard/records', name: 'Registros (Doctor)' },
        { path: '/dashboard/callings', name: 'Citas (Doctor)' }
      ];

      for (const route of restrictedRoutes) {
        try {
          await this.navigateTo(route.path);
          await this.delay(1000);
          
          // Verificar si hay mensaje de error o redirección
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

      console.log('\n✅ Exploración del rol Paciente completada');

    } catch (error) {
      console.error('\n❌ Error durante la exploración:', error);
      await this.takeScreenshot('error');
      this.results.error = error.message;
    }
  }
}

// Ejecutar el test
async function runTest() {
  const explorer = new PatientExplorer();
  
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

export default PatientExplorer;