# BeautyCare — Manual de usuario

## 1. Acerca de este manual

BeautyCare permite consultar servicios de manicura y cuidado facial, reservar o cancelar citas y administrar la operación del negocio. La aplicación tiene dos áreas:

- **Sitio para clientes:** catálogo, reserva y cancelación de citas.
- **Panel de administración:** gestión de citas, servicios, profesionales, horarios y reportes.

El cliente no necesita crear una cuenta. El panel sí requiere iniciar sesión como administrador.

## 2. Acceso al sitio

En un entorno de desarrollo, abre la dirección que muestra Vite en la terminal, normalmente `http://localhost:5173`. Si ese puerto está ocupado, Vite mostrará otro, por ejemplo `http://localhost:5174`.

La barra de navegación permite ir a **Servicios**, **Reservar**, **Cancelar cita** y **Administrador**.

## 3. Tareas para clientes

### 3.1 Consultar servicios

La página de inicio muestra los servicios activos con su descripción, precio, duración e imagen cuando está disponible. Pulsa **Reservar** en una tarjeta para iniciar la reserva con ese servicio preseleccionado.

### 3.2 Reservar una cita

El proceso tiene cuatro pasos:

1. **Servicio:** selecciona el tratamiento que deseas.
2. **Profesional:** selecciona quién te atenderá.
3. **Horario:** elige una fecha entre las próximas dos semanas. El sistema consulta los horarios semanales del profesional y muestra únicamente las horas que no se cruzan con otras citas.
4. **Tus datos:** revisa el resumen e ingresa nombre y teléfono. El correo es opcional. Pulsa **Confirmar reserva**.

Al finalizar, la pantalla muestra el número de la cita, la fecha, la hora y el profesional. Guarda el número de cita y el teléfono utilizado: ambos se necesitan para cancelar.

Si un horario se ocupa mientras completas el formulario, el sistema rechazará la reserva y podrás elegir otra hora.

### 3.3 Cancelar una cita

1. Abre **Cancelar cita**.
2. Escribe el número de cita que recibiste al reservar.
3. Escribe el mismo teléfono que usaste al reservar.
4. Pulsa **Cancelar cita**.

La cancelación solo se confirma si el número existe y el teléfono coincide con el registro.

## 4. Tareas para administradores

### 4.1 Iniciar y cerrar sesión

Abre **Administrador** e ingresa el correo y la contraseña asignados. Al iniciar sesión llegarás a la sección de citas. Pulsa **Cerrar sesión** en la navegación para terminar la sesión.

En la instalación de demostración creada por `npm run seed`, las credenciales iniciales son:

- Correo: `admin@beautycare.com`
- Contraseña: `admin123`

Son credenciales únicamente para desarrollo y demostración. Cámbialas antes de usar el sistema con datos reales; no publiques estas credenciales en un entorno accesible desde Internet.

El panel no incluye una pantalla para cambiar contraseñas ni administrar cuentas de administrador. Para un uso real, configura una cuenta segura mediante un procedimiento administrativo controlado antes de publicar la aplicación.

### 4.2 Consultar y actualizar citas

En **Citas** puedes filtrar por fecha, profesional y estado. Cada fila muestra el número, fecha, hora, cliente, servicio, profesional y estado. Cambia el estado desde el selector de la cita:

- `pendiente`
- `confirmada`
- `cancelada`
- `completada`

Los reportes de ingresos cuentan solo las citas marcadas como **completada**.

### 4.3 Gestionar servicios

En **Servicios** puedes:

- Crear un servicio indicando nombre, descripción, precio, duración en minutos y, opcionalmente, una URL de imagen.
- Editar sus datos.
- Activar o desactivar su publicación. Los servicios inactivos no aparecen en el catálogo público.
- Eliminarlo permanentemente. La eliminación puede afectar la información asociada; es preferible desactivar un servicio que ya no se ofrece.

Usa una URL pública de imagen que empiece por `https://`. La aplicación almacena la dirección, no sube archivos de imagen.

### 4.4 Gestionar profesionales y horarios

En **Profesionales** crea o edita el nombre y la especialidad. En cada profesional, selecciona **Ver horarios** para administrar bloques semanales:

- Agrega un día y las horas de inicio y fin.
- Edita el día o el intervalo de un bloque.
- Quita un bloque que ya no se utilice.

Los días se numeran desde domingo (`0`) hasta sábado (`6`). Los horarios usan formato de 24 horas, por ejemplo `08:00` a `17:00`. Sin un horario definido, el profesional no tendrá horas disponibles ese día. Eliminar un profesional también elimina sus horarios.

### 4.5 Revisar reportes

En **Reportes** selecciona el año para consultar:

- Ingresos anuales y cantidad de citas completadas.
- Promedio de ingreso por cita.
- Barras de ingresos por mes. Pulsa un mes para ver el desglose por servicio y profesional.
- Descarga CSV del resumen y, si un desglose mensual está abierto, de ese detalle.
- Impresión del reporte o guardado como PDF desde el diálogo de impresión del navegador.

El panel también muestra una estimación de citas e ingresos para el siguiente mes usando regresión lineal sobre los totales mensuales del año seleccionado.

## 5. Interpretación de las estimaciones

Las predicciones son una referencia operativa basada en citas completadas; no son una garantía de demanda o ingresos. Con pocos datos, meses incompletos o cambios en precios, horarios y servicios, pueden ser poco representativas. La confianza presentada es una medida interna de tendencia del ajuste, no una probabilidad de que el resultado ocurra.

Las estimaciones no realizan diagnósticos ni recomendaciones clínicas. Verifica los datos y considera el contexto del negocio antes de tomar decisiones.

## 6. Mensajes y situaciones comunes

| Situación | Qué hacer |
|---|---|
| No aparecen servicios o profesionales | Comprueba que el backend esté iniciado y que existan registros activos. |
| No hay horas disponibles | Prueba otra fecha o consulta con el administrador que el horario semanal esté configurado. |
| La hora seleccionada ya no está disponible | Vuelve al paso de horario y elige otro bloque libre. |
| No se puede cancelar | Verifica el número de cita y usa exactamente el teléfono que se registró al reservar. |
| No puedes acceder al panel | Verifica las credenciales y que el backend esté funcionando. |
| La imagen de un servicio no carga | El catálogo depende de que la URL de imagen sea pública y accesible; el servicio sigue disponible aunque no cargue la imagen. |
| La página muestra un error de conexión | Asegúrate de iniciar backend y frontend, usa la URL que Vite anuncia y recarga el navegador. |

## 7. Privacidad y uso responsable

El sistema guarda nombre, teléfono y correo opcional para administrar reservas. Limita el acceso a la base de datos y a las copias de seguridad. Usa información de prueba durante desarrollo y no compartas los datos de clientes en capturas o documentación pública.
