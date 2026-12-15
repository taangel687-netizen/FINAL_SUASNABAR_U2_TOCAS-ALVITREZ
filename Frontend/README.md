# Encargo para la IA de Alvitrez Quispe Antony Alexandro

Trabaja conmigo en el **frontend** de la evaluación final de Desarrollo de Aplicaciones Web, IX semestre, UNCP. Soy **Alvitrez Quispe Antony Alexandro**. Mi compañero **Tocas Anglas Angel** lleva el backend con Java 21, Spring Boot, Spring Data JPA, Spring Security y MySQL.

## Repositorio y rama

- Repositorio compartido: https://github.com/taangel687-netizen/FINAL_SUASNABAR_U2_TOCAS-ALVITREZ
- Mi rama: `alvitrez/frontend`. La rama de Angel: `tocas/backend`. Integramos en `main` cuando probemos ambos proyectos.
- Abre tu clon local, revisa `git status` y las ramas. Tras recibir acceso y cuando Angel publique las ramas, clona el repo o actualízalo con `git fetch origin`, y cambia a `alvitrez/frontend` con `git switch alvitrez/frontend`. Si trabajas antes de que publiquen las ramas, usa el contrato de esta guía y conserva tu trabajo en esa rama local.
- Crea el proyecto React en `Frontend/` con Vite. Ya hay un README de arranque en esa carpeta. Para inicializar, crea los archivos de React y Vite junto al README. Incluye el archivo `package-lock.json`. Mantén tus cambios dentro de `Frontend/`. Coordina conmigo antes de cambiar el contrato de la API.

## Qué debes construir

1. Pantalla de inicio de sesión en español. Incluye un modo para crear una cuenta usando `POST /register`, así la demostración puede empezar sin cuentas precargadas.
2. Tras iniciar sesión, muestra la tabla de estudiantes y un formulario para registrar o editar. Cada fila debe permitir editar y eliminar. Pide confirmación antes de eliminar, muestra los errores y actualiza la tabla al guardar o borrar.
3. Usa Fetch o Axios. Guarda el JWT en `localStorage`, envía `Authorization: Bearer <token>` en las solicitudes de estudiantes, restaura la sesión al recargar y elimina el token al cerrar sesión o si la API responde 401 en una ruta protegida.
4. Usa HTML semántico, etiquetas de formulario y diseño responsive usable en móvil. Muestra estados de carga, lista vacía, errores de campos y operaciones completadas. Deshabilita el envío mientras se procesa.
5. Configura `VITE_API_URL` con valor de desarrollo `http://localhost:8080`. Vite debe servir en `http://localhost:5173` para el CORS por defecto del backend. Si la API aún no está disponible, puedes usar respuestas simuladas para avanzar y luego validar el flujo real.

## Contrato de la API

| Método y ruta | Solicitud | Respuesta exitosa |
|---|---|---|
| POST /register | `{"usuario":"demo.uncp","clave":"Ejemplo123"}` | 201 con `{"usuario":"demo.uncp"}` |
| POST /login | Mismos campos `usuario` y `clave` | 200 con `{"token":"..."}` |
| GET /students | Token, sin cuerpo | 200 con un arreglo de estudiantes |
| POST /students | Token y datos de estudiante, sin ID | 201 con el estudiante y su ID |
| PUT /students/{id} | Token y todos los datos editables | 200 con el estudiante actualizado |
| DELETE /students/{id} | Token, sin cuerpo | 204, sin JSON |

Ejemplo del cuerpo para crear o editar. El DNI va como texto para mantener ceros iniciales.

```json
{
  "codigo": "20261001",
  "dni": "01234567",
  "nombres": "María",
  "apellidos": "Torres Vega",
  "correo": "maria@example.com",
  "carreraProfesional": "Ingeniería de Sistemas"
}
```

Todos los campos son obligatorios. DNI de 8 dígitos. Código hasta 30 caracteres, nombres y apellidos hasta 100 cada uno, correo válido hasta 254 y carrera hasta 150. El código y DNI son únicos. Para crear cuenta, usuario de 3 a 120 caracteres con letras ASCII, números o `._@+-`, y contraseña desde 8 caracteres hasta 72 bytes UTF-8.

Los errores de validación pueden traer `{"mensaje":"Revisa los campos indicados.","campos":{"dni":"Debe tener 8 dígitos"}}`. Los duplicados devuelven 409 y un ID inexistente devuelve 404. Trata respuestas sin JSON y errores de red. Si el login devuelve 401, muestra credenciales incorrectas y mantén visible el formulario.

## Cómo integrar las ramas

1. Angel publica `main`, `tocas/backend` y `alvitrez/frontend` desde su clon y te da acceso de escritura al repositorio. Una vez publicada, desarrolla en `alvitrez/frontend` y haz `git push -u origin alvitrez/frontend` para compartir tus commits.
2. Angel publica sus avances en `tocas/backend`. Si necesitan probarlos antes de que lleguen a `main`, con el árbol de trabajo limpio ejecuta `git fetch origin` y `git merge origin/tocas/backend` desde `alvitrez/frontend`.
3. Para la entrega, integren primero `tocas/backend` a `main` mediante un pull request. Luego trae `main` a tu rama con `git fetch origin` y `git merge origin/main`. Ejecuta el backend y el frontend desde ese mismo checkout y repite el flujo completo.
4. Abre el pull request de `alvitrez/frontend` hacia `main`. Usen un merge que conserve los commits individuales para que el historial de la entrega muestre el trabajo de ambos. Cuando se fusione, actualicen sus copias con `git switch main` y `git pull --ff-only origin main`.
5. Angel mantiene `Backend/` y `compose.yaml`. Alvitrez mantiene `Frontend/`. Si acuerdan cambiar un campo, ruta, puerto u origen CORS, anótenlo en el PR y actualicen ambos lados antes de fusionar.

## Prueba y commits

- Ejecuta `npm ci`, `npm run dev` y `npm run build` una vez creado el proyecto.
- Con el backend activo, verifica registro de cuenta, login incorrecto y correcto, creación de un estudiante, edición, eliminación, recarga y cierre de sesión. Prueba también DNI inválido, código o DNI duplicado, token inválido y la vista móvil.
- Divide el frontend en commits reales, por ejemplo base React, acceso, cliente API y sesión, gestión de estudiantes, y estilos responsive. La evaluación exige al menos 10 commits y programación por pares. Angel y yo revisamos los cambios y probamos el recorrido juntos antes de integrar.
- Al terminar, indícame los archivos modificados, comandos de ejecución, pruebas realizadas y lo que quede pendiente. Publica tu rama solo cuando yo lo autorice.
