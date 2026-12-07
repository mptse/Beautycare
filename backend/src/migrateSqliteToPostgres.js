require('dotenv').config();
const path = require('path');
const { Sequelize, QueryTypes } = require('sequelize');
const {
  sequelize: destino,
  Admin,
  Cliente,
  Servicio,
  Profesional,
  Horario,
  Cita,
} = require('./models');

const origen = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '..', 'database.sqlite'),
  logging: false,
});

const modelosAMigrar = [Cliente, Servicio, Profesional, Horario, Cita];
const aplicarCambios = process.argv.includes('--apply');

async function migrar() {
  if (!process.env.DATABASE_URL || destino.getDialect() !== 'postgres') {
    throw new Error('Configura DATABASE_URL para PostgreSQL en backend/.env.');
  }

  await Promise.all([origen.authenticate(), destino.authenticate()]);

  const conteos = [];
  for (const modelo of modelosAMigrar) {
    const tabla = modelo.getTableName();
    const tablaSql = origen.getQueryInterface().queryGenerator.quoteTable(tabla);
    const filas = await origen.query(`SELECT * FROM ${tablaSql} ORDER BY id`, {
      type: QueryTypes.SELECT,
    });
    const existentes = await modelo.count();
    conteos.push({ modelo, tabla, filas, existentes });
  }

  console.log('Vista previa de registros que se copiarán:');
  for (const item of conteos) {
    console.log(`${item.modelo.name}: origen=${item.filas.length}, destino=${item.existentes}`);
  }
  console.log(`Administrador existente en Supabase: ${await Admin.count()}`);

  if (!aplicarCambios) {
    console.log('Vista previa solamente. Ejecuta npm run db:migrate:demo para copiar.');
    return;
  }

  if (conteos.some((item) => item.existentes > 0)) {
    throw new Error('La migración se canceló: hay datos en tablas destino. No se modificó Supabase.');
  }

  const transaccion = await destino.transaction();
  try {
    for (const item of conteos) {
      if (item.filas.length === 0) continue;

      await item.modelo.bulkCreate(item.filas, {
        transaction: transaccion,
        validate: true,
      });

      const tablaSql = destino.getQueryInterface().queryGenerator.quoteTable(item.tabla);
      const nombreTabla = `"${String(item.tabla).replace(/"/g, '""')}"`;
      await destino.query(
        `SELECT setval(pg_get_serial_sequence(:nombreTabla, 'id'), COALESCE(MAX(id), 1), COUNT(*) > 0) FROM ${tablaSql}`,
        {
          replacements: { nombreTabla },
          type: QueryTypes.SELECT,
          transaction: transaccion,
        }
      );
    }

    await transaccion.commit();
  } catch (error) {
    await transaccion.rollback();
    throw error;
  }

  console.log('Migración completada. No se copió el administrador de SQLite.');
}

migrar()
  .catch((error) => {
    console.error('Error en la migración:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await Promise.all([origen.close(), destino.close()]);
  });
