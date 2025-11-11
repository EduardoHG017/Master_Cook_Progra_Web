# Mastercook Academy 🍳

> **Plataforma de gestión de talleres de cocina** - Proyecto académico de Ingeniería de Software

## 📋 Descripción

Mastercook Academy es una aplicación web construida con arquitectura de microservicios que permite la gestión integral de talleres de cocina, desde el registro de usuarios hasta la gestión de reservas y pagos.

## 🏗️ Arquitectura

### Microservicios

```
┌─────────────────────────────────────────────────────────────┐
│                      API GATEWAY                            │
│                    (Puerto 3000)                           │
├─────────────────────────────────────────────────────────────┤
│  Autenticación • CORS • Routing • Rate Limiting           │
└─────────────────┬───────────────┬───────────────┬───────────┘
                 │               │               │
    ┌────────────▼───┐  ┌────────▼────┐  ┌──────▼─────┐
    │ Users Service  │  │ Workshops   │  │Reservations│
    │   (Puerto      │  │  Service    │  │  Service   │
    │    3001)       │  │ (Puerto     │  │ (Puerto    │
    └────────────────┘  │  3002)      │  │  3003)     │
                        └─────────────┘  └────────────┘
                                │
                        ┌───────▼────────┐
                        │ Payments       │
                        │ Service        │
                        │ (Puerto 3004)  │
                        └────────────────┘
```

### Tecnologías

- **Backend**: Node.js + Express
- **Base de Datos**: MySQL (una por microservicio)
- **ORM**: Sequelize
- **Autenticación**: JWT
- **Frontend**: React + Vite
- **Containerización**: Docker + Docker Compose

## 🚀 Inicio Rápido

### Pre-requisitos

- Node.js 18+
- Docker y Docker Compose
- MySQL (o usar contenedores)

### Instalación

1. **Clonar el repositorio**
```bash
git clone <repository-url>
cd mastercook-academy
```

2. **Levantar con Docker Compose**
```bash
# Construir e iniciar todos los servicios
docker-compose up --build

# En segundo plano
docker-compose up -d
```

3. **Acceso a la aplicación**
- Frontend: http://localhost:3000
- API Gateway: http://localhost:3000/api
- Documentación API: http://localhost:3000/api/docs

### Desarrollo Local

Para desarrollo individual de servicios:

```bash
# API Gateway
cd api-gateway
npm install
npm run dev

# Microservicio de usuarios
cd services/users-service
npm install
npm run dev

# Frontend
cd frontend
npm install
npm run dev
```

## 📁 Estructura del Proyecto

```
mastercook-academy/
├── api-gateway/                 # Gateway principal
│   ├── src/
│   ├── package.json
│   └── Dockerfile
├── services/
│   ├── users-service/          # Gestión de usuarios
│   ├── workshops-service/      # CRUD de talleres
│   ├── reservations-service/   # Sistema de reservas
│   └── payments-service/       # Procesamiento de pagos
├── frontend/                   # React SPA
│   ├── src/
│   ├── public/
│   └── package.json
├── shared/                     # Código compartido
│   ├── middleware/
│   ├── utils/
│   └── types/
├── docs/                      # Documentación
│   ├── api/
│   ├── architecture/
│   └── user-guides/
├── tests/                     # Pruebas de integración
├── docker-compose.yml
└── README.md
```

## 🔧 Servicios

### API Gateway (Puerto 3000)
- Punto de entrada único
- Autenticación JWT
- Rate limiting
- Routing a microservicios

### Users Service (Puerto 3001)
- Registro y autenticación
- Gestión de perfiles
- Hash de contraseñas con bcrypt
- Generación de JWT tokens

### Workshops Service (Puerto 3002)
- CRUD completo de talleres
- Filtrado y paginación
- Categorías y niveles
- Gestión de cupos

### Reservations Service (Puerto 3003)
- Crear/cancelar reservas
- Validación de cupos
- Historial de reservas
- Coordinación con otros servicios

### Payments Service (Puerto 3004)
- Procesamiento de pagos simulado
- Historial de transacciones
- Estados de pago
- Integración con reservas

## 🗄️ Base de Datos

Cada microservicio mantiene su propia base de datos:

- `mastercook_users`: Usuarios y perfiles
- `mastercook_workshops`: Talleres y categorías
- `mastercook_reservations`: Reservas y estados
- `mastercook_payments`: Transacciones y pagos

## 🧪 Pruebas

```bash
# Pruebas unitarias
npm run test

# Pruebas de integración
npm run test:integration

# Coverage
npm run test:coverage

# Pruebas E2E con Postman
npm run test:postman
```

## 📚 Documentación

- [Guía de Arquitectura](docs/architecture/README.md)
- [API Documentation](docs/api/swagger.yml)
- [Manual de Usuario](docs/user-guides/README.md)
- [Guía de Desarrollo](docs/development/README.md)

## 🔒 Seguridad

- Autenticación JWT
- Hash de contraseñas con bcrypt
- Validación de entrada con Joi
- Rate limiting
- CORS configurado
- Variables de entorno para secretos

## 🚦 Estado del Proyecto

- [x] Estructura base
- [x] API Gateway
- [x] Microservicio de usuarios
- [x] Microservicio de talleres
- [x] Microservicio de reservas
- [x] Microservicio de pagos
- [x] Frontend React
- [x] Containerización Docker
- [x] Pruebas unitarias
- [x] Documentación API

## 🤝 Contribución

1. Fork del proyecto
2. Crear rama feature (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir Pull Request

## 📄 Licencia

Proyecto académico para Ingeniería de Software.

## 👥 Equipo

- **Arquitecto de Software**: Diseño de la arquitectura de microservicios
- **Desarrollador Full-Stack**: Implementación backend y frontend
- **DevOps**: Containerización y deployment
- **QA**: Pruebas y documentación

---

**Metodología**: Scrum (4 sprints de 2 semanas)
**Herramientas**: Azure DevOps, Docker, Jest, Postman
**Stack**: MERN + MySQL + Microservices