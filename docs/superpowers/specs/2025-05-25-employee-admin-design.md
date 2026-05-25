# Employee Administration System — Design Spec

## Overview

Sistema de administración de empleados con roles, permisos granulares, registro de horas, gestión de proyectos y directorio de perfiles. Arquitectura DDD en backend, Angular con NgRx en frontend, PostgreSQL, servicios separados vía Docker Compose.

**Stack**: Angular 18 (standalone + NgRx) | Node + Express + TypeScript | PostgreSQL | TypeORM | Docker Compose

---

## 1. Project Structure

```
employee-admin/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/               # Guards, interceptors, singleton services
│   │   │   │   ├── guards/         # AuthGuard, RoleGuard
│   │   │   │   ├── interceptors/   # JWT interceptor, error interceptor
│   │   │   │   ├── services/       # AuthService, HttpService base
│   │   │   │   └── store/          # NgRx root state (auth)
│   │   │   ├── shared/             # Shared components, directives, pipes
│   │   │   │   ├── components/     # DataTable, ConfirmDialog, Avatar, StarsRating
│   │   │   │   ├── directives/     # HasPermission, HasRole
│   │   │   │   └── pipes/          # SkillLevelLabel, TimeAgo
│   │   │   └── features/           # Lazy-loaded modules + NgRx feature stores
│   │   │       ├── auth/           # Login, token refresh
│   │   │       ├── dashboard/      # General summary, stats
│   │   │       ├── employees/      # Directory, profiles (view/edit)
│   │   │       ├── projects/       # CRUD projects, members, details
│   │   │       ├── time-tracking/  # Hours entry, history, approval flow
│   │   │       ├── admin/          # Roles, permissions, fields, seniorities, clients
│   │   │       └── reports/        # Filters, exportable reports
│   │   ├── assets/
│   │   └── styles/
│   │       ├── _variables.scss     # Dark theme tokens
│   │       └── _theme.scss         # Angular Material theme override
│   ├── Dockerfile
│   └── nginx.conf
├── backend/
│   ├── src/
│   │   ├── domain/
│   │   │   ├── entities/           # User, Role, Project, TimeEntry, etc.
│   │   │   ├── value-objects/      # Email, PasswordHash, Skill, SkillLevel
│   │   │   └── repositories/       # Interfaces: IUserRepository, IProjectRepository...
│   │   ├── application/
│   │   │   ├── use-cases/          # CreateUser, SubmitTimeEntry, ApproveHours...
│   │   │   └── interfaces/         # IAuthService, IEmailService...
│   │   ├── infrastructure/
│   │   │   ├── persistence/        # TypeORM entities, repositories, migrations
│   │   │   ├── auth/               # JWT strategy, Bcrypt hasher
│   │   │   └── di/                 # tsyringe container
│   │   ├── presentation/
│   │   │   ├── controllers/        # Express routers
│   │   │   ├── middleware/         # Auth guard, RBAC guard, validation, error handler
│   │   │   └── routes.ts           # Route registration
│   │   └── config/
│   │       ├── env.ts              # Zod-validated environment
│   │       └── app.ts              # Express app setup (middleware chain)
│   ├── tests/
│   │   ├── unit/
│   │   └── integration/
│   ├── Dockerfile
│   ├── tsconfig.json
│   └── package.json
├── docker-compose.yml
└── .env.example
```

### Architecture Rules

- **Domain layer**: Pure TypeScript. Zero external dependencies. Contains business entities, value objects, and repository interfaces.
- **Application layer**: Orchestrates use cases. Depends on domain interfaces, not infrastructure.
- **Infrastructure layer**: Implements domain interfaces (TypeORM repositories, JWT, bcrypt, etc.). Only layer with framework coupling.
- **Presentation layer**: Express controllers and middleware. Translates HTTP requests into application use case calls.
- **DI**: tsyringe container registers all dependencies at composition root.

Backend DDD — capas con dependencia unidireccional: Presentation → Application → Domain ← Infrastructure.

---

## 2. Database Schema

### Lookup / Reference Tables

```sql
CREATE TABLE regions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    region_id UUID NOT NULL REFERENCES regions(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE fields (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    normalized_name VARCHAR(255) NOT NULL,
    is_approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE seniorities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    is_approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Auth & RBAC

```sql
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL UNIQUE,          -- Admin, Manager, Employee
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resource VARCHAR(100) NOT NULL,            -- users, projects, time_entries, reports
    action VARCHAR(50) NOT NULL,               -- create, read, update, delete, approve
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE role_permissions (
    role_id UUID NOT NULL REFERENCES roles(id),
    permission_id UUID NOT NULL REFERENCES permissions(id),
    PRIMARY KEY (role_id, permission_id)
);
```

### Core Data Tables

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    avatar_url TEXT,
    role_id UUID NOT NULL REFERENCES roles(id),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id),
    description TEXT,
    position VARCHAR(255),
    field_id UUID REFERENCES fields(id),
    location_id UUID REFERENCES locations(id),
    region_id UUID REFERENCES regions(id),
    seniority_id UUID REFERENCES seniorities(id),
    skills JSONB DEFAULT '[]',                  -- [{name: string, level: basic|beginner|intermediate|advanced|expert}]
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Clients & Projects

```sql
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    is_approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES clients(id),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE project_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id),
    user_id UUID NOT NULL REFERENCES users(id),
    role_in_project VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(project_id, user_id)
);
```

### Time Tracking

```sql
CREATE TABLE time_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    project_id UUID NOT NULL REFERENCES projects(id),
    date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',       -- pending, approved, rejected
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE time_entry_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    time_entry_id UUID NOT NULL REFERENCES time_entries(id),
    hours DECIMAL(5,2) NOT NULL,
    task_description TEXT NOT NULL,
    notes TEXT,
    is_happy BOOLEAN,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Key Design Decisions

- **Skills as JSONB**: Array dentro de profile. Cada skill tiene name + level enum. 5 niveles: basic, beginner, intermediate, advanced, expert. Suficientemente estructurado para búsqueda sin necesitar tabla separada.
- **Time entries split**: `time_entries` = cabecera día-proyecto-usuario. `time_entry_items` = tareas individuales. Permite multiples entradas por día sin duplicar datos de cabecera.
- **Approval flow**: `time_entries.status` + `approved_by` + `approved_at`. Manager aprueba/rechaza. Admin puede override.
- **Soft reference lookups**: Regions, locations, fields, seniorities como tablas aparte para consistencia. Admin gestiona CRUD, con `is_approved` para control.
- **RBAC granular**: role_permissions M:M. Cada permiso combina resource + action. Permite definir exactamente qué puede hacer cada rol.

---

## 3. Authentication & Authorization

### Auth Flow

1. User sends `POST /api/auth/login` with email + password
2. Server validates credentials, returns JWT access token (15min) + refresh token (7d)
3. Frontend stores tokens: access token in memory (NgRx store), refresh token in httpOnly cookie
4. JWT interceptor attaches `Authorization: Bearer <token>` to all requests
5. On 401, interceptor tries refresh; if refresh fails, redirect to login
6. Backend middleware: `authenticate` (verifies JWT) → `authorize(resource, action)` (checks role_permissions)

### RBAC Default Permissions

| Resource | Action | Admin | Manager | Employee |
|----------|--------|-------|---------|----------|
| users | create/read/update/delete | ✓ | read only | read self |
| profiles | create/read/update/delete | all | all | self |
| projects | create/read/update/delete | all | create+own | read assigned |
| time_entries | create/read/update/delete/approve | all | all | self CRUD |
| time_entries | approve | ✓ | ✓ | - |
| reports | create/read | ✓ | ✓ | self |
| admin/* | all | ✓ | - | - |

---

## 4. API Endpoints

### Auth
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`

### Users & Profiles
- `GET /api/users` — list (Admin/Manager)
- `GET /api/users/:id` — detail with profile
- `PATCH /api/users/:id` — update user
- `PATCH /api/users/:id/profile` — update profile
- `GET /api/employees` — directory (all roles, filtered by permissions)

### Lookups (Admin)
- `CRUD /api/regions`
- `CRUD /api/locations`
- `CRUD /api/fields`
- `CRUD /api/seniorities`
- `CRUD /api/clients`

### Projects
- `CRUD /api/projects`
- `GET /api/projects/:id/members`
- `POST /api/projects/:id/members`
- `DELETE /api/projects/:id/members/:userId`

### Time Tracking
- `GET /api/time-entries` — list with filters (user, project, date range, status)
- `POST /api/time-entries` — create day entry with items
- `PATCH /api/time-entries/:id` — update
- `POST /api/time-entries/:id/approve` — Manager/Admin
- `POST /api/time-entries/:id/reject` — Manager/Admin
- `GET /api/time-entries/:id/items`
- `POST /api/time-entries/:id/items`
- `PATCH /api/time-entries/:id/items/:itemId`
- `DELETE /api/time-entries/:id/items/:itemId`

### Reports
- `GET /api/reports/hours` — aggregated by user/project/date range
- `GET /api/reports/projects` — project progress summary

---

## 5. Frontend Routing & Components

```
/login                          → AuthModule
/dashboard                      → DashboardModule
/employees                      → EmployeesModule (list + directory)
/employees/:id                  → Employee detail/profile view
/employees/:id/edit             → Edit profile (self) or any (admin)
/projects                       → ProjectsModule (list)
/projects/new                   → Create project
/projects/:id                   → Project detail + members + time
/time-tracking                  → TimeTrackingModule
/time-tracking/new              → New day entry
/time-tracking/pending          → Pending approvals (Manager/Admin)
/admin/regions                  → AdminModule
/admin/locations
/admin/fields
/admin/seniorities
/admin/clients
/admin/roles
/admin/permissions
/reports                        → ReportsModule
```

### Component Patterns

- **Container/Presentational**: Feature modules have container components (connected to NgRx store) and presentational components (pure inputs/outputs)
- **Shared DataTable**: Reusable table with sorting, filtering, pagination. Used across all list views.
- **StarsRating**: Display/input component for skill levels. Shows 1-5 stars mapped to enum.
- **ConfirmDialog**: Reusable action confirmation before destructive operations.

### Dark Theme

- Background: `#0f172a` (slate-900)
- Surface: `#1e293b` (slate-800)
- Card: `#334155` (slate-700)
- Accent primary: `#06b6d4` (cyan-500)
- Accent hover: `#22d3ee` (cyan-400)
- Text primary: `#f8fafc` (slate-50)
- Text secondary: `#94a3b8` (slate-400)
- Success: `#10b981` (emerald-500)
- Warning: `#f59e0b` (amber-500)
- Error: `#ef4444` (red-500)

---

## 6. Deployment

```yaml
# docker-compose.yml
services:
  frontend:    # Nginx + Angular build
    build: ./frontend
    ports: ["80:80"]
    depends_on: [backend]

  backend:     # Express API
    build: ./backend
    ports: ["3000:3000"]
    env_file: .env
    depends_on: [db]

  db:          # PostgreSQL 16
    image: postgres:16-alpine
    volumes: [pgdata:/var/lib/postgresql/data]
    env_file: .env
```

---

## 7. Error Handling & Validation

### Backend
- **Validation**: Zod schemas at controller layer. Returns 422 with structured errors.
- **Error middleware**: Global Express error handler. Catches domain errors, validation errors, unexpected errors.
- **Domain errors**: Custom error classes (NotFoundError, UnauthorizedError, ForbiddenError, ValidationError).
- **HTTP mapping**: Domain errors → appropriate HTTP status codes in presentation layer.

### Frontend
- **Error interceptor**: Catches HTTP errors, shows snackbar notifications, handles 401 refresh flow.
- **Form validation**: Reactive forms with Angular validators. Async validators for unique email check.
- **Optimistic updates**: NgRx effects with rollback on failure for non-critical operations.

---

## 8. Testing Strategy

### Backend
- **Unit tests**: Jest. Test domain entities, use cases, value objects in isolation. Mock repositories.
- **Integration tests**: Test repositories against test PostgreSQL. Test API endpoints with supertest.
- **Coverage target**: 80%+ on domain + application layers.

### Frontend
- **Unit tests**: Jasmine + Karma. Test components, services, NgRx reducers/effects.
- **Component tests**: Test presentational components with rendered output.
- **Store tests**: Test reducers (pure functions) and effects (with marble diagrams).
- **Coverage target**: 70%+ for features, 90%+ for core + shared.

---

## Out of Scope (v1)

- Real-time notifications (WebSockets)
- File uploads (avatars via URL for now)
- SSO / OAuth providers
- Mobile app
- Timesheet auto-approval rules
- Calendar integration
