# Registro de estudiantes · UNCP

Evaluación final de Desarrollo de Aplicaciones Web, IX semestre.

| Integrante | Rama | Responsabilidad |
| --- | --- | --- |
| Tocas Anglas Angel | `tocas/backend` | `Backend/`, `compose.yaml`, MySQL, autenticación JWT, JPA y REST |
| Alvitrez Quispe Antony Alexandro | `alvitrez/frontend` | `Frontend/`, React, sesión, formularios, tabla e integración con la API |

## Ejecutar Backend

Requiere JDK 21 y Docker Compose. El Maven Wrapper prepara la versión de Maven del proyecto. Desde la raíz:

```powershell
docker compose up -d --wait mysql
Set-Location Backend
.\mvnw.cmd spring-boot:run
```

API en `http://localhost:8080`, MySQL en `127.0.0.1:3307`. El volumen `datos_mysql` conserva los datos. Puedes usar un MySQL existente creando la base `registro_estudiantes` y configurando `DB_URL`, `DB_USER` y `MYSQL_PASSWORD`. Para el entorno local, el backend genera una clave JWT nueva al arrancar si no defines `JWT_SECRET`. Para conservar sesiones entre reinicios, usa una clave aleatoria de 32 bytes o más codificada en Base64.

### Crear la base y las tablas manualmente

Si ya tienes MySQL 8.4, abre el cliente `mysql -u root -p` desde la raíz del repositorio y ejecuta:

```sql
SOURCE Backend/base-de-datos.sql;
```

El [script SQL](Backend/base-de-datos.sql) crea la base `registro_estudiantes` y las tablas `estudiantes` y `usuarios`. Puedes ejecutarlo de nuevo sin borrar datos. Si usas esta instalación, configura `DB_URL` con el puerto de tu servidor y `DB_USER` y `MYSQL_PASSWORD` con una cuenta que tenga permisos sobre la base.

### Datos de ejemplo opcionales

Si deseas probar la tabla en vivo con tres estudiantes ficticios, ejecuta lo siguiente en el cliente MySQL desde la raíz, después de crear las tablas:

```sql
SOURCE Backend/seed-demo.sql;
```

El seed se carga solo cuando lo ejecutas. Si un código o DNI ya existe, conserva el registro. Para ingresar, crea tu cuenta desde React.

## Ejecutar Frontend

Requiere Node.js y npm. El proyecto React + Vite está implementado en `Frontend/` (rama `alvitrez/frontend`) con registro e inicio de sesión JWT, persistencia de sesión en `localStorage`, CRUD completo de estudiantes con confirmación de eliminación, validaciones y diseño responsive. Abre otra terminal desde la raíz:

```powershell
Set-Location Frontend
npm ci
npm run dev
```

Abre `http://localhost:5173`. El entorno de desarrollo viene preconfigurado en `Frontend/.env.development` (plantilla en `Frontend/.env.example`) con `VITE_API_URL=http://localhost:8080`. Si cambian el origen de Vite, ajusten `FRONTEND_ORIGIN` en el backend; si cambian la URL de la API, ajusten `VITE_API_URL` en el frontend.

Comandos adicionales del frontend:

```powershell
npm run build   # Genera la compilación de producción en Frontend/dist
npm test        # Ejecuta las pruebas automatizadas con Vitest
```


## Verificación de entrega

Con MySQL y el backend en ejecución, y tras instalar las dependencias de Frontend con `npm ci`, ejecuta desde la raíz:

```powershell
.\verificar-entrega.ps1
```

El script verifica JWT y CRUD contra la API real, ejecuta las pruebas de React y genera la compilación de producción. Usa la base local de desarrollo. La prueba de API crea una cuenta de prueba y elimina el estudiante que registra.

[Informe de sustentación con evidencias](Sustentacion-Evaluacion-Final-UNCP.pdf)