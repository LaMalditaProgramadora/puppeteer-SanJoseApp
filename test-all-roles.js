import AdminExplorer from './test-admin.js';
import DoctorExplorer from './test-doctor.js';
import PatientExplorer from './test-patient.js';
import fs from 'fs';

/**
 * Ejecuta todos los tests de roles secuencialmente
 */
async function runAllTests() {
  console.log('\n' + '='.repeat(70));
  console.log('🚀 INICIANDO TESTS DE TODOS LOS ROLES');
  console.log('='.repeat(70) + '\n');

  const startTime = Date.now();
  const allResults = {
    timestamp: new Date().toISOString(),
    roles: []
  };

  // Test 1: Administrador
  console.log('\n' + '─'.repeat(70));
  console.log('TEST 1/3: ROL ADMINISTRADOR');
  console.log('─'.repeat(70));
  
  const adminExplorer = new AdminExplorer();
  try {
    await adminExplorer.init(false);
    await adminExplorer.explore();
    adminExplorer.generateReport();
    allResults.roles.push(adminExplorer.results);
  } catch (error) {
    console.error('❌ Error en test de Admin:', error);
  } finally {
    await adminExplorer.close();
  }

  await delay(3000); // Pausa entre tests

  // Test 2: Doctor
  console.log('\n' + '─'.repeat(70));
  console.log('TEST 2/3: ROL DOCTOR');
  console.log('─'.repeat(70));
  
  const doctorExplorer = new DoctorExplorer();
  try {
    await doctorExplorer.init(false);
    await doctorExplorer.explore();
    doctorExplorer.generateReport();
    allResults.roles.push(doctorExplorer.results);
  } catch (error) {
    console.error('❌ Error en test de Doctor:', error);
  } finally {
    await doctorExplorer.close();
  }

  await delay(3000); // Pausa entre tests

  // Test 3: Paciente
  console.log('\n' + '─'.repeat(70));
  console.log('TEST 3/3: ROL PACIENTE');
  console.log('─'.repeat(70));
  
  const patientExplorer = new PatientExplorer();
  try {
    await patientExplorer.init(false);
    await patientExplorer.explore();
    patientExplorer.generateReport();
    allResults.roles.push(patientExplorer.results);
  } catch (error) {
    console.error('❌ Error en test de Paciente:', error);
  } finally {
    await patientExplorer.close();
  }

  // Generar reporte final
  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);

  console.log('\n' + '='.repeat(70));
  console.log('📊 REPORTE FINAL - TODOS LOS ROLES');
  console.log('='.repeat(70));
  
  allResults.roles.forEach(roleResult => {
    const total = roleResult.tests.length;
    const passed = roleResult.tests.filter(t => t.success).length;
    console.log(`\n${roleResult.role} (${roleResult.email}):`);
    console.log(`  Tests ejecutados: ${total}`);
    console.log(`  ✓ Exitosos: ${passed}`);
    console.log(`  ✗ Fallidos: ${total - passed}`);
    console.log(`  Éxito: ${((passed/total) * 100).toFixed(1)}%`);
  });

  console.log(`\n⏱️  Tiempo total de ejecución: ${duration}s`);
  console.log('='.repeat(70) + '\n');

  // Guardar reporte consolidado
  const reportFilename = `report-all-roles-${Date.now()}.json`;
  fs.writeFileSync(reportFilename, JSON.stringify(allResults, null, 2));
  console.log(`💾 Reporte consolidado guardado en: ${reportFilename}\n`);

  // Generar reporte HTML
  generateHTMLReport(allResults, reportFilename.replace('.json', '.html'));
}

/**
 * Genera un reporte HTML visual
 */
function generateHTMLReport(results, filename) {
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reporte de Tests - Prescripción Médica</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
            min-height: 100vh;
        }
        .container { 
            max-width: 1200px; 
            margin: 0 auto; 
            background: white; 
            border-radius: 20px; 
            padding: 40px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }
        h1 { 
            color: #333; 
            margin-bottom: 10px; 
            font-size: 2.5em;
        }
        .timestamp { 
            color: #666; 
            margin-bottom: 30px; 
            font-size: 0.9em;
        }
        .role-card { 
            background: #f8f9fa; 
            padding: 25px; 
            margin: 20px 0; 
            border-radius: 15px;
            border-left: 5px solid #667eea;
        }
        .role-header { 
            display: flex; 
            justify-content: space-between; 
            align-items: center;
            margin-bottom: 20px;
        }
        .role-title { 
            font-size: 1.5em; 
            color: #333;
            font-weight: 600;
        }
        .email { 
            color: #666; 
            font-size: 0.9em;
        }
        .stats { 
            display: grid; 
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); 
            gap: 15px; 
            margin: 20px 0;
        }
        .stat { 
            background: white; 
            padding: 15px; 
            border-radius: 10px; 
            text-align: center;
            box-shadow: 0 2px 10px rgba(0,0,0,0.05);
        }
        .stat-value { 
            font-size: 2em; 
            font-weight: bold; 
            color: #667eea;
        }
        .stat-label { 
            color: #666; 
            font-size: 0.85em; 
            margin-top: 5px;
        }
        .test-list { 
            margin-top: 20px;
        }
        .test-item { 
            padding: 12px; 
            margin: 8px 0; 
            border-radius: 8px; 
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .test-success { 
            background: #d4edda; 
            border-left: 4px solid #28a745;
        }
        .test-failed { 
            background: #f8d7da; 
            border-left: 4px solid #dc3545;
        }
        .badge { 
            padding: 5px 12px; 
            border-radius: 20px; 
            font-size: 0.85em;
            font-weight: 600;
        }
        .badge-success { 
            background: #28a745; 
            color: white;
        }
        .badge-failed { 
            background: #dc3545; 
            color: white;
        }
        .summary { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white; 
            padding: 30px; 
            border-radius: 15px; 
            margin-bottom: 30px;
            text-align: center;
        }
        .summary h2 { 
            margin-bottom: 20px;
            font-size: 2em;
        }
        .summary-stats { 
            display: flex; 
            justify-content: space-around; 
            margin-top: 20px;
        }
        .summary-stat { 
            text-align: center;
        }
        .summary-value { 
            font-size: 3em; 
            font-weight: bold;
        }
        .summary-label { 
            font-size: 1em; 
            opacity: 0.9;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🏥 Reporte de Tests - Prescripción Médica</h1>
        <div class="timestamp">Ejecutado el: ${new Date(results.timestamp).toLocaleString('es-ES')}</div>
        
        <div class="summary">
            <h2>📊 Resumen General</h2>
            <div class="summary-stats">
                <div class="summary-stat">
                    <div class="summary-value">${results.roles.length}</div>
                    <div class="summary-label">Roles Probados</div>
                </div>
                <div class="summary-stat">
                    <div class="summary-value">${results.roles.reduce((sum, r) => sum + r.tests.length, 0)}</div>
                    <div class="summary-label">Tests Totales</div>
                </div>
                <div class="summary-stat">
                    <div class="summary-value">${results.roles.reduce((sum, r) => sum + r.tests.filter(t => t.success).length, 0)}</div>
                    <div class="summary-label">Tests Exitosos</div>
                </div>
            </div>
        </div>

        ${results.roles.map(role => {
          const total = role.tests.length;
          const passed = role.tests.filter(t => t.success).length;
          const failed = total - passed;
          const percentage = ((passed/total) * 100).toFixed(1);
          
          return `
            <div class="role-card">
                <div class="role-header">
                    <div>
                        <div class="role-title">${role.role}</div>
                        <div class="email">${role.email}</div>
                    </div>
                </div>
                
                <div class="stats">
                    <div class="stat">
                        <div class="stat-value">${total}</div>
                        <div class="stat-label">Tests Totales</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value" style="color: #28a745">${passed}</div>
                        <div class="stat-label">Exitosos</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value" style="color: #dc3545">${failed}</div>
                        <div class="stat-label">Fallidos</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value">${percentage}%</div>
                        <div class="stat-label">Éxito</div>
                    </div>
                </div>

                <div class="test-list">
                    <h3 style="margin-bottom: 15px; color: #333;">Detalle de Tests:</h3>
                    ${role.tests.map(test => `
                        <div class="test-item ${test.success ? 'test-success' : 'test-failed'}">
                            <span>${test.name}</span>
                            <span class="badge ${test.success ? 'badge-success' : 'badge-failed'}">
                                ${test.success ? '✓ Exitoso' : '✗ Fallido'}
                            </span>
                        </div>
                    `).join('')}
                </div>
            </div>
          `;
        }).join('')}
    </div>
</body>
</html>`;

  fs.writeFileSync(filename, html);
  console.log(`📄 Reporte HTML generado: ${filename}\n`);
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Ejecutar
runAllTests().catch(console.error);
