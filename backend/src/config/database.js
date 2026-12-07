// Configuración de la conexión a la base de datos.
// Usamos SQLite en desarrollo (archivo local, cero configuración).
// Para pasar a PostgreSQL en producción solo hay que cambiar 'dialect'
// y las credenciales, el resto del código (modelos, controladores) no cambia.

const { Sequelize } = require('sequelize');
const path = require('path');

const databaseUrl = process.env.DATABASE_URL;

const sequelize = databaseUrl
  ? new Sequelize(databaseUrl, {
      dialect: 'postgres',
      logging: false,
      pool: { max: 5, min: 0, idle: 10000 },
    })
  : new Sequelize({
      dialect: 'sqlite',
      storage: path.join(__dirname, '..', '..', 'database.sqlite'),
      logging: false,
    });

module.exports = sequelize;
