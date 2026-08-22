# Backend CRM — Documentación técnica

## 1. Objetivo del proyecto

El objetivo es desarrollar el backend de un pequeño sistema CRM utilizando **NestJS**, siguiendo una arquitectura basada en:

**Controller → Service → Repository → Base de datos**

La aplicación deberá utilizar:

* **NestJS** como framework backend.
* **Express** como adaptador HTTP, utilizando la configuración por defecto de NestJS.
* **TypeORM** como ORM (*Object-Relational Mapping*).
* **Redis** para implementar la caché de los clientes.
* Una base de datos relacional para almacenar usuarios, clientes y oportunidades de negocio.

---

# 2. Arquitectura del backend

El proyecto deberá organizarse siguiendo una separación clara de responsabilidades.

### Controller

Responsable de:

* Recibir las peticiones HTTP.
* Validar los parámetros de entrada.
* Gestionar los códigos de respuesta HTTP.
* Delegar la lógica de negocio al `Service`.

Ejemplo conceptual:

```text
GET /customers
        ↓
CustomerController
```

### Service

Responsable de:

* Contener la lógica de negocio.
* Comprobar permisos.
* Coordinar las operaciones necesarias.
* Comunicarse con el `Repository`.

```text
CustomerController
        ↓
CustomerService
```

### Repository

Responsable de:

* Acceder a la base de datos.
* Consultar, crear, modificar y eliminar registros.
* Abstraer el acceso a través de TypeORM.

```text
CustomerService
        ↓
CustomerRepository
        ↓
TypeORM
        ↓
Base de datos
```

---

# 3. Modelo de datos

El sistema estará compuesto inicialmente por tres entidades principales:

1. Usuarios (`User`)
2. Clientes (`Customer`)
3. Oportunidades de negocio (`BusinessChance`)

La relación conceptual será:

```text
User
 │
 └─── tiene ────> Customer
                       │
                       └─── tiene ────> BusinessChance
```

---

# 4. Entidad User

La tabla de usuarios deberá contener los siguientes campos:

| Campo       | Descripción                     |
| ----------- | ------------------------------- |
| `id`        | Identificador único del usuario |
| `nombre`    | Nombre del usuario              |
| `apellidos` | Apellidos del usuario           |
| `email`     | Correo electrónico              |
| `password`  | Contraseña                      |
| `role`      | Rol/permisos del usuario        |

### Roles

Se establecen dos roles:

| Role | Tipo de usuario  | Permisos                                        |
| ---: | ---------------- | ----------------------------------------------- |
|  `1` | Usuario estándar | Puede gestionar únicamente sus propios clientes |
|  `2` | Administrador    | Puede gestionar todos los clientes              |

> **Nota:** Para poder aplicar correctamente la regla de propiedad de los clientes, el modelo deberá contemplar la relación entre `User` y `Customer`. Por tanto, un cliente deberá estar asociado a un usuario propietario.

---

# 5. Entidad Customer

La tabla de clientes deberá contener:

| Campo             | Descripción                     |
| ----------------- | ------------------------------- |
| `id`              | Identificador único del cliente |
| `nombre`          | Nombre del cliente              |
| `apellidos`       | Apellidos del cliente           |
| `dirección`       | Dirección del cliente           |
| `fechaNacimiento` | Fecha de nacimiento             |
| `userId`          | Usuario propietario del cliente |

### Relación con User

Cada cliente pertenece a un usuario.

```text
User 1 ─────────── N Customer
```

Un usuario estándar (`role = 1`) únicamente podrá acceder a los clientes cuyo `userId` coincida con su propio identificador.

Un administrador (`role = 2`) podrá acceder a los clientes de cualquier usuario.

---

# 6. Entidad BusinessChance

La tabla de oportunidades de negocio deberá contener:

| Campo                | Descripción                           |
| -------------------- | ------------------------------------- |
| `id`                 | Identificador único de la oportunidad |
| `customerId`         | Identificador del cliente asociado    |
| `nombre`             | Nombre de la oportunidad              |
| `estado`             | Estado actual de la oportunidad       |
| `fechaCreacion`      | Fecha de creación                     |
| `fechaActualizacion` | Fecha de última actualización         |

### Relación con Customer

Cada oportunidad pertenece a un cliente.

```text
Customer 1 ─────────── N BusinessChance
```

Por tanto:

```text
User
 │
 └── Customer
       │
       └── BusinessChance
```

---

# 7. Estados de una oportunidad

El campo `estado` podrá contener uno de los siguientes valores:

* `ganada`
* `en negociación`
* `presupuestada`
* `perdida`
* `en conversación`

Se recomienda controlar estos valores mediante un `enum` para evitar que se introduzcan estados no válidos.

---

# 8. Control de permisos

El sistema deberá aplicar un control de acceso basado en el rol del usuario.

## Usuario estándar — Role 1

Un usuario con `role = 1`:

* Puede consultar sus propios clientes.
* Puede crear clientes.
* Puede modificar sus propios clientes.
* Puede eliminar sus propios clientes.
* No puede consultar clientes pertenecientes a otros usuarios.
* No puede modificar ni eliminar clientes pertenecientes a otros usuarios.
* Las oportunidades asociadas a sus clientes deberán estar igualmente protegidas.

Ejemplo:

```text
Usuario A
 ├── Cliente 1  ✓
 ├── Cliente 2  ✓
 └── Cliente 3  ✗  ← pertenece al Usuario B
```

## Administrador — Role 2

Un usuario con `role = 2`:

* Puede consultar todos los clientes.
* Puede crear clientes.
* Puede modificar cualquier cliente.
* Puede eliminar cualquier cliente.
* Puede gestionar las oportunidades de negocio de cualquier cliente.

Ejemplo:

```text
Administrador
 ├── Clientes Usuario A ✓
 ├── Clientes Usuario B ✓
 └── Clientes Usuario C ✓
```

---

# 9. CRUD

Deberá implementarse un CRUD para las principales entidades del sistema.

CRUD significa:

* **Create** — Crear
* **Read** — Consultar
* **Update** — Actualizar
* **Delete** — Eliminar

## Users

Operaciones necesarias:

```text
Crear usuario
Consultar usuario(s)
Consultar usuario por ID
Actualizar usuario
Eliminar usuario
```

## Customers

Operaciones necesarias:

```text
Crear cliente
Consultar clientes
Consultar cliente por ID
Actualizar cliente
Eliminar cliente
```

La consulta de clientes deberá incluir **paginación** y **caché mediante Redis**.

## Business Chances

Operaciones necesarias:

```text
Crear oportunidad
Consultar oportunidades
Consultar oportunidad por ID
Actualizar oportunidad
Eliminar oportunidad
```

---

# 10. Paginación de clientes

El endpoint de listado de clientes deberá estar paginado.

Por ejemplo:

```http
GET /customers?page=1&limit=10
```

Donde:

* `page` indica la página solicitada.
* `limit` indica el número máximo de clientes por página.

La respuesta debería proporcionar, además de los registros, información que permita conocer el estado de la paginación, por ejemplo:

```json
{
  "data": [],
  "page": 1,
  "limit": 10,
  "total": 45,
  "totalPages": 5
}
```

La implementación concreta de la respuesta queda a criterio del desarrollo.

---

# 11. Caché con Redis

El listado de clientes deberá utilizar **Redis como sistema de caché**.

Flujo esperado:

```text
GET /customers
       │
       ▼
¿Existe la información en Redis?
      / \
    Sí   No
    │     │
    ▼     ▼
 Devuelve  Consulta
 caché     base de datos
              │
              ▼
         Guarda en Redis
              │
              ▼
          Devuelve datos
```

Cuando se creen, actualicen o eliminen clientes, deberá tenerse en cuenta la invalidación o actualización de la caché para evitar devolver información obsoleta.

---

# 12. Estructura orientativa del proyecto

Una posible estructura de NestJS sería:

```text
src/
├── users/
│   ├── users.controller.ts
│   ├── users.service.ts
│   ├── users.repository.ts
│   ├── user.entity.ts
│   └── dto/
│
├── customers/
│   ├── customers.controller.ts
│   ├── customers.service.ts
│   ├── customers.repository.ts
│   ├── customer.entity.ts
│   └── dto/
│
├── business-chances/
│   ├── business-chances.controller.ts
│   ├── business-chances.service.ts
│   ├── business-chances.repository.ts
│   ├── business-chance.entity.ts
│   └── dto/
│
├── auth/
│   └── ...
│
├── redis/
│   └── ...
│
├── app.module.ts
└── main.ts
```

Esta estructura es orientativa y puede adaptarse durante el desarrollo.

---

# 13. Requisitos técnicos

El proyecto deberá cumplir, como mínimo, con los siguientes requisitos:

### Framework

* NestJS
* Express como adaptador HTTP

### Persistencia

* Base de datos relacional
* TypeORM

### Caché

* Redis

### Arquitectura

* Controllers
* Services
* Repositories
* Entities
* DTOs

### Funcionalidades

* CRUD de usuarios
* CRUD de clientes
* CRUD de oportunidades de negocio
* Relación usuario → clientes
* Relación cliente → oportunidades
* Control de acceso mediante roles
* Paginación de clientes
* Caché de clientes mediante Redis

---

# 14. Orden recomendado de implementación

Para facilitar el desarrollo, se recomienda abordar el proyecto en este orden:

### Fase 1 — Configuración

* Crear proyecto NestJS.
* Configurar Express.
* Instalar y configurar TypeORM.
* Configurar la conexión con la base de datos.
* Configurar Redis.

### Fase 2 — Usuarios

* Crear entidad `User`.
* Crear tabla de usuarios.
* Crear `UserController`.
* Crear `UserService`.
* Crear `UserRepository`.
* Implementar CRUD.

### Fase 3 — Clientes

* Crear entidad `Customer`.
* Relacionarla con `User`.
* Crear `CustomerController`.
* Crear `CustomerService`.
* Crear `CustomerRepository`.
* Implementar CRUD.
* Implementar control de propiedad de los clientes.

### Fase 4 — Oportunidades

* Crear entidad `BusinessChance`.
* Relacionarla con `Customer`.
* Implementar CRUD.
* Implementar los estados permitidos.

### Fase 5 — Autorización

* Implementar los roles `1` y `2`.
* Aplicar las restricciones de acceso.
* Garantizar que un usuario estándar no pueda acceder a clientes de otros usuarios.
* Permitir al administrador acceder a todos.

### Fase 6 — Paginación y Redis

* Implementar paginación en `GET /customers`.
* Añadir caché mediante Redis.
* Implementar invalidación/actualización de caché cuando cambien los clientes.

### Fase 7 — Pruebas

Comprobar como mínimo:

* CRUD de usuarios.
* CRUD de clientes.
* CRUD de oportunidades.
* Permisos de usuario estándar.
* Permisos de administrador.
* Paginación.
* Funcionamiento de Redis.
* Invalidación de caché.
* Relaciones entre las entidades.

---

# 15. Resultado esperado

Al finalizar, se deberá disponer de una API REST para gestionar:

```text
Usuarios
   │
   └── Clientes
          │
          └── Oportunidades de negocio
```

con:

* Arquitectura **Controller → Service → Repository**.
* **NestJS + Express**.
* **TypeORM** para el acceso a datos.
* **Redis** para caché.
* CRUD completo.
* Paginación de clientes.
* Sistema de roles.
* Control de acceso según propietario.
* Gestión de oportunidades asociadas a clientes.
