# BeautyCare — Referencia de la API

## 1. Información general

- Prefijo: `/api`
- Formato: JSON
- Backend local: `http://localhost:4000`
- En desarrollo, Vite reenvía las peticiones del frontend al backend.
- Las rutas administrativas requieren `Authorization: Bearer <token>`.
- El token se obtiene en `POST /api/auth/login` y vence a las 8 horas.

Los ejemplos de fecha usan `YYYY-MM-DD`; las horas usan formato de 24 horas `HH:mm`. Los recursos administrativos están protegidos por JWT salvo que se marque como público.

## 2. Autenticación

### Iniciar sesión

`POST /api/auth/login` — público.

```json
{
  "email": "admin@beautycare.com",
  "password": "admin123"
}
```

Respuesta correcta:

```json
{
  "token": "<jwt>",
  "admin": {
    "id": 1,
    "nombre": "Administrador",
    "email": "admin@beautycare.com"
  }
}
```

## 3. Servicios

| Método | Ruta | Acceso | Función |
|---|---|---|---|
| `GET` | `/api/servicios` | Público | Lista servicios activos. |
| `GET` | `/api/servicios/todos` | Admin | Lista servicios activos e inactivos. |
| `POST` | `/api/servicios` | Admin | Crea servicio. |
| `PUT` | `/api/servicios/:id` | Admin | Actualiza datos o estado activo. |
| `DELETE` | `/api/servicios/:id` | Admin | Elimina servicio. |

Campos de creación: `nombre`, `descripcion`, `precio`, `duracionMinutos`, `imagenUrl`. En actualización puede enviarse también `activo`.

```json
{
  "nombre": "Manicura clásica",
  "descripcion": "Limado y esmaltado tradicional",
  "precio": 25000,
  "duracionMinutos": 45,
  "imagenUrl": "https://ejemplo.com/manicura.jpg"
}
```

## 4. Profesionales y horarios

| Método | Ruta | Acceso | Función |
|---|---|---|---|
| `GET` | `/api/profesionales` | Público | Lista profesionales activos. |
| `GET` | `/api/profesionales/todos` | Admin | Lista todos los profesionales. |
| `GET` | `/api/profesionales/:id/horarios` | Público | Lista sus bloques semanales. |
| `POST` | `/api/profesionales` | Admin | Crea profesional. |
| `PUT` | `/api/profesionales/:id` | Admin | Actualiza nombre, especialidad o estado. |
| `DELETE` | `/api/profesionales/:id` | Admin | Elimina profesional y sus horarios. |
| `POST` | `/api/horarios` | Admin | Crea bloque semanal. |
| `PUT` | `/api/horarios/:id` | Admin | Actualiza bloque semanal. |
| `DELETE` | `/api/horarios/:id` | Admin | Elimina bloque semanal. |

Creación de profesional:

```json
{
  "nombre": "Laura Gómez",
  "especialidad": "Manicura y uñas"
}
```

Creación de horario:

```json
{
  "profesionalId": 1,
  "diaSemana": 1,
  "horaInicio": "08:00",
  "horaFin": "17:00"
}
```

`diaSemana` es un entero entre `0` (domingo) y `6` (sábado).

## 5. Citas

| Método | Ruta | Acceso | Función |
|---|---|---|---|
| `GET` | `/api/citas/disponibilidad` | Público | Calcula horas libres para fecha, profesional y servicio. |
| `POST` | `/api/citas` | Público | Crea una reserva. |
| `PUT` | `/api/citas/:id/cancelar` | Público, valida teléfono | Cancela una reserva. |
| `GET` | `/api/citas` | Admin | Lista citas; filtros opcionales `fecha`, `profesionalId`, `estado`. |
| `PUT` | `/api/citas/:id/estado` | Admin | Cambia estado de cita. |

Consulta de disponibilidad:

```text
GET /api/citas/disponibilidad?profesionalId=1&servicioId=2&fecha=2026-12-10
```

La respuesta es una lista de horas, por ejemplo:

```json
["08:00", "09:00", "10:00"]
```

Crear cita:

```json
{
  "nombre": "Andrea Pérez",
  "telefono": "3001112233",
  "email": "andrea@example.com",
  "profesionalId": 1,
  "servicioId": 2,
  "fecha": "2026-12-10",
  "hora": "09:00"
}
```

Nombre, teléfono, profesional, servicio, fecha y hora son obligatorios; correo es opcional. El backend vuelve a comprobar conflictos antes de guardar. La cita nueva empieza en estado `pendiente`.

Cancelar cita:

`PUT /api/citas/12/cancelar`

```json
{
  "telefono": "3001112233"
}
```

Actualizar estado:

`PUT /api/citas/12/estado`

```json
{
  "estado": "confirmada"
}
```

Estados válidos: `pendiente`, `confirmada`, `cancelada`, `completada`.

## 6. Reportes

Todas estas rutas requieren autenticación administrativa.

| Método | Ruta | Función |
|---|---|---|
| `GET` | `/api/reportes/ingresos?anio=2026` | Total e ingresos mensuales de citas completadas. |
| `GET` | `/api/reportes/ingresos-mes?anio=2026&mes=9` | Desglose mensual por servicio y profesional. |
| `GET` | `/api/reportes/predicciones?anio=2026` | Estimaciones lineales de citas e ingresos del siguiente mes. |

La respuesta de predicciones incluye `modelo`, cantidad de `observaciones`, `prediccionCitas`, `prediccionIngresos` y notas de tratamiento de datos. El sistema limita la selección de año en la interfaz al actual y los dos anteriores. Las predicciones son estimaciones, no garantías.

## 7. Códigos de respuesta frecuentes

| Código | Significado |
|---|---|
| `200` | Operación correcta. |
| `201` | Recurso creado. |
| `400` | Faltan campos requeridos o hay un parámetro inválido. |
| `401` | Falta token, token inválido/expirado o credenciales incorrectas. |
| `403` | El teléfono de cancelación no corresponde a la cita. |
| `404` | Ruta o recurso no encontrado. |
| `409` | El horario solicitado dejó de estar disponible. |
| `429` | Se excedió un límite de solicitudes. |
| `500` | Error interno del servidor. |

Límites actuales por IP: 10 intentos de inicio de sesión por 15 minutos, 20 reservas por 10 minutos y 300 solicitudes generales a la API por 15 minutos.
