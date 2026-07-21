# 🛒 ShopSmart — Sistema E-Commerce Full Stack MEAN

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=flat&logo=express&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-DD0031?style=flat&logo=angular&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-black?style=flat&logo=jsonwebtokens&logoColor=white)
![Deploy](https://img.shields.io/badge/Deploy-Cloud-blue?style=flat)

Plataforma web de comercio electrónico para una **tienda educativa** que vende **productos tecnológicos y materiales académicos** a través de Internet, simulando un entorno real de **comercio electrónico profesional**.

> **Universidad Tecnológica de Panamá**
> **Curso:** Tópicos Especiales I – Computación en la Nube
> **Profesor:** Ronald Ponce Velásquez

---

## 📑 Tabla de Contenido

1. [Contexto del Proyecto](#-contexto-del-proyecto)
2. [Objetivo General](#-objetivo-general)
3. [Objetivos Específicos](#-objetivos-específicos)
4. [Arquitectura General](#%EF%B8%8F-arquitectura-general)
5. [Tecnologías y Herramientas](#%EF%B8%8F-tecnologías-y-herramientas)
6. [Estructura del Proyecto](#-estructura-del-proyecto)
7. [Sistema de Autenticación](#-sistema-de-autenticación)
8. [Roles del Sistema](#-roles-del-sistema)
9. [Seguridad Implementada](#%EF%B8%8F-seguridad-implementada)
10. [Colecciones MongoDB](#%EF%B8%8F-colecciones-mongodb)
11. [API REST — Endpoints](#-api-rest--endpoints)
12. [Frontend Angular](#%EF%B8%8F-frontend-angular)
13. [CRUD Completo Operativo](#-crud-completo-operativo)
14. [Flujo Funcional del Sistema](#-flujo-funcional-del-sistema)
15. [Instalación y Ejecución Local](#%EF%B8%8F-instalación-y-ejecución-local)
16. [Despliegue en la Nube](#%EF%B8%8F-despliegue-en-la-nube)
17. [Versionamiento (Git + GitHub)](#-versionamiento-git--github)
18. [Entregables](#-entregables)
19. [Criterios Técnicos de Evaluación](#-criterios-técnicos-de-evaluación)
20. [Equipo](#-equipo)

---

## 📋 Contexto del Proyecto

Actualmente la gestión de la tienda se realiza mediante **hojas de cálculo y registros manuales**, lo que genera:

- ❌ Pérdida de trazabilidad de los clientes
- ❌ Retrasos en las transacciones
- ❌ Errores administrativos
- ❌ Baja seguridad de la información

**ShopSmart** resuelve esta problemática simulando el funcionamiento de un **entorno empresarial real**, donde distintos usuarios interactúan con el sistema bajo diferentes **niveles de permisos y responsabilidades operativas**, permitiendo gestionar de forma segura los procesos comerciales desde un entorno local de desarrollo hasta su posterior publicación en una plataforma **Cloud** para producción.

El sistema está desarrollado bajo filosofía y arquitectura **Full Stack**, aplicando prácticas reales de desarrollo web profesional, considerando:

- 🛍️ Catálogo online
- 📋 Gestión de pedidos
- 📦 Control de inventario
- 🖥️ Administración centralizada

---

## 🎯 Objetivo General

Desarrollar una aplicación E-Commerce **Full Stack MEAN (MongoDB, Express, Angular, Node.js)** que implemente:

- ✅ Autenticación segura **JWT**
- ✅ Acceso por **roles de usuario**
- ✅ **Carrito de compras**
- ✅ **CRUD completo** + navegación **SPA con Angular**
- ✅ **Despliegue online**

---

## 🎯 Objetivos Específicos

- Construir **APIs REST seguras** implementando autenticación mediante **JWT**.
- Implementar **controles de acceso** utilizando diferentes **roles de usuario**.
- Aplicar correctamente herramientas profesionales de **control de versiones** mediante **Git y GitHub**.
- Desarrollar y **consumir servicios REST** desde aplicaciones **Angular**.
- Diseñar interfaces **SPA modernas, intuitivas y de fácil navegación**.
- Implementar la **persistencia** de la información utilizando **MongoDB y Mongoose**.
- **Modelar adecuadamente las relaciones** entre las diferentes colecciones del sistema.
- Implementar mecanismos de **validación de datos** tanto en el **Backend** como en el **Frontend**.
- **Desplegar** aplicaciones Full Stack funcionales en plataformas **Cloud** de uso profesional.

---

## 🏗️ Arquitectura General

```
Angular (Frontend SPA)
        ↓
REST API (Node + Express)
        ↓
MongoDB Database (Atlas)
```

---

## 🛠️ Tecnologías y Herramientas

| Backend        | Frontend        | Herramientas       | Despliegues\*  |
| -------------- | --------------- | ------------------ | -------------- |
| Node.js        | Angular         | Git + GitHub       | Render         |
| Express.js     | Angular Router  | Postman / Apidog   | Railway        |
| MongoDB        | HttpClient      | VS Code            | Vercel         |
| Mongoose       | Guards          |                    | Netlify        |
| JWT            | Interceptors    |                    |                |
| bcrypt         |                 |                    |                |
| dotenv         |                 |                    |                |
| cors           |                 |                    |                |

> \* La opción de despliegue se seleccionó en consenso por el grupo.

---

## 📁 Estructura del Proyecto

```
shopsmart/
├── backend/
│   ├── src/
│   │   ├── config/            # Conexión a MongoDB Atlas
│   │   ├── models/            # Esquemas Mongoose (7 colecciones)
│   │   ├── controllers/       # Lógica de negocio por módulo
│   │   ├── routes/            # Rutas REST /api/*
│   │   ├── middlewares/       # Autenticación JWT + autorización por rol
│   │   └── seed/              # Creación del ADMIN por defecto
│   ├── .env.example           # Plantilla de variables de entorno
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/app/
│   │   ├── core/
│   │   │   ├── guards/        # AuthGuard, RoleGuard
│   │   │   ├── interceptors/  # Interceptor JWT (Bearer TOKEN)
│   │   │   └── services/      # AuthService + servicios REST
│   │   ├── pages/
│   │   │   ├── login/         # /login
│   │   │   ├── dashboard/     # /dashboard + menú lateral
│   │   │   ├── usuarios/
│   │   │   ├── productos/
│   │   │   ├── categorias/
│   │   │   ├── carrito/
│   │   │   ├── pedidos/
│   │   │   ├── pagos/
│   │   │   └── resenas/
│   │   └── shared/            # Componentes reutilizables
│   └── package.json
│
└── README.md
```

---

## 🔐 Sistema de Autenticación

### a) Registro

El registro de usuarios almacena:

| Campo      | Detalle                          |
| ---------- | -------------------------------- |
| `nombre`   | Nombre del usuario               |
| `email`    | Correo único                     |
| `password` | **Cifrado** con bcrypt (hashing) |
| `rol`      | guest / user / admin             |

### b) Login

- Generación de **token JWT**
- **Expiración** del token configurada
- Manejo de **sesión en el frontend**

### 👤 ADMIN por defecto

Al iniciar el sistema se crea automáticamente (seed) el administrador:

```
email:    admin@shopsmart.com
password: Admin123*
rol:      admin
```

> ⚠️ Estas credenciales son un requerimiento académico del proyecto. En un entorno productivo real jamás se publican credenciales en el repositorio.

---

## 👥 Roles del Sistema

| Rol     | Permisos            |
| ------- | ------------------- |
| `guest` | Ver catálogo        |
| `user`  | Comprar             |
| `admin` | Administrar tienda  |

### Matriz de permisos detallada

| Rol               | Acceso esperado                                                                                                                                                                                            |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Administrador** | Administración completa del sistema: usuarios, categorías, productos, pedidos, pagos y reseñas.                                                                                                             |
| **Usuario**       | Puede consultar el catálogo, administrar su carrito, realizar compras, consultar sus pedidos y registrar reseñas sobre productos adquiridos. **No** administra usuarios ni el catálogo general.              |
| **Guest**         | Puede visualizar el catálogo de productos **sin autenticarse**, pero **no** puede agregar productos al carrito, realizar compras ni acceder a pedidos.                                                       |

---

## 🛡️ Seguridad Implementada

### Backend (Node + Express)

- ✅ **Middleware de autenticación JWT**
- ✅ **Middleware de autorización por rol**
- ✅ **Rutas protegidas**
- ✅ **Password hashing** con bcrypt
- ✅ Variables de entorno con **dotenv** (`.env`)
- ✅ **Validación de datos** antes de almacenar
- ✅ **CORS** configurado

### Frontend (Angular)

1. **Guards:** bloquean el acceso a rutas sin login.
2. **Interceptor HTTP:** envía el JWT automáticamente en cada petición:
   ```
   Authorization: Bearer TOKEN
   ```
3. **Rutas protegidas** según autenticación y rol.

---

## 🗄️ Colecciones MongoDB

| #   | Colección      | Campos base                   | Relaciones (ref)        |
| --- | -------------- | ----------------------------- | ----------------------- |
| 1   | **Usuarios**   | nombre, email, password, rol  | —                       |
| 2   | **Productos**  | nombre, precio, stock (+ descripción, categoría) | → Categorías            |
| 3   | **Categorías** | nombre                        | —                       |
| 4   | **Carrito**    | usuario, productos            | → Usuarios, Productos   |
| 5   | **Pedidos**    | usuario, total, estado        | → Usuarios, Productos   |
| 6   | **Pagos**      | método, estado                | → Pedidos               |
| 7   | **Reseñas**    | producto, comentario          | → Productos, Usuarios   |

Las colecciones se **relacionan mediante referencias (`ref`) de Mongoose**, lo que permite consultar información relacionada entre colecciones con `populate()`.

---

## 🌐 API REST — Endpoints

Ejemplos base de la especificación:

```http
POST   /api/auth/login
GET    /api/products
POST   /api/orders
PUT    /api/users/:id
DELETE /api/products/:id
```

### Mapa completo de endpoints por módulo

| Método | Endpoint              | Descripción                              | Acceso              |
| ------ | --------------------- | ---------------------------------------- | ------------------- |
| POST   | `/api/auth/register`  | Registro de usuario                      | Público             |
| POST   | `/api/auth/login`     | Login → retorna JWT                      | Público             |
| GET    | `/api/users`          | Listar usuarios                          | admin               |
| POST   | `/api/users`          | Crear usuario y asignar rol              | admin               |
| PUT    | `/api/users/:id`      | Actualizar usuario                       | admin               |
| DELETE | `/api/users/:id`      | Eliminar usuario                         | admin               |
| GET    | `/api/products`       | Listar / buscar productos (catálogo)     | guest, user, admin  |
| POST   | `/api/products`       | Crear producto                           | admin               |
| PUT    | `/api/products/:id`   | Actualizar producto / inventario         | admin               |
| DELETE | `/api/products/:id`   | Eliminar producto                        | admin               |
| GET    | `/api/categories`     | Listar categorías                        | guest, user, admin  |
| POST   | `/api/categories`     | Crear categoría                          | admin               |
| PUT    | `/api/categories/:id` | Actualizar categoría                     | admin               |
| DELETE | `/api/categories/:id` | Eliminar categoría                       | admin               |
| GET    | `/api/cart`           | Ver carrito propio                       | user                |
| POST   | `/api/cart`           | Agregar producto al carrito              | user                |
| PUT    | `/api/cart/:id`       | Actualizar cantidades del carrito        | user                |
| DELETE | `/api/cart/:id`       | Quitar producto / vaciar carrito         | user                |
| GET    | `/api/orders`         | Listar pedidos (propios / todos)         | user / admin        |
| POST   | `/api/orders`         | Confirmar compra → generar pedido        | user                |
| PUT    | `/api/orders/:id`     | Actualizar estado del pedido             | admin               |
| DELETE | `/api/orders/:id`     | Eliminar pedido                          | admin               |
| GET    | `/api/payments`       | Listar pagos                             | user / admin        |
| POST   | `/api/payments`       | Registrar pago del pedido                | user                |
| PUT    | `/api/payments/:id`   | Actualizar estado del pago               | admin               |
| DELETE | `/api/payments/:id`   | Eliminar pago                            | admin               |
| GET    | `/api/reviews`        | Listar reseñas de productos             | guest, user, admin  |
| POST   | `/api/reviews`        | Crear reseña (solo productos comprados)  | user                |
| PUT    | `/api/reviews/:id`    | Editar reseña propia                     | user / admin        |
| DELETE | `/api/reviews/:id`    | Eliminar reseña                          | user / admin        |

---

## 🖥️ Frontend Angular

### Rutas principales

| Ruta         | Vista                | Protección          |
| ------------ | -------------------- | ------------------- |
| `/login`     | Inicio de sesión     | Pública             |
| `/dashboard` | Panel administrativo | AuthGuard (login)   |

### Menú lateral del Dashboard

- 👥 Usuarios
- 📦 Productos
- 🏷️ Categorías
- 🛒 Carrito
- 📋 Pedidos
- 💳 Pagos
- ⭐ Reseñas

### Cada módulo implementa (CRUD)

- ✅ **Tabla de datos**
- ✅ **Crear registro**
- ✅ **Editar registro**
- ✅ **Eliminar registro**
- ✅ **Registro REAL** (persistencia en MongoDB Atlas)
- ✅ **Buscar / filtrar**

---

## 📖 CRUD Completo Operativo

No se trata únicamente de la existencia de las operaciones Crear, Consultar, Modificar y Eliminar: el sistema permite desarrollar un **flujo funcional completo**, donde las diferentes colecciones **interactúan entre sí** simulando el funcionamiento de una plataforma profesional de comercio electrónico (E-Commerce).

Cada módulo:

- ✅ Permite **Crear, Consultar, Actualizar y Eliminar** registros.
- ✅ **Valida** la información antes de almacenarla.
- ✅ Muestra **mensajes de confirmación** y **manejo de errores**.
- ✅ Consulta información relacionada mediante **referencias** entre las diferentes colecciones.
- ✅ **Respeta los permisos** establecidos para cada rol del sistema.
- ✅ Mantiene la **integridad de la información** durante todo el proceso de compra.

---

## 🔄 Flujo Funcional del Sistema

1. El **administrador** registra los usuarios del sistema y asigna los roles correspondientes.
2. El administrador crea las **categorías** que organizarán el catálogo de productos.
3. El administrador registra uno o varios **productos**, indicando su categoría, precio, descripción y cantidad disponible en inventario.
4. Un **usuario registrado** inicia sesión y navega por el catálogo de productos.
5. El usuario agrega uno o varios productos al **carrito de compras**.
6. El usuario **confirma la compra**, generando automáticamente un **pedido**.
7. El sistema registra el **pago** asociado al pedido y **actualiza su estado**.
8. El **inventario** del producto se actualiza **automáticamente** después de una compra exitosa.
9. Una vez recibido el producto, el usuario puede registrar una **reseña o comentario** asociado **únicamente a los productos que haya adquirido**.
10. Todos estos registros pueden **consultarse, modificarse y eliminarse** respetando las **reglas de negocio** y los **permisos definidos para cada rol** del sistema.

### 🧪 Ejemplo de funcionamiento esperado

La usuaria **María González** inicia sesión como **Cliente**:

1. Navega por el catálogo de productos.
2. Consulta la categoría **Computadoras Portátiles**.
3. Agrega una computadora portátil y un mouse inalámbrico al carrito de compras.
4. Confirma la compra.
5. El sistema genera automáticamente un **pedido** asociado a su cuenta.
6. Se registra el **pago** correspondiente y el pedido cambia al estado **Pagado**.
7. El **inventario** de ambos productos disminuye automáticamente.
8. Posteriormente, María puede consultar el **historial de sus pedidos**, revisar el estado de la compra y registrar una **reseña** sobre los productos adquiridos.

El **administrador** puede consultar todas las ventas realizadas, administrar el catálogo de productos, actualizar el inventario y supervisar el estado de los pedidos y pagos desde el **panel administrativo**.

---

## ⚙️ Instalación y Ejecución Local

### Requisitos previos

- [Node.js](https://nodejs.org/) v18 o superior + npm
- [Angular CLI](https://angular.dev/tools/cli) → `npm install -g @angular/cli`
- Cuenta en [MongoDB Atlas](https://www.mongodb.com/atlas)
- [Git](https://git-scm.com/)

### 1️⃣ Clonar el repositorio

```bash
git clone https://github.com/<usuario>/shopsmart.git
cd shopsmart
```

### 2️⃣ Backend

```bash
cd backend
npm install
cp .env.example .env    # Completar con tus credenciales
npm run dev
```

Archivo **`.env`** (variables de entorno):

```env
PORT=3000
MONGODB_URI=mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/shopsmart
JWT_SECRET=<clave_secreta_segura>
JWT_EXPIRES_IN=8h
```

API disponible en: `http://localhost:3000/api`

> Al arrancar por primera vez, el **seed** crea el ADMIN por defecto (`admin@shopsmart.com`).

### 3️⃣ Frontend

```bash
cd frontend
npm install
ng serve -o
```

Aplicación disponible en: `http://localhost:4200`

---

## ☁️ Despliegue en la Nube

El sistema incluye:

- ✅ **Backend desplegado**
- ✅ **Frontend desplegado**
- ✅ **Conexión real a MongoDB Atlas**

| Componente     | Plataforma        | URL pública                                        |
| -------------- | ----------------- | -------------------------------------------------- |
| Frontend (SPA) | Vercel / Netlify  | 🔗 `<agregar URL del frontend>`                    |
| Backend (API)  | Render / Railway  | 🔗 `<agregar URL del backend>` (ej.: `https://shopsmart.onrender.com`) |
| Base de datos  | MongoDB Atlas     | Cluster en la nube (acceso mediante `MONGODB_URI`) |

---

## 🌿 Versionamiento (Git + GitHub)

### Estrategia de ramas

```
main / master   →  Rama de producción estable
develop         →  Rama de integración
feature/*       →  Ramas por funcionalidad
```

### Commits significativos (convención)

```bash
feat: login system
fix: jwt validation
docs: api routes
```

### Trabajo colaborativo

Todo el desarrollo se realiza mediante **Pull Requests**: cada `feature/*` se integra a `develop` con revisión del equipo, y `develop` se mezcla a `main` en versiones estables.

---

## 📦 Entregables

| Entregable                                          | Estado |
| --------------------------------------------------- | ------ |
| ✅ Sistema funcional                                | ⬜     |
| ✅ URL pública                                      | ⬜     |
| ✅ Repositorio                                      | ⬜     |
| ✅ Evidencia colaborativa (commits, ramas, PRs)     | ⬜     |
| ✅ Video demostración (10–15 min, mínimo)           | ⬜     |

**El sistema funcional demuestra:**

- 🧭 Navegación de catálogo
- 🔐 Login
- 🛒 Compra simulada
- 👥 Roles activos
- 📝 CRUD completo
- ☁️ Sistema desplegado

---

## ✅ Criterios Técnicos de Evaluación

Metas del proyecto según el nivel **Excelente (20)** de la rúbrica:

| Criterio Técnico                        | Meta (Excelente)                                                                                                            |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Autenticación funcional**             | Login y registro funcionan correctamente; validación completa; generación de token segura; manejo adecuado de sesiones y errores. |
| **Roles operativos (guest, user, admin)** | Roles correctamente implementados con control de acceso real en frontend y backend; restricciones verificables.             |
| **CRUD completo**                       | Operaciones Create, Read, Update y Delete totalmente funcionales en todas las colecciones requeridas.                        |
| **SPA navegable (Angular)**             | Navegación fluida sin recargas; rutas protegidas; menú funcional y experiencia coherente.                                    |
| **Seguridad básica aplicada**           | Uso correcto de JWT, contraseñas cifradas, rutas protegidas y variables de entorno configuradas adecuadamente.               |
| **Despliegue exitoso**                  | Sistema completamente desplegado en internet, accesible públicamente y funcionando sin errores.                              |

---

## 👨‍💻 Equipo

| Nombre           | Rol en el proyecto     | GitHub       |
| ---------------- | ---------------------- | ------------ |
| _Integrante 1_   | _Backend / Auth_       | _@usuario1_  |
| _Integrante 2_   | _Backend / API CRUD_   | _@usuario2_  |
| _Integrante 3_   | _Frontend / Angular_   | _@usuario3_  |
| _Integrante 4_   | _Deploy / QA / Video_  | _@usuario4_  |

---

> 💬 *"La mayor debilidad radica en renunciar. La forma de tener éxito es siempre intentarlo una vez más."*
