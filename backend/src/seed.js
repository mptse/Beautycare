// Este script:
// 1. Crea (o recrea) todas las tablas según los modelos definidos.
// 2. Inserta datos de ejemplo para poder probar la aplicación de inmediato.
//
// Ejecutar con: npm run seed

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, Admin, Cliente, Servicio, Profesional, Horario, Cita } = require('./models');

async function seed() {
  // force:true elimina las tablas existentes y las vuelve a crear (solo para desarrollo)
  await sequelize.sync({ force: true });
  console.log('Tablas creadas.');

  // --- Admin de ejemplo ---
  const passwordHash = await bcrypt.hash('admin123', 10);
  await Admin.create({
    nombre: 'Administrador',
    email: 'admin@beautycare.com',
    password: passwordHash,
  });
  console.log('Admin de demostración creado.');

  // --- Servicios de ejemplo ---
  const servicios = await Servicio.bulkCreate([
    { nombre: 'Manicura clásica', descripcion: 'Limado, cutícula y esmaltado tradicional', precio: 25000, duracionMinutos: 45, imagenUrl: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=800&q=85' },
    { nombre: 'Manicura semipermanente', descripcion: 'Esmaltado de larga duración con secado UV', precio: 40000, duracionMinutos: 60, imagenUrl: 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=800&q=85' },
    { nombre: 'Limpieza facial profunda', descripcion: 'Limpieza, exfoliación e hidratación', precio: 60000, duracionMinutos: 75, imagenUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=85' },
    { nombre: 'Tratamiento antiedad', descripcion: 'Tratamiento facial con masaje y serum', precio: 90000, duracionMinutos: 90, imagenUrl: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=800&q=85' },
  ]);
  console.log(`${servicios.length} servicios creados.`);

  // --- Profesionales de ejemplo ---
  const profesionales = await Profesional.bulkCreate([
    { nombre: 'Laura Gómez', especialidad: 'Manicura y uñas' },
    { nombre: 'Camila Rojas', especialidad: 'Cuidado facial' },
  ]);
  console.log(`${profesionales.length} profesionales creados.`);

  // --- Horarios de ejemplo (Lunes a Sábado, 8am a 5pm para ambas) ---
  const horarios = [];
  for (const prof of profesionales) {
    for (let dia = 1; dia <= 6; dia++) { // 1=Lunes ... 6=Sábado
      horarios.push({
        profesionalId: prof.id,
        diaSemana: dia,
        horaInicio: '08:00',
        horaFin: '17:00',
      });
    }
  }
  await Horario.bulkCreate(horarios);
  console.log(`${horarios.length} horarios creados.`);

  // --- Datos históricos de ejemplo para reportes y aprendizaje automático ---
  const clientes = await Cliente.bulkCreate([
    { nombre: 'Andrea Pérez', telefono: '3001112233', email: 'andrea@example.com' },
    { nombre: 'María Torres', telefono: '3002223344', email: 'maria@example.com' },
    { nombre: 'Valentina Díaz', telefono: '3003334455', email: 'valentina@example.com' },
  ]);

  const citasHistoricas = [];
  const anioEjemplo = new Date().getFullYear();
  for (let mes = 1; mes <= 11; mes++) {
    const cantidad = 3 + ((mes * 2) % 5);
    for (let i = 0; i < cantidad; i++) {
      const servicio = servicios[(i + mes) % servicios.length];
      const profesional = profesionales[i % profesionales.length];
      citasHistoricas.push({
        clienteId: clientes[i % clientes.length].id,
        profesionalId: profesional.id,
        servicioId: servicio.id,
        fecha: `${anioEjemplo}-${String(mes).padStart(2, '0')}-${String(3 + (i * 2)).padStart(2, '0')}`,
        hora: ['09:00', '11:00', '14:00', '16:00'][i % 4],
        estado: 'completada',
      });
    }
  }
  await Cita.bulkCreate(citasHistoricas);
  console.log(`${citasHistoricas.length} citas históricas creadas para demostración.`);

  console.log('\n✅ Seed completado con éxito.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Error en el seed:', err);
  process.exit(1);
});