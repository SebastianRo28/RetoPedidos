# 📦 Gestión de Pedidos — Reto Técnico Fullstack Senior (.NET 8 + React)

Solución end-to-end al [reto técnico](https://github.com/desarrollo-acity/reto_tecnico_fullstack_senior): una API REST en **.NET 8** con **Clean Architecture**, autenticación **JWT**, patrones de **seguridad y resiliencia** y persistencia en **SQL Server** con **EF Core**, y una SPA en **React 19 + TypeScript + Tailwind CSS**.

| Capa | Tecnologías |
|---|---|
| Backend | .NET 8, ASP.NET Core Web API, EF Core 8 (SQL Server), FluentValidation, BCrypt, JWT Bearer, Polly v8, Rate Limiting nativo, Serilog, Swagger |
| Frontend | React 19, TypeScript, Vite, React Router 7, Tailwind CSS 4, TanStack Query, Axios, React Hook Form |
| Base de datos | SQL Server 2019+ / Express (scripts SQL o migraciones automáticas) |
| Pruebas | xUnit, Moq, FluentAssertions (backend) · Vitest, Testing Library (frontend) |
| Documentación | Swagger / OpenAPI y colección Postman |

---

## 📁 Estructura del repositorio

```
backend/                          # API REST .NET 8 (Clean Architecture)
├── Pedidos.sln
├── src/
│   ├── Pedidos.Domain            # Entidades, enums, invariantes de negocio (sin dependencias)
│   ├── Pedidos.Application       # Casos de uso (servicios), DTOs, validaciones, puertos (interfaces)
│   ├── Pedidos.Infrastructure    # EF Core, repositorios, migraciones, JWT, BCrypt, Polly, seed
│   └── Pedidos.Api               # Controllers, middleware, auth, rate limiting, Swagger, composición DI
└── tests/Pedidos.UnitTests       # Pruebas de dominio y casos de uso
frontend/                         # SPA React + TypeScript
database/                         # Scripts SQL (creación, tablas, datos semilla, verificación)
postman/                          # Colección Postman
```

---

## 🚀 Cómo ejecutar

**Requisitos:** [.NET SDK 8](https://dotnet.microsoft.com/download/dotnet/8.0), [Node.js 20.19+](https://nodejs.org/) y SQL Server 2019+ (Express o Developer) con `sqlcmd`.

> Para abrir el backend en Visual Studio se necesita **Visual Studio 2022 (17.8 o superior)**: Visual Studio 2019 no soporta .NET 8.

### 1. Base de datos

Elija **una** de estas opciones (son equivalentes y compatibles entre sí):

**Opción A — Scripts SQL** (recomendada para revisar el modelo):

```powershell
cd database
.\ejecutar_scripts.ps1
```

Por defecto usa la instancia `.\SQLEXPRESS` con autenticación de Windows. Otras instancias:

```powershell
.\ejecutar_scripts.ps1 -Servidor "localhost"                                   # instancia por defecto
.\ejecutar_scripts.ps1 -Servidor "(localdb)\MSSQLLocalDB"                      # LocalDB
.\ejecutar_scripts.ps1 -Servidor "localhost,1433" -Usuario sa -Clave "<clave>"  # autenticación SQL
```

También puede usar `ejecutar_scripts.bat` desde CMD, o abrir y ejecutar `01` → `02` → `03` (y `04` para verificar) en SSMS / Azure Data Studio.

> Si PowerShell bloquea el script: `powershell -ExecutionPolicy Bypass -File .\ejecutar_scripts.ps1`

**Opción B — Migraciones automáticas:** no hacer nada. Al iniciar, la API crea la base `PedidosDB`, sus tablas y los datos de ejemplo (`Database:AutoMigrate = true`).

### 2. Backend

```powershell
cd backend
dotnet run --project src/Pedidos.Api --launch-profile http
```

| Servicio | URL |
|---|---|
| API | http://localhost:5080 |
| Swagger | http://localhost:5080/swagger |
| Health check | http://localhost:5080/health |

- La cadena de conexión está en `backend/src/Pedidos.Api/appsettings.json` (por defecto `Server=.\SQLEXPRESS;Database=PedidosDB;Trusted_Connection=True;TrustServerCertificate=True`). Ajústela a su instancia.
- En Visual Studio 2022: abrir `backend/Pedidos.sln`, establecer **Pedidos.Api** como proyecto de inicio, elegir el perfil **http** y presionar F5.

### 3. Frontend

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

- App en http://localhost:5173
- La URL de la API se configura en `frontend/.env` (`VITE_API_URL`).

### 4. Pruebas

```powershell
cd backend
dotnet test
```

```powershell
cd frontend
npm test
```

---

## 👤 Usuarios de prueba

| Email | Contraseña | Rol | Permisos |
|---|---|---|---|
| `admin@pedidos.com` | `Admin123*` | Admin | CRUD completo + panel de administración (ver y restaurar eliminados) |
| `user@email.com` | `123456` | User | CRUD de pedidos (listar, crear, editar, eliminar) |

> La pantalla de login incluye botones para autocompletar estas credenciales.

---

## 🏗️ Arquitectura

```
┌──────────────────────────────────────────────────────────────────┐
│ Pedidos.Api              Controladores, middleware, JWT, rate    │
│ (Presentación)           limiting, Swagger, manejo global errores│
└───────────────┬──────────────────────────────────────────────────┘
                │ depende de
┌───────────────▼──────────────────────────────────────────────────┐
│ Pedidos.Infrastructure   EF Core (DbContext, configuraciones,    │
│ (Infraestructura)        migraciones, repositorios, UoW), Polly, │
│                          generador JWT, BCrypt, auditoría        │
└───────────────┬──────────────────────────────────────────────────┘
                │ implementa los puertos de
┌───────────────▼──────────────────────────────────────────────────┐
│ Pedidos.Application      Casos de uso (AuthService,              │
│ (Aplicación)             PedidoService), DTOs, validadores,      │
│                          interfaces (repositorios, seguridad)    │
└───────────────┬──────────────────────────────────────────────────┘
                │ depende de
┌───────────────▼──────────────────────────────────────────────────┐
│ Pedidos.Domain           Entidades (Pedido, Usuario), enums,     │
│ (Dominio)                invariantes y excepciones de dominio    │
└──────────────────────────────────────────────────────────────────┘
```

**Regla de dependencias (Clean Architecture):** `Api → Infrastructure → Application → Domain`. El dominio no conoce a nadie; la aplicación define interfaces (`IPedidoRepository`, `IUnitOfWork`, `IJwtTokenGenerator`, `IPasswordHasher`, `ICurrentUserService`) que la infraestructura y la API implementan. Cada capa expone su propio registro de inyección de dependencias (`AddApplication()`, `AddInfrastructure()`, `AddApiServices()`).

**SOLID aplicado**

- **S** — Controllers delgados (solo HTTP); la lógica vive en `PedidoService` / `AuthService`; validación en validadores dedicados; errores en un único `GlobalExceptionHandler`.
- **O** — Validador base genérico reutilizado por crear y actualizar; nuevas reglas o estrategias de resiliencia se agregan sin tocar los servicios.
- **L / I** — Interfaces pequeñas y específicas (`IUsuarioRepository` solo expone lo que el login necesita).
- **D** — Los servicios dependen de abstracciones; el reloj (`TimeProvider`) y el usuario actual (`ICurrentUserService`) también se inyectan, lo que hace el código testeable.

**Modelo de dominio rico:** `Pedido` encapsula sus invariantes (total > 0, longitudes, estado válido, número normalizado en mayúsculas, no se modifica si está eliminado) mediante métodos (`Crear`, `Actualizar`, `Eliminar`, `Restaurar`) en lugar de setters públicos. No es posible crear un pedido inválido aunque se omita la capa de validación.

---

## 🔐 Seguridad

- **JWT Bearer** firmado con HMAC-SHA256, con claims `sub`, `email`, `name`, `role` y `jti`; expiración configurable (`Jwt:ExpirationMinutes`, 60 min por defecto → `expiresIn: 3600`) y validación de emisor, audiencia, firma y tiempo de vida (clock skew de 30 s).
- **Autorización:** todo `/api/pedidos` exige `[Authorize]`; ver y restaurar pedidos eliminados exige la política `AdminOnly` (rol `Admin`).
- **Contraseñas con BCrypt** (work factor 11), nunca en texto plano.
- **Mensaje de error genérico en el login** ("Credenciales inválidas"); cuando el usuario no existe se compara contra un hash ficticio para no revelar por tiempo de respuesta si el usuario existe.
- **Rate limiting** nativo de .NET: 10 intentos de login por minuto por IP (contra fuerza bruta) y 100 solicitudes por minuto por usuario en la API. Responde `429` + `Retry-After`.
- **Respuestas 401/403 en formato ProblemDetails**; si el token expiró se agrega el header `X-Token-Expired: true`.
- **CORS restringido** a los orígenes configurados (`Cors:AllowedOrigins`).
- **Headers de seguridad** (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`), HSTS y redirección HTTPS fuera de Development.
- **Opciones JWT validadas al arranque** (la clave debe tener al menos 32 caracteres).

> ⚠️ La clave JWT de `appsettings.json` es solo para desarrollo. En producción debe venir de una variable de entorno o de un gestor de secretos (`Jwt__SecretKey`).

---

## 🛡️ Resiliencia

Todas las operaciones de repositorio y `SaveChanges` se ejecutan dentro de un pipeline de **Polly v8**:

1. **Retry:** 3 reintentos con backoff exponencial y *jitter*, solo ante errores **transitorios** de SQL Server (timeouts, deadlocks, red caída o conexión rechazada, throttling). Errores de negocio o de datos (p. ej. clave duplicada) **no** se reintentan.
2. **Circuit Breaker:** si ≥ 50 % de las llamadas fallan (mínimo 5 en 30 s) el circuito se abre 15 s y la API responde de inmediato **503 + `Retry-After`** sin saturar la base de datos; luego pasa a semiabierto para probar la recuperación.
3. **Timeout:** 10 s por operación (`504` si se excede).

Además:

- Reintentos con backoff al aplicar las migraciones al iniciar (tolera que la base aún no esté lista).
- **Health check** `/health` que verifica la conectividad con la base de datos.
- **Frontend:** las consultas se reintentan solo ante fallos transitorios (red caída o `5xx`), nunca ante errores `4xx`.

Comportamiento verificado con la base de datos apagada: la primera petición agota los reintentos y responde 503; con el circuito abierto las siguientes responden 503 en ~10 ms.

---

## 🧾 Manejo de errores y logging

- `GlobalExceptionHandler` (`IExceptionHandler`) convierte las excepciones en respuestas **RFC 7807 ProblemDetails** con `traceId`:

| Situación | HTTP |
|---|---|
| Validación de entrada (con `errors` por campo) | 400 |
| Credenciales inválidas / token ausente o inválido | 401 |
| Sin permisos para el recurso | 403 |
| Pedido no encontrado | 404 |
| Número de pedido duplicado | 409 |
| Regla de dominio (p. ej. modificar un pedido eliminado) | 422 |
| Demasiadas solicitudes | 429 |
| Base de datos no disponible / circuito abierto | 503 + `Retry-After` |
| Timeout | 504 |
| Error inesperado (sin exponer detalles internos) | 500 |

- **Serilog** con logging estructurado: consola legible y archivo JSON con rotación diaria (`backend/src/Pedidos.Api/logs/`). Se registran las solicitudes HTTP, los inicios de sesión (exitosos y fallidos), las operaciones CRUD con el usuario que las realiza y los eventos de resiliencia (reintentos, apertura y cierre del circuito).

---

## 📡 API

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/auth/login` | Anónimo | Devuelve `{ token, expiresIn, tokenType, expiresAt, usuario }` |
| GET | `/auth/me` | Bearer | Datos del usuario autenticado |
| GET | `/api/pedidos` | Bearer | Lista paginada con `search`, `estado`, `fechaDesde`, `fechaHasta`, `sortBy`, `sortDir`, `page`, `pageSize` |
| GET | `/api/pedidos/{id}` | Bearer | Detalle |
| POST | `/api/pedidos` | Bearer | Crear → `201 Created` + `Location` |
| PUT | `/api/pedidos/{id}` | Bearer | Actualizar |
| DELETE | `/api/pedidos/{id}` | Bearer | Eliminación lógica → `204` |
| GET | `/api/pedidos/resumen` | Bearer | Total de pedidos, monto total, ticket promedio y cantidad por estado |
| GET | `/api/pedidos/siguiente-numero` | Bearer | Sugerencia del siguiente número (`PED-###`) |
| GET | `/api/pedidos/eliminados` | Bearer **Admin** | Pedidos eliminados |
| PATCH | `/api/pedidos/{id}/restaurar` | Bearer **Admin** | Restaurar un pedido eliminado |
| GET | `/health` | Anónimo | Estado de la API y de la base de datos |

Ejemplo de login:

```json
// POST /auth/login
{ "email": "user@email.com", "password": "123456" }

// 200 OK
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": 3600,
  "tokenType": "Bearer",
  "expiresAt": "2026-01-10T15:00:00Z",
  "usuario": { "id": 2, "email": "user@email.com", "nombreCompleto": "Usuario Operador", "rol": "User" }
}
```

Ejemplo de respuesta de `GET /api/pedidos`:

```json
{
  "items": [
    { "id": 1, "numeroPedido": "PED-001", "cliente": "Juan Perez", "fecha": "2025-01-10",
      "total": 250.75, "estado": "Registrado", "fechaCreacion": "2025-01-01T00:00:00Z",
      "creadoPor": "seed", "fechaModificacion": null, "modificadoPor": null }
  ],
  "page": 1, "pageSize": 10, "totalCount": 8, "totalPages": 1,
  "hasPreviousPage": false, "hasNextPage": false
}
```

Estados válidos: `Registrado`, `EnProceso`, `Enviado`, `Entregado`, `Cancelado`.

La documentación interactiva está en **Swagger** (`/swagger`, botón *Authorize* para pegar el token) y en la **colección Postman** [`postman/Pedidos.postman_collection.json`](postman/Pedidos.postman_collection.json), que guarda el token automáticamente tras el login e incluye ejemplos de errores de negocio (400, 401, 404, 409).

---

## 🧠 Reglas de negocio

| Regla | Dónde se aplica |
|---|---|
| Total > 0 (máximo 2 decimales) | Validador (400), entidad de dominio y `CHECK` en la base de datos |
| Número de pedido único | Servicio (409) e índice único en la base de datos (respaldo ante concurrencia, también 409) |
| Solo usuarios autenticados | `[Authorize]` + JWT en el controller |
| Estado dentro del catálogo | Validador y `CHECK` en la base de datos |
| Eliminación lógica | `Eliminado` + `FechaEliminacion` / `EliminadoPor` + filtro global de EF Core (`HasQueryFilter`) |
| Un pedido eliminado no se puede modificar | Invariante de dominio (422) |
| Auditoría | `FechaCreacion` / `CreadoPor`, `FechaModificacion` / `ModificadoPor` con el email del usuario del token (`SaveChangesInterceptor`) |

> El número de pedido se normaliza a mayúsculas y la unicidad considera también los pedidos eliminados, para que un pedido restaurado nunca choque con otro.

---

## 💾 Base de datos

- Las **migraciones de EF Core** se aplican solas al iniciar la API (`backend/src/Pedidos.Infrastructure/Persistence/Migrations`).
- Scripts manuales en [`database/`](database/):

| Archivo | Descripción |
|---|---|
| `01_crear_base_datos.sql` | Crea `PedidosDB` con collation `Modern_Spanish_CI_AI` (búsquedas sin distinguir mayúsculas ni tildes) |
| `02_crear_tablas.sql` | Crea `Pedidos`, `Usuarios` y `__EFMigrationsHistory` con restricciones e índices |
| `03_datos_iniciales.sql` | Usuarios de prueba y 8 pedidos de ejemplo |
| `04_verificacion.sql` | Consultas de solo lectura para comprobar el resultado |
| `99_eliminar_base_datos.sql` | Opcional: elimina la base para empezar de cero |
| `ejecutar_scripts.ps1` / `.bat` | Ejecutan `01` → `04` en orden con `sqlcmd` |
| `alternativo/migracion_ef_idempotente.sql` | Script idempotente generado por `dotnet ef migrations script` |

Todos los scripts son **re-ejecutables**. Además registran la migración en `__EFMigrationsHistory`, por lo que la API detecta que la base ya está al día. El esquema que crean los scripts se comparó contra el generado por la migración (columnas, tipos, collation, valores por defecto, índices y restricciones) y es idéntico.

**Tabla `Pedidos`** (modelo del reto + eliminación lógica y auditoría):

```sql
CREATE TABLE Pedidos (
    Id                INT IDENTITY(1,1) PRIMARY KEY,
    NumeroPedido      VARCHAR(50)   NOT NULL,   -- índice único UX_Pedidos_NumeroPedido
    Cliente           VARCHAR(150)  NOT NULL,
    Fecha             DATETIME      NOT NULL,
    Total             DECIMAL(10,2) NOT NULL,   -- CHECK (Total > 0)
    Estado            VARCHAR(50)   NOT NULL,   -- CHECK en el catálogo de estados
    Eliminado         BIT           NOT NULL DEFAULT 0,
    FechaEliminacion  DATETIME2     NULL,
    EliminadoPor      VARCHAR(150)  NULL,
    FechaCreacion     DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME(),
    CreadoPor         VARCHAR(150)  NULL,
    FechaModificacion DATETIME2     NULL,
    ModificadoPor     VARCHAR(150)  NULL
);
```

**Tabla `Usuarios`:** `Id`, `Email` (único), `NombreCompleto`, `PasswordHash` (BCrypt), `Rol` (`Admin` / `User`), `Activo`, `FechaCreacion`.

---

## 🎨 Frontend

**Pantallas:** Login · Resumen (dashboard) · Listado de pedidos · Crear pedido · Editar pedido · Eliminar (diálogo de confirmación) · Panel de administración (solo Admin) · Menú de navegación (responsive, tipo hamburguesa en móvil) · 404 y acceso restringido.

| Ruta | Pantalla | Acceso |
|---|---|---|
| `/login` | Inicio de sesión | Público |
| `/` | Resumen: KPIs, pedidos por estado y recientes | Autenticado |
| `/pedidos` | Listado con búsqueda, filtros, orden y paginación | Autenticado |
| `/pedidos/nuevo` | Crear pedido | Autenticado |
| `/pedidos/:id/editar` | Editar pedido (con datos de auditoría) | Autenticado |
| `/admin` | Pedidos eliminados y restauración | Rol **Admin** |

**Estructura**

```
src/
├── api/          # Cliente Axios (token, manejo de 401) y normalización de errores ProblemDetails
├── auth/         # AuthContext (sesión JWT), almacenamiento de sesión y guards de rutas
├── components/   # Layout (sidebar, cabecera, contador de sesión) y componentes UI
├── features/     # pedidos: tipos, API, hooks de React Query, formulario, badge, diálogo, paginación
├── lib/          # Formateo de moneda y fechas, utilidades, debounce
└── pages/        # Una página por ruta
```

**Manejo de sesión**

- El token y su expiración (claim `exp`) se guardan en `localStorage`; las sesiones expiradas o corruptas se descartan al cargar.
- **Cierre de sesión automático** al expirar el token; la cabecera muestra la cuenta regresiva y se resalta en los últimos 5 minutos.
- Ante un `401` de la API se cierra la sesión y se redirige al login, conservando la ruta original para volver después de iniciar sesión.
- El cierre de sesión se sincroniza entre pestañas.
- Las rutas se protegen por autenticación y por rol; el menú oculta "Administración" a usuarios sin rol Admin y la API igualmente lo rechaza con `403`.

> En producción se recomienda un refresh token en cookie `HttpOnly` + `SameSite` y un access token de vida corta en memoria, para reducir el impacto de un posible XSS.

## ⭐ Mejoras de UX (bonus)

- **Resumen** con KPIs (total de pedidos, monto total, ticket promedio), distribución por estado y pedidos recientes.
- **Búsqueda con debounce** insensible a tildes, filtro por estado y rango de fechas, **ordenamiento por columna** y **paginación en el servidor**.
- **Filtros guardados en la URL**: se pueden compartir, recargar y se conservan al usar "atrás".
- **Validación en tiempo real** con las mismas reglas que el backend, y los errores del servidor (p. ej. número duplicado) se muestran en el campo correspondiente.
- **Sugerencia automática del número de pedido** (`PED-###`) con botón para regenerarlo.
- El botón Guardar se habilita solo si hay cambios; *skeletons* de carga, estados vacíos y notificaciones de éxito y error.
- Diseño responsivo: tabla ordenable en escritorio y tarjetas en móvil.
- Accesibilidad: etiquetas asociadas, `aria-invalid` / `aria-describedby` en errores, `aria-sort` en columnas y diálogo modal con foco y cierre con Escape.
- *Code-splitting*: cada pantalla se descarga solo al visitarla.

---

## 🧪 Pruebas

| Proyecto | Comando | Cobertura |
|---|---|---|
| Backend | `dotnet test` (en `backend/`) | 27 pruebas: invariantes del dominio (`Pedido`), casos de uso (`PedidoService`: total ≤ 0, duplicados, estados inválidos, no encontrado, eliminación lógica, siguiente número, parámetros de consulta) y autenticación (`AuthService`) |
| Frontend | `npm test` (en `frontend/`) | 12 pruebas: formateo de fechas y moneda, normalización de errores de la API, almacenamiento de sesión y pantalla de login |

---

## 🧭 Decisiones técnicas

- **Servicios de aplicación en lugar de MediatR:** para un dominio pequeño mantiene el código directo y fácil de seguir sin perder separación de responsabilidades.
- **Repositorio + Unit of Work** sobre EF Core: aísla la persistencia y permite aplicar la resiliencia en un solo lugar.
- **Polly en lugar de `EnableRetryOnFailure`:** permite combinar retry, circuit breaker y timeout con logging propio y una respuesta 503 explícita.
- **Paginación del lado del servidor** para escalar a grandes volúmenes.
- **`DateOnly` en los DTOs:** la fecha del pedido viaja como `"2025-01-10"`, igual que el modelo del reto, mientras que en la base se mantiene `DATETIME`.
- **Collation `Modern_Spanish_CI_AI`:** búsquedas insensibles a mayúsculas y tildes ("gomez" encuentra "Gómez").

### Posibles mejoras

Refresh tokens con revocación, control de concurrencia optimista (`rowversion`), pruebas de integración con Testcontainers, versionado de API, caché distribuida para el resumen y despliegue con Docker / CI.
