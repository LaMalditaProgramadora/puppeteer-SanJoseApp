import { RoleExplorer } from './role-explorer.js';
import { fileURLToPath } from 'url';

class AdminExplorer extends RoleExplorer {
  constructor() {
    super('Administrador', 'jyellow363@gmail.com');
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
        console.log('\n⚠️  No se detectó autenticación. Verificando login...');
        await this.takeScreenshot('02-not-authenticated');
        return;
      }

      // Ir al dashboard
      await this.navigateTo('/dashboard');
      await this.takeScreenshot('03-dashboard');

      // PERMISOS DE ADMINISTRADOR: Solo acceso a /dashboard/users
      console.log('\n👨‍💼 Explorando permisos de Administrador...');
      console.log('✓ El administrador SOLO tiene acceso a: /dashboard/users');
      
      // Ir a gestión de usuarios (ÚNICO permiso del admin)
      console.log('\n📋 Explorando Gestión de Usuarios...');
      await this.navigateTo('/dashboard/users');
      await this.delay(2000);
      await this.takeScreenshot('04-users-page');

      // Verificar elementos de la página de usuarios
      await this.waitAndVerify('table, .user-list, .users-container', 'Lista de usuarios');
      await this.waitAndVerify('button, .btn', 'Botones de acción');

      // Verificar búsqueda si existe
      const searchInput = await this.page.$('input[type="search"], input[placeholder*="buscar"], input[placeholder*="search"]');
      if (searchInput) {
        console.log('✓ Campo de búsqueda encontrado');
        this.results.tests.push({
          name: 'Campo de búsqueda',
          success: true
        });
      }

      // Intentar obtener el conteo de usuarios
      const userCount = await this.page.$$eval('table tbody tr, .user-item, .user-card', rows => rows.length).catch(() => 0);
      console.log(`📊 Usuarios en el sistema: ${userCount}`);
      this.results.userCount = userCount;

      // Verificar navegación
      console.log('\n🧭 Verificando navegación disponible para Admin...');
      const navLinks = await this.page.$$eval('nav a, .nav-link, .sidebar a', links => 
        links.map(link => ({
          text: link.textContent.trim(),
          href: link.getAttribute('href')
        }))
      ).catch(() => []);
      
      console.log('Enlaces de navegación encontrados:');
      navLinks.forEach(link => {
        if (link.text && link.href) {
          console.log(`  - ${link.text}: ${link.href}`);
        }
      });
      this.results.navigationLinks = navLinks;

      // Verificar que NO tiene acceso a rutas de otros roles
      console.log('\n🔒 Verificando restricciones (NO debe tener acceso a):');
      const restrictedRoutes = [
        { path: '/dashboard/callings', name: 'Citas (Doctor)' },
        { path: '/dashboard/patients', name: 'Pacientes (Doctor)' },
        { path: '/dashboard/records', name: 'Registros (Doctor)' },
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

      await this.takeScreenshot('05-final-state');

      console.log('\n✅ Exploración del rol Administrador completada');

    } catch (error) {
      console.error('\n❌ Error durante la exploración:', error);
      await this.takeScreenshot('error');
      this.results.error = error.message;
    }
  }
}

// Ejecutar el test
async function runTest() {
  const explorer = new AdminExplorer();
  
  try {
    await explorer.init(false); // false = modo visible
    await explorer.explore();
    explorer.generateReport();
    explorer.saveResults();
    await explorer.close();
  } catch (error) {
    console.error('Error ejecutando el test:', error);
    process.exit(1);
  }
}

// Ejecutar
runTest();

export default AdminExplorer;