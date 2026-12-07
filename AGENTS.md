# AGENTS.md

## Propósito

BeautyCare es una aplicación de reservas para servicios de manicura y cuidado facial. La solución separa un frontend React de un backend Express/Sequelize con SQLite.

## Comandos principales

- Frontend: `cd frontend && npm install && npm run dev`
- Backend: `cd backend && npm install && npm run seed && npm run dev`
- Compilar frontend: `cd frontend && npm run build`
- Ejecutar pruebas: `cd backend && npm test`

## Convenciones de cambios

- Mantener el español como idioma de interfaz y documentación.
- Usar Express con controladores y rutas existentes; no poner lógica de negocio directamente en `server.js`.
- Usar Sequelize para consultar SQLite y mantener las relaciones declaradas en `backend/src/models/index.js`.
- Mantener las rutas públicas y protegidas: las operaciones administrativas requieren el token JWT del middleware `auth`.
- Mantener componentes React pequeños y seguir el diseño visual definido en `frontend/src/styles/index.css`.
- No registrar secretos, tokens o contraseñas en archivos versionados.
- Validar cambios en el backend con `npm test` y en el frontend con `npm run build`.

## Datos y aprendizaje automático

- Toda transformación de datos debe pasar por utilidades en `backend/src/services/`.
- La limpieza debe eliminar duplicados, rechazar fechas inválidas y normalizar valores negativos.
- El reporte de predicciones usa regresión lineal sobre datos históricos de citas completadas.
- Las predicciones son estimaciones operativas y deben presentarse junto con su confianza y limitaciones.
- No afirmar que el modelo realiza diagnóstico, recomendación clínica o predicción garantizada.
