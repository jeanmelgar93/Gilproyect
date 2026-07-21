# 📅 Plan de Desarrollo — ShopSmart (Full Stack MEAN)

Plan de trabajo por fases para construir el sistema completo cumpliendo el 100% de la rúbrica. Duración sugerida: **~4 semanas**, adaptable al calendario del grupo. Cada fase termina con un **resultado verificable** y sus **ramas/commits Git** correspondientes (eso genera la evidencia colaborativa que pide el profesor).

---

## 🗺️ Resumen de fases

| Fase | Nombre                                  | Duración sugerida | Resultado verificable                          |
| ---- | --------------------------------------- | ----------------- | ---------------------------------------------- |
| 0    | Preparación y configuración             | 1 día             | Repo + ramas + Atlas listos                    |
| 1    | Backend: servidor y modelos             | 2–3 días          | API conectada a Atlas con 7 modelos            |
| 2    | Autenticación JWT + admin por defecto   | 2 días            | Register/Login funcionando en Postman          |
| 3    | API CRUD de las 7 colecciones           | 3–4 días          | CRUD completo probado con permisos por rol     |
| 4    | Lógica de negocio del E-Commerce        | 2–3 días          | Flujo carrito → pedido → pago → stock          |
| 5    | Frontend Angular: base y seguridad      | 2 días            | Login + guards + interceptor + dashboard       |
| 6    | Módulos CRUD en Angular                 | 4–5 días          | 7 módulos con tabla, formularios y filtros     |
| 7    | Experiencia de compra                   | 2–3 días          | Catálogo, carrito y checkout desde la web      |
| 8    | Pruebas integrales y refinamiento       | 2 días            | Flujo de 10 pasos ejecutado con los 3 roles    |
| 9    | Despliegue en la nube                   | 1–2 días          | URL pública funcionando end-to-end             |
| 10   | Entregables y video                     | 1–2 días          | Video 10–15 min + README final + checklist     |

---

## 🔧 Fase 0 — Preparación y configuración (1 día)

**Objetivo:** dejar todo listo para que el equipo trabaje en paralelo sin bloqueos.

1. Crear el repositorio `shopsmart` en GitHub e invitar a todos los integrantes.
2. Crear ramas `main` y `develop`. Proteger `main` (merge solo por Pull Request).
3. Definir la **división de trabajo** del equipo (ver sección "Distribución sugerida" al final).
4. Crear el cluster gratuito **M0 en MongoDB Atlas**, un usuario de base de datos y habilitar el acceso de red.
5. Crear la estructura base del monorepo: carpetas `/backend` y `/frontend` + `.gitignore` (excluir `node_modules` y `.env`).
6. Acordar **en consenso de grupo** la plataforma de despliegue (recomendado: **Render** para backend + **Vercel o Netlify** para frontend).

> 🌿 Rama: trabajar directo en `develop` o `chore/setup` · Commit: `chore: project setup`

---

## 🖥️ Fase 1 — Backend: servidor y modelos (2–3 días)

**Objetivo:** servidor Express corriendo y las 7 colecciones modeladas con sus relaciones.

1. Inicializar el backend:
   ```bash
   cd backend
   npm init -y
   npm install express mongoose dotenv cors bcrypt jsonwebtoken
   npm install -D nodemon
   ```
2. Crear `server.js` con Express + `cors` + `express.json()`.
3. Crear `src/config/db.js` con la conexión a **MongoDB Atlas** usando `MONGODB_URI` desde `.env` (dotenv).
4. Crear `.env` y `.env.example` (`PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`).
5. Crear los **7 modelos Mongoose** con referencias:

   | Modelo      | Esquema sugerido                                                                          |
   | ----------- | ----------------------------------------------------------------------------------------- |
   | `Usuario`   | nombre, email (único), password, rol (`enum: guest/user/admin`, default `user`)            |
   | `Categoria` | nombre (único)                                                                             |
   | `Producto`  | nombre, precio, stock, descripcion, categoria (`ref: Categoria`)                           |
   | `Carrito`   | usuario (`ref: Usuario`), productos: [{ producto (`ref: Producto`), cantidad }]            |
   | `Pedido`    | usuario (`ref: Usuario`), productos: [{ producto, cantidad, precio }], total, estado (`Pendiente/Pagado/Enviado/Entregado/Cancelado`) |
   | `Pago`      | pedido (`ref: Pedido`), metodo (`tarjeta/transferencia/efectivo`), estado (`Pendiente/Completado/Rechazado`) |
   | `Resena`    | producto (`ref: Producto`), usuario (`ref: Usuario`), comentario, fecha                    |

6. Probar que el servidor levanta y se conecta a Atlas.

> 🌿 Ramas: `feature/backend-setup`, `feature/models` → PR a `develop`
> 💬 Commits: `feat: express server setup`, `feat: mongoose models and atlas connection`

---

## 🔐 Fase 2 — Autenticación JWT + admin por defecto (2 días)

**Objetivo:** cumplir el criterio "Autenticación funcional" completo.

1. `POST /api/auth/register`: validar campos (nombre, email, password, rol) → cifrar password con **bcrypt** → guardar.
2. `POST /api/auth/login`: buscar por email → comparar con `bcrypt.compare` → firmar **JWT** con `jwt.sign` incluyendo `id` y `rol`, con **expiración** (`JWT_EXPIRES_IN`).
3. Middleware `verificarToken`: leer `Authorization: Bearer TOKEN`, validar y adjuntar el usuario a `req`.
4. Middleware `autorizarRol(...roles)`: rechazar con `403` si el rol no está permitido.
5. **Seed del ADMIN por defecto** al arrancar el servidor (solo si no existe):
   ```
   email: admin@shopsmart.com | password: Admin123* | rol: admin
   ```
6. Manejo de errores con códigos correctos: `400` validación, `401` sin token/credenciales, `403` sin permisos.
7. Probar todo en **Postman / Apidog** y **guardar la colección** en el repo (sirve de evidencia).

> 🌿 Rama: `feature/auth` → PR a `develop`
> 💬 Commits: `feat: login system`, `feat: jwt auth middleware`, `feat: default admin seed`

---

## 📚 Fase 3 — API CRUD de las 7 colecciones (3–4 días)

**Objetivo:** CRUD REST completo con validación y permisos (criterios "CRUD completo" y "Roles operativos" en backend).

Para **cada colección** (usuarios, productos, categorías, carrito, pedidos, pagos, reseñas):

1. Crear `routes/` + `controllers/` con `GET`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id`.
2. Aplicar los middlewares según la **matriz de permisos**:
   - Catálogo (`GET productos/categorías/reseñas`): público (guest).
   - Carrito, pedidos propios, pagos, reseñas propias: `user`.
   - Gestión de usuarios, productos, categorías y administración total: `admin`.
3. **Validar datos** antes de guardar (campos requeridos, email válido, `precio > 0`, `stock >= 0`, rol permitido).
4. Respuestas consistentes: `{ ok, mensaje, data }` + manejo de errores centralizado.
5. **Buscar / filtrar** con query params: `GET /api/products?nombre=laptop&categoria=<id>`.
6. Usar `populate()` para devolver información relacionada (producto con su categoría, pedido con su usuario, etc.).

> 🌿 Ramas (repartir entre integrantes): `feature/crud-usuarios`, `feature/crud-productos`, `feature/crud-categorias`, `feature/crud-carrito`, `feature/crud-pedidos`, `feature/crud-pagos`, `feature/crud-resenas`
> 💬 Commits: `feat: products crud`, `fix: jwt validation`, `docs: api routes`

---

## 🛒 Fase 4 — Lógica de negocio del E-Commerce (2–3 días)

**Objetivo:** convertir los CRUD en un **"CRUD completo operativo"** (lo que realmente evalúa el profesor).

1. **Checkout:** al confirmar el carrito → crear **Pedido** automáticamente con sus productos y el **total calculado en el backend** (nunca confiar en el total del frontend).
2. **Validar stock disponible** antes de confirmar; si no alcanza, rechazar con mensaje claro.
3. **Registrar el Pago** asociado al pedido → al completarse, el pedido cambia a estado **Pagado**.
4. **Descontar stock automáticamente** de cada producto tras la compra exitosa.
5. **Vaciar el carrito** del usuario tras confirmar la compra.
6. **Reseñas restringidas:** permitir crear reseña **solo si el usuario tiene un pedido que incluya ese producto**.
7. Garantizar **integridad**: si algo falla a mitad del proceso, no dejar pedidos/pagos huérfanos.
8. Probar en Postman el flujo completo: login user → agregar al carrito → checkout → pago → verificar stock → crear reseña.

> 🌿 Rama: `feature/checkout-flow` → PR a `develop`
> 💬 Commits: `feat: checkout and order generation`, `feat: automatic stock update`, `feat: purchase-only reviews`

---

## 🅰️ Fase 5 — Frontend Angular: base y seguridad (2 días)

**Objetivo:** SPA con login, sesión y rutas protegidas (criterio "SPA navegable" + "Seguridad").

1. Crear el proyecto: `ng new frontend` (con routing).
2. Estructura: `core/` (guards, interceptors, services), `pages/`, `shared/`.
3. **AuthService:** login contra `/api/auth/login`, guardar token y rol (sesión frontend), `logout()`, helpers `isLoggedIn()` / `getRol()`.
4. **Interceptor HTTP:** adjuntar automáticamente `Authorization: Bearer TOKEN` a toda petición; si responde `401`, cerrar sesión y redirigir a `/login`.
5. **Guards:**
   - `AuthGuard`: bloquea rutas sin login.
   - `RoleGuard`: bloquea rutas según rol (p. ej. módulos de administración solo `admin`).
6. Rutas base: `/login` (pública), `/dashboard` (protegida), catálogo público para `guest`.
7. Layout del **dashboard con menú lateral**: Usuarios, Productos, Categorías, Carrito, Pedidos, Pagos, Reseñas (mostrar opciones según rol).

> 🌿 Ramas: `feature/angular-setup`, `feature/frontend-auth`
> 💬 Commits: `feat: angular project setup`, `feat: jwt interceptor and guards`

---

## 🧩 Fase 6 — Módulos CRUD en Angular (4–5 días)

**Objetivo:** los 7 módulos del menú lateral, cada uno con CRUD completo.

**Estrategia:** construir primero **Categorías** (el más simple) como plantilla y replicar el patrón en los demás.

Cada módulo debe tener:

1. **Servicio REST** con `HttpClient` (get, getById, post, put, delete).
2. **Tabla de datos** con la lista de registros.
3. **Buscar / filtrar** (input de búsqueda conectado al backend o filtrado local).
4. **Crear registro** con formulario (**Reactive Forms**) y validaciones en el frontend.
5. **Editar registro** (mismo formulario precargado).
6. **Eliminar** con diálogo de confirmación.
7. **Mensajes de confirmación y de error** visibles (toasts o alerts).
8. Mostrar **datos relacionados** legibles (nombre de la categoría en el producto, nombre del usuario en el pedido, etc.), usando selects poblados desde la API.

Orden sugerido: Categorías → Productos → Usuarios → Carrito → Pedidos → Pagos → Reseñas.

> 🌿 Ramas (repartir): `feature/module-categorias`, `feature/module-productos`, etc.
> 💬 Commits: `feat: products module with crud`, `feat: orders table with filters`

---

## 🛍️ Fase 7 — Experiencia de compra (2–3 días)

**Objetivo:** que el flujo funcional de 10 pasos se pueda ejecutar completo desde la web.

1. **Catálogo público:** `guest` puede ver productos y categorías **sin autenticarse**, pero al intentar comprar se le redirige a `/login`.
2. Vista de producto + botón **"Agregar al carrito"** (solo `user`).
3. **Vista de carrito:** modificar cantidades, quitar productos, ver total.
4. **Checkout:** confirmar compra → se genera el pedido → se registra el pago (método simulado) → estado **Pagado**.
5. **"Mis pedidos":** historial del usuario con estado de cada compra.
6. **Registrar reseña** desde los pedidos (solo productos adquiridos).
7. Verificar restricciones visuales por rol: menús y botones distintos para `guest`, `user` y `admin`.

> 🌿 Ramas: `feature/catalog`, `feature/cart-checkout`, `feature/my-orders`

---

## 🧪 Fase 8 — Pruebas integrales y refinamiento (2 días)

1. Ejecutar el **flujo funcional completo (los 10 pasos de la guía)** con los 3 roles usando cuentas reales de prueba.
2. Reproducir el **caso "María González"** de principio a fin: catálogo → categoría Computadoras Portátiles → laptop + mouse al carrito → compra → pedido → pago **Pagado** → stock disminuye → historial → reseña.
3. Revisar la **rúbrica criterio por criterio** (checklist al final de este plan) y corregir todo lo que no esté en nivel Excelente.
4. Pulir UI/UX: mensajes, estados vacíos, loading, responsive básico.
5. Probar casos de error: login inválido, token expirado, acceso sin permisos, stock insuficiente.

> 💬 Commits: `fix: ...`, `refactor: ...`, `style: ...`

---

## ☁️ Fase 9 — Despliegue en la nube (1–2 días)

1. **MongoDB Atlas:** confirmar usuario/contraseña de producción y acceso de red para el proveedor del backend (`0.0.0.0/0` o IPs del servicio).
2. **Backend → Render / Railway:**
   - Conectar el repo, configurar build (`npm install`) y start (`node server.js`).
   - Cargar las variables de entorno (`MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT`). **Nunca subir el `.env` al repo.**
3. **Frontend → Vercel / Netlify:**
   - Configurar `environment.prod.ts` apuntando a la URL pública del backend.
   - Build de producción (`ng build`).
   - En Netlify/Vercel, agregar la regla de redirección SPA (todas las rutas → `index.html`).
4. Configurar **CORS** en el backend permitiendo el dominio del frontend desplegado.
5. Probar TODO en la URL pública: login del admin, CRUD, compra completa como user, catálogo como guest.

> 💬 Commits: `chore: deploy config`, `docs: deployment guide`
> ✅ Resultado: backend desplegado + frontend desplegado + conexión real a MongoDB Atlas.

---

## 🎬 Fase 10 — Entregables y video (1–2 días)

1. Actualizar el **README** con las URLs públicas reales y los nombres del equipo.
2. Verificar la **evidencia colaborativa**: commits de todos los integrantes, ramas `feature/*`, Pull Requests revisados y mergeados.
3. Grabar el **video de demostración (10–15 min mínimo)** con este guion:

   | Min | Contenido |
   | --- | --------- |
   | 0–2 | Presentación del equipo, arquitectura MEAN y repositorio (ramas y PRs) |
   | 2–5 | Login como **admin** → CRUD de usuarios, categorías y productos (crear, editar, buscar, eliminar) |
   | 5–6 | Rol **guest**: navegación del catálogo sin login, intento de compra bloqueado |
   | 6–11 | Rol **user**: registro/login → catálogo → carrito → confirmar compra → pedido generado → pago → estado **Pagado** → stock actualizado → reseña del producto comprado |
   | 11–13 | Seguridad: petición sin token rechazada (Postman), interceptor enviando `Bearer TOKEN`, guard bloqueando ruta |
   | 13–15 | Sistema desplegado: URL pública, MongoDB Atlas con datos reales, cierre |

4. Checklist final de entregables: ✅ sistema funcional · ✅ URL pública · ✅ repositorio · ✅ evidencia colaborativa · ✅ video.

---

## 🌿 Flujo de trabajo Git del equipo (durante TODO el proyecto)

```
main ────────────────●────────────────────●──── (releases estables)
                    ↑                     ↑
develop ──●───●───●─┴──●───●───●───●───●──┴──── (integración)
          ↑   ↑        ↑       ↑
   feature/auth   feature/crud-productos ...
```

**Reglas del equipo:**

1. `git checkout develop && git pull` antes de empezar cualquier tarea.
2. Crear rama: `git checkout -b feature/<nombre-corto>`.
3. Commits pequeños y significativos: `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`.
4. Subir la rama y abrir **Pull Request hacia `develop`**.
5. Otro integrante **revisa y aprueba** antes del merge (queda como evidencia colaborativa).
6. Al cerrar cada fase estable: PR de `develop` → `main`.

---

## 👥 Distribución sugerida del equipo

| Integrante | Responsabilidad principal | Fases |
| ---------- | ------------------------- | ----- |
| A | Backend: auth, JWT, middlewares, seed admin | 1, 2, 9 |
| B | Backend: CRUD + lógica de negocio (checkout, stock, reseñas) | 3, 4 |
| C | Frontend: base Angular, guards, interceptor, módulos CRUD | 5, 6 |
| D | Frontend: catálogo/compra + despliegue + video + documentación | 7, 9, 10 |

> Todos participan en las Fases 0 y 8, y todos abren PRs y revisan los de otros. Si el grupo es de 2 o 3 personas, combinar A+B (backend) y C+D (frontend/deploy).

---

## ✅ Checklist final contra la rúbrica (nivel Excelente = 20)

| Criterio | ¿Cómo demostrarlo? | ✔ |
| -------- | ------------------ | -- |
| **Autenticación funcional** | Registro y login operativos; validaciones completas; token JWT con expiración; errores manejados (credenciales inválidas, token vencido). | ⬜ |
| **Roles operativos** | Probar con 3 cuentas (guest sin login, user, admin): cada una ve y puede hacer solo lo permitido, tanto en el frontend (guards/menús) como en el backend (middlewares → `403`). | ⬜ |
| **CRUD completo** | Create, Read, Update y Delete funcionando en las **7 colecciones**, con validación, mensajes, búsqueda/filtro y datos relacionados (`populate`). | ⬜ |
| **SPA navegable** | Navegación sin recargas de página, rutas protegidas, menú lateral funcional, experiencia coherente. | ⬜ |
| **Seguridad básica** | Passwords con hash bcrypt en la BD (mostrar el hash en Atlas), JWT correcto, rutas protegidas, `.env` fuera del repo y configurado en el hosting. | ⬜ |
| **Despliegue exitoso** | URL pública accesible, frontend + backend desplegados, conexión real a MongoDB Atlas, flujo de compra funcionando en producción sin errores. | ⬜ |
