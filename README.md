# Registro de estudiantes · UNCP

Evaluación final de Desarrollo de Aplicaciones Web, IX semestre.

| Integrante | Rama | Responsabilidad |
| --- | --- | --- |
| Tocas Anglas Angel | `tocas/backend` | `Backend/`, `compose.yaml`, MySQL, autenticación JWT, JPA y REST |
| Alvitrez Quispe Antony Alexandro | `alvitrez/frontend` | `Frontend/`, React, sesión, formularios, tabla e integración con la API |

## Ejecutar Backend

Requiere JDK 21, Maven y Docker Compose. Desde la raíz:

```powershell
docker compose up -d --wait mysql
mvn -f Backend/pom.xml spring-boot:run
```

API en `http://localhost:8080`, MySQL en `127.0.0.1:3307`. El volumen `datos_mysql` conserva los datos. Puedes usar un MySQL existente creando la base `registro_estudiantes` y configurando `DB_URL`, `DB_USER` y `MYSQL_PASSWORD`. Para el entorno local, el backend genera una clave JWT nueva al arrancar si no defines `JWT_SECRET`. Para conservar sesiones entre reinicios, usa una clave aleatoria de 32 bytes o más codificada en Base64.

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

## Integrar la entrega

1. Integren primero el PR de `tocas/backend` a `main`.
2. En `alvitrez/frontend`, ejecuten `git fetch origin` y `git merge origin/main`.
3. Arranquen ambos proyectos. Comprueben que un visitante recibe 401 al consultar estudiantes, que una cuenta se puede registrar e iniciar sesión, y que un usuario autenticado puede listar, registrar, editar y eliminar. Recarguen la pantalla para comprobar que se conserva la sesión y que los cambios se leen de MySQL.
4. Integren el PR de `alvitrez/frontend` a `main` conservando los commits individuales. La evaluación exige un mínimo de 10 commits.

El contrato de la API, la validación y el flujo de prueba están en [la guía de Frontend](Frontend/README.md).
