# Registro de estudiantes · UNCP

Evaluación final de Desarrollo de Aplicaciones Web, IX semestre.

| Integrante | Rama | Responsabilidad |
| --- | --- | --- |
| Tocas Anglas Angel | `tocas/backend` | `Backend/`, `compose.yaml`, MySQL, autenticación JWT, JPA y REST |
| Alvitrez Quispe Antony Alexandro | `alvitrez/frontend` | `Frontend/`, React, sesión, formularios, tabla e integración con la API |

## Ejecutar Backend

Requiere JDK 21 y Docker Compose. El Maven Wrapper descarga la versión de Maven del proyecto. Desde la raíz:

```powershell
docker compose up -d --wait mysql
Set-Location Backend
.\mvnw.cmd spring-boot:run
```

API en `http://localhost:8080`, MySQL en `127.0.0.1:3307`. El volumen `datos_mysql` conserva los datos. Puedes usar un MySQL existente creando la base `registro_estudiantes` y configurando `DB_URL`, `DB_USER` y `MYSQL_PASSWORD`. Para el entorno local, el backend genera una clave JWT nueva al arrancar si no defines `JWT_SECRET`. Para conservar sesiones entre reinicios, usa una clave aleatoria de 32 bytes o más codificada en Base64.

En macOS o Linux, desde `Backend/`, usa `./mvnw spring-boot:run`.

Con el servidor en ejecución, abre otra terminal desde la raíz y ejecuta la prueba con Node.js 22 o superior:

```powershell
node Backend/verificar-api.mjs
```

La prueba crea una cuenta temporal en la base de desarrollo, registra un estudiante y lo elimina al finalizar. Puedes usar `API_URL` para probar otro puerto.

## Ejecutar Frontend

Con el backend en ejecución, abre otra terminal desde la raíz:

```powershell
Set-Location Frontend
npm ci
npm run dev
```

Abre `http://localhost:5173`. Si cambian el origen de Vite, ajusten `FRONTEND_ORIGIN` en el backend. Si cambian la URL de la API, ajusten `VITE_API_URL` en el frontend.

Desde la carpeta Frontend, ejecuta npm test para las pruebas y npm run build para generar la versión de producción.

## Integrar la entrega

1. Integren primero el PR de `tocas/backend` a `main`.
2. En `alvitrez/frontend`, ejecuten `git fetch origin` y `git merge origin/main`.
3. Arranquen ambos proyectos. Comprueben que un visitante recibe 401 al consultar estudiantes, que una cuenta se puede registrar e iniciar sesión, y que un usuario autenticado puede listar, registrar, editar y eliminar. Recarguen la pantalla para comprobar que se conserva la sesión y que los cambios se leen de MySQL.
4. Integren el PR de `alvitrez/frontend` a `main` conservando los commits individuales. La evaluación exige un mínimo de 10 commits.

El contrato de la API, la validación y el flujo de prueba están en [la guía de Frontend](Frontend/README.md).
