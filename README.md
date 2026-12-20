# Plataforma Web de Currículum Vitae Digital Centralizado

Proyecto final de **Programación Web**. Portafolio profesional con
Back-End Laravel (MVC + API REST + JWT), Front-End en HTML/CSS/JavaScript puro y ejecución con Docker.

> **Antes de presentar:** revisa los datos en `src/database/seeders/DatabaseSeeder.php` y completa la sección "Autor" y "Uso de IA" de este README.

## 1. Descripción general
Sitio con una portada y un currículum (formación académica, cursos, habilidades, experiencia y proyectos).
El autor inicia sesión y administra (CRUD) **solo su propio** currículum. La plataforma soporta varios perfiles
(cada usuario solo puede modificar el suyo), pero esta entrega incluye una única cuenta. La información se obtiene dinámicamente desde la API REST.

## 2. Tecnologías utilizadas
- **Back-End:** PHP 8.3, Laravel 11 (patrón MVC), API REST en JSON
- **Autenticación:** JWT con `php-open-source-saver/jwt-auth` (expira a los 60 min, logout con lista negra)
- **Front-End:** HTML5, CSS3 y JavaScript puro (Fetch API, `localStorage` solo para el token)
- **Base de datos:** SQLite
- **Infraestructura:** Docker + Docker Compose (Apache + PHP)

## 3. Estructura del proyecto
```
.
├── Dockerfile                 # Construye PHP+Apache, instala Laravel y copia src/
├── docker-compose.yml         # Servicio app + volúmenes (BD y fotos)
├── docker/entrypoint.sh       # Genera claves, migra y siembra al iniciar
├── .env.example               # Variables de entorno de ejemplo
└── src/                       # Código propio que se monta sobre Laravel 11
    ├── app/Models/            # User, Perfil, Formacion, Curso, Habilidad, Experiencia, Proyecto
    ├── app/Http/Controllers/Api/   # Auth, Perfil y CRUD de cada recurso
    ├── app/Http/Middleware/JwtAuthenticate.php
    ├── bootstrap/app.php      # Registro de rutas API y alias del middleware "jwt"
    ├── config/auth.php        # Guard "api" con driver JWT
    ├── database/migrations/   # Estructura de la base de datos
    ├── database/seeders/      # La cuenta inicial y sus datos
    ├── routes/api.php         # Endpoints de la API REST
    └── public/                # Front-End: index, perfil, login, admin (+ css/ y js/)
```
El `Dockerfile` crea el esqueleto de Laravel 11 con Composer y luego copia encima el contenido de `src/`.

## 4. Base de datos seleccionada: SQLite
Es relacional, no requiere un servicio aparte y es suficiente para 3 usuarios. El archivo vive en el
volumen Docker `dbdata` (`/data/database.sqlite`), por lo que los datos **persisten al reiniciar** los contenedores.

Modelo: `users 1—1 perfiles` y `perfiles 1—N formaciones | cursos | habilidades | experiencias | proyectos`
(claves foráneas con `ON DELETE CASCADE`).

## 5. Construir y ejecutar con Docker
Solo se necesita Docker y Docker Compose.
```bash
docker compose up --build
```
Abrir **http://localhost:8080**. En el primer arranque se crean las claves (`APP_KEY`, `JWT_SECRET`), se ejecutan
las migraciones y los seeders.

Comandos útiles:
```bash
docker compose down            # detener (los datos se conservan)
docker compose up -d           # iniciar de nuevo sin reconstruir
docker compose down -v         # detener y BORRAR la base de datos y fotos
docker compose logs -f app     # ver registros
```

## 6. Credenciales de usuarios de prueba
| Usuario | Correo | Contraseña |
|---|---|---|
| Benjamin Valladares | benjavalbri@gmail.com | Password123! |

Son credenciales de prueba para desarrollo. No hay registro público. Las contraseñas se guardan con hash (bcrypt).

## 7. Endpoints principales de la API REST
Base: `http://localhost:8080/api`

| Método | Endpoint | Auth | Descripción |
|---|---|---|---|
| POST | `/login` | No | Autentica y entrega el JWT |
| POST | `/logout` | JWT | Cierra sesión e invalida el token |
| GET | `/me` | JWT | Usuario autenticado y su perfil |
| GET | `/perfiles` | No | Lista de perfiles públicos |
| GET | `/perfiles/{id}` | No | Perfil completo con su currículum |
| PUT | `/perfiles/{id}` | JWT (dueño) | Actualiza el perfil propio |
| POST | `/perfiles/{id}/foto` | JWT (dueño) | Sube la fotografía |
| GET | `/{recurso}` y `/{recurso}/{id}` | No | Consulta (filtro opcional `?perfil_id=`) |
| POST | `/{recurso}` | JWT | Crea en el perfil propio |
| PUT | `/{recurso}/{id}` | JWT (dueño) | Actualiza |
| DELETE | `/{recurso}/{id}` | JWT (dueño) | Elimina |

`{recurso}` ∈ `formaciones`, `cursos`, `habilidades`, `experiencias`, `proyectos`.

Respuestas: `401` token ausente/inválido/expirado, `403` recurso de otro integrante, `404` no existe, `422` datos inválidos.

## 8. Cómo probar la autenticación JWT
```bash
# 1) Login: copiar el access_token de la respuesta
curl -s -X POST http://localhost:8080/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"benjavalbri@gmail.com","password":"Password123!"}'

TOKEN="pegar_aquí_el_token"

# 2) Ruta protegida con el token
curl -s http://localhost:8080/api/me -H "Authorization: Bearer $TOKEN"

# 3) Crear un curso en el perfil propio
curl -s -X POST http://localhost:8080/api/cursos \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"nombre":"Curso de prueba","institucion":"ULS","anio":2026}'

# 4) Sin token -> 401
curl -i -X POST http://localhost:8080/api/cursos -H "Content-Type: application/json" -d '{"nombre":"x"}'

# 5) (Requiere crear un segundo usuario con el seeder) Editar el perfil de otro usuario -> 403
curl -i -X PUT http://localhost:8080/api/perfiles/2 \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"nombre_completo":"Intento ajeno"}'

# 6) Logout y reutilizar el token -> 401 (token invalidado)
curl -s -X POST http://localhost:8080/api/logout -H "Authorization: Bearer $TOKEN"
curl -i http://localhost:8080/api/me -H "Authorization: Bearer $TOKEN"
```

## Autor
Benjamin Alejandro Valladares Briceño — Universidad de Playa Ancha

## Uso de Inteligencia Artificial
Se utilizó **Claude (Anthropic)** para generar la estructura inicial del código (modelos, migraciones, controladores,
rutas, middleware JWT, front-end y configuración Docker) y para redactar este README. El autor revisó, probó y
comprende el código generado y puede explicar sus decisiones técnicas. *(Ajusten esta declaración si usaron otras herramientas.)*
