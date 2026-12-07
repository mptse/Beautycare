require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, Admin } = require('./models');

async function inicializarBaseDeDatos() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log('Esquema de base de datos verificado sin borrar tablas existentes.');

    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (!email && !password) {
      console.log('No se creó administrador. Define ADMIN_EMAIL y ADMIN_PASSWORD para crearlo.');
      return;
    }

    if (!email || !password) {
      throw new Error('ADMIN_EMAIL y ADMIN_PASSWORD deben configurarse juntos.');
    }

    const adminExistente = await Admin.findOne({ where: { email } });
    if (adminExistente) {
      console.log('El administrador indicado ya existe; no se modificó su cuenta.');
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await Admin.create({
      nombre: process.env.ADMIN_NAME || 'Administrador',
      email,
      password: passwordHash,
    });
    console.log(`Administrador creado: ${email}`);
  } finally {
    await sequelize.close();
  }
}

inicializarBaseDeDatos().catch((error) => {
  console.error('Error al inicializar la base de datos:', error);
  process.exitCode = 1;
});
