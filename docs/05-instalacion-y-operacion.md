# BeautyCare — Instalación y operación

## 1. Requisitos

- Node.js `^20.19.0` o `>=22.12.0` (requisito de las herramientas actuales del frontend).
- npm.
- Dos terminales para mantener frontend y backend activos durante el desarrollo.

Comprueba las versiones:

```powershell
node --version
npm --version
```

## 2. Instalación inicial

Abre una terminal en la carpeta raíz del proyecto y restaura las dependencias de cada aplicación:

```powershell
Set-Location backend
npm install

Set-Location ..\frontend
npm install
```

## 3. Base de datos de demostración

Desde `backend`, ejecuta:

```powershell
npm run seed
```

Este comando **elimina y vuelve a crear todas las tablas** (`sequelize.sync({ force: true })`) y carga un administrador, servicios, profesionales, horarios y citas históricas de demostración. No lo ejecutes sobre una base de datos con información que quieras conservar.

La base de datos SQLite se guarda en `backend/database.sqlite`. Está excluida del control de versiones; cada instalación puede tener sus propios datos.

Credenciales que crea el seed de demostración:

```text
Correo: admin@beautycare.com
Contraseña: admin123
```

No uses las credenciales de demostración en producción.

## 4. Configuración de entorno

El backend carga variables mediante `dotenv`. Puedes crear `backend/.env` localmente (no lo subas al repositorio) con:

```env
PORT=4000
JWT_SECRET=reemplaza-por-un-secreto-largo-y-aleatorio
FRONTEND_URL=http://localhost:5173
```

- `PORT`: puerto de Express; por defecto es `4000`.
- `JWT_SECRET`: clave privada usada para firmar los tokens administrativos. Debe ser secreta y distinta por entorno.
- `FRONTEND_URL`: origen permitido por CORS cuando el frontend se despliega en otro origen. El frontend local usa un proxy de Vite hacia el backend.

El archivo de entorno no es necesario para la demostración local si el backend se ejecuta con el puerto por defecto, pero sí debes definir `JWT_SECRET` para iniciar sesión correctamente. No guardes secretos en Git ni los incluyas en capturas.

## 5. Arranque local

### Terminal 1: backend

```powershell
Set-Location backend
npm run dev
```

El servidor usa `http://localhost:4000`. La ruta raíz `http://localhost:4000/` confirma que la API está activa.

### Terminal 2: frontend

```powershell
Set-Location frontend
npm run dev
```

Abre la URL que aparezca como `Local` en la terminal de Vite. Normalmente es `http://localhost:5173/`. Si el puerto está ocupado, Vite elige otro automáticamente. El proxy configurado en `frontend/vite.config.js` reenvía `/api` a `http://localhost:4000`.

No cierres las terminales mientras uses la aplicación. Para detener cada proceso, pulsa `Ctrl+C` en la terminal correspondiente.

## 6. Comandos disponibles

### Backend

| Comando | Uso |
|---|---|
| `npm run dev` | Inicia Express con reinicio automático al cambiar archivos. |
| `npm start` | Inicia Express sin modo de desarrollo. |
| `npm run seed` | Recrea la base de datos y carga datos de demostración. **Destructivo para los datos actuales.** |
| `npm run db:init` | Crea las tablas faltantes sin borrar datos y opcionalmente crea el administrador configurado en variables de entorno. |
| `npm run db:migrate:preview` | Muestra conteos antes de copiar registros de SQLite a PostgreSQL. |
| `npm run db:migrate:demo` | Copia registros de demostración de SQLite a PostgreSQL si las tablas destino están vacías. |
| `npm test` | Ejecuta pruebas unitarias con el test runner integrado de Node. |

### Frontend

| Comando | Uso |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo Vite. |
| `npm run build` | Genera el bundle de producción en `frontend/dist`. |
| `npm run preview` | Sirve localmente el bundle generado. |

## 7. Validaciones

Desde la carpeta del proyecto:

```powershell
Set-Location backend
npm test

Set-Location ..\frontend
npm run build
```

El directorio `frontend/dist` es un artefacto generado por la compilación, no una fuente que se edite manualmente.

## 8. Tratamiento de datos y predicciones

Las transformaciones usadas por predicciones se encuentran en `backend/src/services/mlDataService.js`. El reporte considera citas completadas y las agrega por mes; valores numéricos negativos o no válidos se normalizan y los registros duplicados se descartan según su identificador, fecha y hora. Se filtran fechas que no tienen el formato esperado `YYYY-MM-DD`; la limpieza no reemplaza la revisión de la calidad de los datos. La regresión lineal proyecta el siguiente punto de la serie.

El resultado es exploratorio y depende de la cobertura y calidad de los datos. El seed crea datos sintéticos para probar la interfaz; no representan el desempeño real del negocio. Revisa [el manual de usuario](./04-manual-usuario.md#5-interpretación-de-las-estimaciones) para las limitaciones de interpretación.

## 9. Recomendaciones para producción

Esta configuración está pensada para desarrollo local y demostración. Antes de desplegar:

1. Sustituye las credenciales de administrador de demostración mediante un procedimiento administrativo seguro y define un `JWT_SECRET` aleatorio y privado. El panel actual no incluye una pantalla para gestionar administradores o cambiar contraseñas.
2. No ejecutes `npm run seed` en una base con datos reales.
3. Configura HTTPS, CORS para el dominio real del frontend y variables de entorno seguras.
4. Evalúa una base de datos administrada y una estrategia de copias de seguridad y restauración.
5. Revisa dependencias, registros, límites de acceso y políticas de privacidad aplicables.
6. Valida reservas, reportes y restauración de copias en un entorno de pruebas antes del despliegue.

La aplicación no incluye pagos en línea ni envío automático de correos o mensajes.

## 11. Publicación con Render y Supabase

El despliegue recomendado separa el sitio React, la API Express y la base PostgreSQL:

```text
Navegador → Render Static Site (frontend) → Render Web Service (API) → Supabase PostgreSQL
```

### 11.1 Preparar Supabase

1. Crea un proyecto y guarda la contraseña de la base de datos.
2. En **Connect**, copia la URI de **Session pooler**. Para una conexión desde una red IPv4, este modo es compatible con un backend persistente.
3. La URI debe exigir TLS con `sslmode=require`. Codifica caracteres reservados de la contraseña para que sean válidos en una URL.
4. No pegues la URI en el frontend, el repositorio ni el chat.

### 11.2 Crear el esquema y el administrador inicial

Para trabajar localmente contra Supabase, añade la URI a `backend/.env` como `DATABASE_URL`. Mantén allí también un `JWT_SECRET` privado. Para un entorno real, configura un administrador propio con `ADMIN_NAME`, `ADMIN_EMAIL` y `ADMIN_PASSWORD`; no uses las credenciales de demostración.

Desde la carpeta `backend`, ejecuta una sola vez contra la base vacía:

```powershell
npm run db:init
```

Este comando crea las tablas que falten sin borrar datos. Si las variables del administrador están definidas, crea esa cuenta con contraseña cifrada. Si ya existe el correo, no modifica la cuenta. Para la primera configuración, agrega servicios, profesionales y horarios desde el panel administrativo.

**No ejecutes `npm run seed` en producción:** elimina y recrea todas las tablas, e inserta datos y credenciales de demostración.

### Migrar datos locales de demostración

Si ya inicializaste Supabase, el `.env` apunta a PostgreSQL y el archivo SQLite local todavía contiene el seed de demostración, puedes copiar clientes, servicios, profesionales, horarios y citas sin copiar el administrador local:

1. Revisa primero los conteos de origen y destino:

   ```powershell
   npm run db:migrate:preview
   ```

2. Ejecuta la copia solo si el destino está vacío (excepto el administrador):

   ```powershell
   npm run db:migrate:demo
   ```

El script conserva los identificadores y relaciones, usa una transacción y se detiene si detecta registros existentes en las tablas destino. La cuenta administrativa creada en Supabase se conserva. El conjunto de citas y clientes del seed es ficticio; no lo presentes como actividad real.

### 11.3 Publicar el backend en Render

1. Crea un **Web Service** desde el repositorio de Git.
2. Configura **Root Directory** como `backend`, **Build Command** como `npm install` y **Start Command** como `npm start`.
3. En variables de entorno de Render, define:
   - `DATABASE_URL`: URI de Supabase con `sslmode=require`.
   - `JWT_SECRET`: secreto aleatorio privado.
   - `FRONTEND_URL`: URL pública del Static Site, sin `/` al final.
4. Despliega y comprueba la ruta raíz de la API. El backend usa el `PORT` proporcionado por Render.

### 11.4 Publicar el frontend en Render

1. Crea un **Static Site** desde el mismo repositorio.
2. Configura **Root Directory** como `frontend`, **Build Command** como `npm install && npm run build` y **Publish Directory** como `dist`.
3. Añade la variable de entorno de compilación `VITE_API_URL` con la URL pública del backend terminada en `/api`, por ejemplo `https://beautycare-api.onrender.com/api`.
4. Añade una regla de rewrite `/*` → `/index.html` con estado `200` para que las rutas de React Router funcionen al recargar la página.
5. Despliega el frontend y usa su URL exacta como `FRONTEND_URL` en el backend. Si cambias esta variable, vuelve a desplegar el backend.

`VITE_API_URL` se usa durante la compilación del frontend; cambia esa variable en Render y vuelve a desplegar el Static Site para aplicar una URL nueva. Render no recibe el archivo local `backend/.env`; sus secretos se configuran en el panel de entorno del servicio.

Antes de compartir el sitio, prueba catálogo, acceso administrativo, reserva, cancelación y reportes. Guarda la URL y contraseña de Supabase en un administrador de secretos seguro y configura copias de seguridad.

## 10. Solución de problemas

### `No pudimos cargar los servicios`

1. Comprueba que el backend indique `Servidor corriendo en http://localhost:4000`.
2. Abre `http://localhost:4000/api/servicios`; debe devolver JSON.
3. Usa exactamente la dirección del frontend impresa por Vite.
4. Recarga con `Ctrl+F5`. Si los puertos cambiaron, reinicia ambos servidores.

### `Cannot find module`

Instala dependencias dentro del proyecto afectado (`backend` o `frontend`) con `npm install` y vuelve a iniciar el servidor.

### Error al iniciar sesión

Comprueba que `JWT_SECRET` esté definido, que el seed haya creado el administrador y que las credenciales sean correctas. El token expira a las ocho horas; cierra sesión y vuelve a entrar si expiró.

### No hay citas disponibles

Comprueba que el profesional esté activo, que tenga bloques horarios para ese día y que esos bloques no estén ocupados por citas existentes.
