# SECURE TASK MANAGER APPLICATION WITH AUDIT LOGGING

## Table of Contents

1. [Project Overview](#project-overview)
2. [Setup Instructions](#setup-instructions)
3. [Architecture Overview](#architecture-overview)
4. [Data Model Explanation](#data-model-explanation)
5. [Access Control Implementation](#access-control-implementation)
6. [API Documentation](#api-documentation)
7. [Future Considerations](#future-considerations)

---

## Project Overview

The **Task Manager** is a multi-organization system built with **NestJS**, **TypeORM**, and **Angular** frontend. It supports:

* CRUD operations for tasks
* **Audit logging** of all task actions (create, read, update, delete)
* Role-based access control (RBAC)
* Multi-organization support

Audit logs allow tracking **who performed what action** on which task and when, ensuring compliance and accountability.

---

## Setup Instructions

### Prerequisites

* Node.js >= 20
* npm >= 9
* SQLite or PostgreSQL database
* NX CLI

### Backend Setup

1. Navigate to backend:

```bash
cd apps/api
```

2. Install dependencies:

```bash
npm install
```

3. Create `.env` file with the following variables:

```dotenv
# JWT
JWT_SECRET=<jwt_secret>
JWT_EXPIRATION=3600s
```

5. Start backend server:

```bash
npx nx serve api
```

### Frontend Setup

1. Navigate to frontend:

```bash
cd apps/dashboard
```

2. Install dependencies:

```bash
npm install
```

3. Start frontend:

```bash
npx nx serve dashboard
```

Backend API will run at `http://localhost:3000/api`, frontend at `http://localhost:4200`.

---

## Architecture Overview

### NX Monorepo Layout

```
/apps
  /api        --> NestJS backend
  /dashboard  --> Angular frontend
/libs
  /auth       --> JWT, RBAC logic, and decorators
  /data       --> Shared interfaces, DTOs, enums
```

**Rationale:**

* Modular development with reusable shared libraries
* Shared TypeScript interfaces prevent duplication between backend and frontend
* Centralized RBAC and DTO definitions for consistency

---

## Data Model Explanation

### Entities

#### **User**

* `id`, `email`, `password` (hashed), `role`, `organizationId`, `createdAt`
* Relations: belongs to **Organization**, has many **AuditLogs**

#### **Organization**

* `id`, `name`
* Relations: has many **Users**, has many **Tasks**, has many **AuditLogs**

#### **Task**

* `id`, `title`, `description`, `status` (`PENDING` by default), `category` (`WORK` by default), `ownerId`, `organizationId`, `createdAt`, `updatedAt`
* Relations: belongs to **User** (owner), belongs to **Organization**, has many **AuditLogs**

#### **AuditLog**

* `id`, `action` (enum `AuditAction`), `metadata` (optional JSON), `userId`, `taskId`, `organizationId`, `createdAt`
* Relations: belongs to **User**, belongs to **Task**, belongs to **Organization**

### ERD Diagram

<img src="docs/ERD.png" alt="Task Manager ERD" width="800"/>

* Tasks are owned by users within an organization.
* AuditLogs track all task-related actions with references to the actor (User), the Task, and Organization context.

---

## Access Control Implementation

### Roles

* **OWNER** – Full permissions on all tasks in their organization
* **ADMIN** – Can only edit/delete tasks they created
* **VIEWER** – Can read their own tasks

### Permissions (mapped via RBAC)

| Permission    | Description                                  |
| ------------- | -------------------------------------------- |
| TASK_CREATE   | Create tasks                                 |
| TASK_READ     | Read single task                             |
| TASK_READ_ALL | Read all tasks in organization (Owner/Admin) |
| TASK_UPDATE   | Update tasks                                 |
| TASK_DELETE   | Delete tasks                                 |
| AUDIT_READ    | View audit logs                              |

### JWT Integration

* JWT tokens include `userId`, `role`, and `organizationId`
* `JwtAuthGuard` validates token
* `RbacGuard` enforces role-based permissions for each endpoint
* Task access checks consider both **role** and **ownership**

---

## API Documentation

### Task Endpoints

| Method | Endpoint     | Role/Permission Required | Description                       |
| ------ | ------------ | ------------------------ | --------------------------------- |
| POST   | `/tasks`     | TASK_CREATE              | Create a task                     |
| GET    | `/tasks`     | TASK_READ/TASK_READ_ALL  | List tasks (scope varies by role) |
| GET    | `/tasks/:id` | TASK_READ                | Get task by ID                    |
| PUT    | `/tasks/:id` | TASK_UPDATE              | Update task by ID                 |
| DELETE | `/tasks/:id` | TASK_DELETE              | Delete task by ID                 |

**Sample Request – Create Task**

```json
POST /tasks
{
  "title": "Finish Report",
  "description": "Complete Q1 financial report",
  "status": "PENDING",
  "category": "WORK"
}
```

**Sample Response**

```json
{
  "id": "uuid",
  "title": "Finish Report",
  "description": "Complete Q1 financial report",
  "status": "PENDING",
  "category": "WORK",
  "ownerId": "uuid",
  "ownerEmail": "owner@example.com",
  "organizationId": "uuid",
  "createdAt": "2026-01-12T10:00:00Z",
  "updatedAt": "2026-01-12T10:00:00Z"
}
```

### AuditLog Endpoints

| Method | Endpoint     | Role/Permission Required | Description             |
| ------ | ------------ | ------------------------ | ----------------------- |
| GET    | `/audit-log` | AUDIT_READ               | Retrieve all audit logs |

**Sample Response**

```json
[
  {
    "id": "uuid",
    "action": "TASK_CREATED",
    "metadata": { "title": "Finish Report", "status": "PENDING" },
    "user": { "id": "uuid", "email": "owner@example.com" },
    "task": { "id": "uuid", "title": "Finish Report" },
    "organization": { "id": "uuid", "name": "Finance Dept" },
    "createdAt": "2026-01-12T10:00:00Z"
  }
]
```

---

## Future Considerations

1. **Advanced Role Delegation**

   * Temporary or task-specific permissions
   * Delegated ownership for special cases

2. **Production-ready Security**

   * JWT refresh tokens
   * CSRF protection for frontend forms
   * RBAC caching for performance

3. **Scaling Permissions Checks**

   * Use Redis or in-memory cache for permissions
   * Optimize organization-wide task queries
