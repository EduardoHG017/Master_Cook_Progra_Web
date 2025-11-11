# Arquitectura de Mastercook Academy

## Visión General

Mastercook Academy implementa una **arquitectura de microservicios** que separa las responsabilidades en servicios independientes, escalables y mantenibles.

## Diagramas de Arquitectura

### Arquitectura General
```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                        │
│                  Puerto: 5173/80                          │
└─────────────────────┬───────────────────────────────────────┘
                     │ HTTP/HTTPS
┌─────────────────────▼───────────────────────────────────────┐
│                  API GATEWAY                               │
│              Puerto: 3000                                 │
│  • Autenticación JWT                                      │
│  • Rate Limiting                                          │
│  • CORS                                                   │
│  • Routing                                                │
└─────┬─────────┬─────────┬─────────┬─────────────────────────┘
      │         │         │         │
      ▼         ▼         ▼         ▼
┌──────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐
│ USUARIOS │ │TALLERES │ │RESERVAS │ │ PAGOS   │
│ :3001    │ │ :3002   │ │ :3003   │ │ :3004   │
└────┬─────┘ └────┬────┘ └────┬────┘ └────┬────┘
     │            │           │           │
     ▼            ▼           ▼           ▼
┌─────────────────────────────────────────────────┐
│               MySQL 8.0                        │
│         • mastercook_users                     │
│         • mastercook_workshops                 │
│         • mastercook_reservations              │
│         • mastercook_payments                  │
└─────────────────────────────────────────────────┘
```

### Flujo de Datos Principal

```mermaid
sequenceDiagram
    participant U as Usuario
    participant F as Frontend
    participant G as API Gateway
    participant US as Users Service
    participant WS as Workshops Service
    participant RS as Reservations Service
    participant PS as Payments Service
    participant DB as MySQL

    U->>F: Registrar/Login
    F->>G: POST /auth/login
    G->>US: POST /users/login
    US->>DB: Verificar credenciales
    DB-->>US: Usuario válido
    US-->>G: JWT Token
    G-->>F: Token + User Data
    F-->>U: Dashboard

    U->>F: Ver talleres
    F->>G: GET /workshops
    G->>WS: GET /workshops
    WS->>DB: Consultar talleres
    DB-->>WS: Lista talleres
    WS-->>G: Talleres + Metadata
    G-->>F: Talleres
    F-->>U: Lista de talleres

    U->>F: Reservar taller
    F->>G: POST /reservations
    G->>RS: POST /reservations (con user context)
    RS->>WS: Verificar disponibilidad
    WS-->>RS: Cupos disponibles
    RS->>DB: Crear reserva
    DB-->>RS: Reserva creada
    RS-->>G: Confirmación
    G-->>F: Reserva exitosa
    F-->>U: Confirmación

    U->>F: Pagar reserva
    F->>G: POST /payments/process
    G->>PS: POST /payments/process
    PS->>DB: Registrar pago
    PS->>RS: Notificar pago
    RS->>DB: Actualizar estado reserva
    PS-->>G: Pago procesado
    G-->>F: Pago exitoso
    F-->>U: Confirmación pago
```

## Microservicios

### 1. Users Service (Puerto 3001)
**Responsabilidades:**
- Registro y autenticación de usuarios
- Gestión de perfiles
- Generación y validación de JWT
- Gestión de roles y permisos
- Reset de contraseñas

**Base de datos:** `mastercook_users`
**Endpoints principales:**
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/profile`
- `PUT /api/profile`

### 2. Workshops Service (Puerto 3002)
**Responsabilidades:**
- CRUD de talleres de cocina
- Gestión de categorías y niveles
- Control de cupos y disponibilidad
- Filtrado y búsqueda
- Gestión de instructores

**Base de datos:** `mastercook_workshops`
**Endpoints principales:**
- `GET /api/workshops`
- `POST /api/workshops`
- `GET /api/workshops/:id`
- `PUT /api/workshops/:id`

### 3. Reservations Service (Puerto 3003)
**Responsabilidades:**
- Gestión de reservas
- Validación de cupos disponibles
- Cancelaciones y modificaciones
- Coordinación con otros servicios
- Historial de reservas

**Base de datos:** `mastercook_reservations`
**Endpoints principales:**
- `POST /api/reservations`
- `GET /api/reservations`
- `DELETE /api/reservations/:id`

### 4. Payments Service (Puerto 3004)
**Responsabilidades:**
- Procesamiento de pagos simulado
- Historial de transacciones
- Estados de pago
- Reembolsos
- Integración con gateways de pago

**Base de datos:** `mastercook_payments`
**Endpoints principales:**
- `POST /api/payments/process`
- `GET /api/payments/history`
- `POST /api/payments/:id/refund`

## API Gateway (Puerto 3000)

### Funcionalidades
- **Punto de entrada único** para todas las solicitudes
- **Autenticación centralizada** con JWT
- **Rate limiting** para prevenir abuso
- **CORS** configurado para el frontend
- **Routing inteligente** a microservicios
- **Health checks** de servicios
- **Logging y monitoreo**

### Middleware Stack
1. Security (Helmet)
2. CORS
3. Rate Limiting
4. Request Logging
5. Authentication (para rutas protegidas)
6. Proxy a microservicios

## Base de Datos

### Estrategia: Database-per-Service

Cada microservicio mantiene su propia base de datos para garantizar:
- **Independencia** entre servicios
- **Escalabilidad** específica por dominio
- **Flexibilidad** tecnológica
- **Aislamiento** de fallos

### Esquemas de Base de Datos

#### mastercook_users
```sql
- users (id, email, password, firstName, lastName, role, status, etc.)
- user_sessions (para manejo de tokens)
```

#### mastercook_workshops
```sql
- workshops (id, title, description, chef, price, capacity, etc.)
- categories (id, name, description)
- workshop_categories (relación many-to-many)
```

#### mastercook_reservations
```sql
- reservations (id, userId, workshopId, status, participants, etc.)
- reservation_history (para auditoria)
```

#### mastercook_payments
```sql
- payments (id, reservationId, amount, status, transactionId, etc.)
- payment_methods (tipos de pago disponibles)
```

## Comunicación entre Servicios

### HTTP REST
- **API Gateway** → **Microservicios**: HTTP con headers de contexto
- **Microservicio** → **Microservicio**: HTTP directo (para validaciones)

### Headers de Contexto
```
x-user-id: ID del usuario autenticado
x-user-email: Email del usuario
x-user-role: Rol del usuario (user, instructor, admin)
x-request-id: ID único de la solicitud
```

## Seguridad

### Autenticación y Autorización
- **JWT Tokens** con expiración configurable
- **Refresh Tokens** para renovación automática
- **Role-based Access Control (RBAC)**
- **Password hashing** con bcrypt (12 rounds)

### Protección de APIs
- **Rate limiting** global y por endpoint
- **CORS** configurado específicamente
- **Input validation** con Joi
- **SQL injection** prevención con ORM
- **XSS protection** con Helmet

## Escalabilidad y Rendimiento

### Horizontal Scaling
- Cada microservicio puede escalarse independientemente
- Load balancer (Nginx) para distribución de carga
- Database connection pooling

### Caching Strategy
- **Query result caching** en React Query
- **HTTP response caching** en el API Gateway
- **Database query optimization** con índices

### Monitoring y Observabilidad
- **Health checks** en todos los servicios
- **Structured logging** con contexto de request
- **Error tracking** centralizado
- **Performance metrics** por endpoint

## Deployment

### Containerización
- **Docker** para cada servicio
- **Multi-stage builds** para optimización
- **Non-root users** para seguridad
- **Health checks** integrados

### Orquestación
- **Docker Compose** para desarrollo local
- **Kubernetes** ready para producción
- **Environment variables** para configuración
- **Volume mounts** para persistencia

### CI/CD Pipeline (Recomendado)
```
1. Code → Git → Trigger
2. Build → Test → Security Scan
3. Docker Build → Registry Push
4. Deploy → Health Check → Rollback (si falla)
```

## Patrones Implementados

### Arquitecturales
- **Microservices Architecture**
- **API Gateway Pattern**
- **Database per Service**
- **Circuit Breaker** (via health checks)

### Desarrollo
- **Repository Pattern** (con Sequelize)
- **Service Layer Pattern**
- **DTO Pattern** (con Joi validation)
- **Factory Pattern** (para JWT generation)

### Frontend
- **Component Composition**
- **Context Provider Pattern**
- **Custom Hooks**
- **Compound Components**

## Consideraciones para Producción

### Alta Disponibilidad
- Múltiples instancias de cada servicio
- Database replication (Master-Slave)
- Load balancer con health checks
- Graceful shutdown handling

### Seguridad Avanzada
- API Gateway con OAuth2/OpenID Connect
- Network segmentation
- Secrets management (Vault, K8s secrets)
- Regular security audits

### Monitoreo y Alertas
- APM tools (New Relic, DataDog)
- Log aggregation (ELK Stack)
- Metrics collection (Prometheus)
- Alert management (PagerDuty)

## Conclusiones

Esta arquitectura proporciona:
- ✅ **Escalabilidad** independiente por dominio
- ✅ **Mantenibilidad** con servicios pequeños y enfocados
- ✅ **Flexibilidad** tecnológica
- ✅ **Resilencia** con aislamiento de fallos
- ✅ **Desarrollo paralelo** por equipos
- ✅ **Testing** independiente por servicio