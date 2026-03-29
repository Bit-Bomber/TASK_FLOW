# TaskFlow API — Scalable REST API with Auth & RBAC

A production-ready full-stack application featuring a **Spring Boot** backend with JWT authentication, role-based access control, and a **React** frontend.

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Backend   | Java 17, Spring Boot 3.2, Spring Security |
| Database  | MySQL 8.x + Spring Data JPA / Hibernate |
| Auth      | JWT (io.jsonwebtoken 0.12)          |
| Docs      | SpringDoc OpenAPI 3 (Swagger UI)    |
| Frontend  | React 18, React Router 6, Axios, Tailwind CSS |

---

## Project Structure

```
taskflow/
├── backend/
│   └── src/main/java/com/taskflow/
│       ├── TaskFlowApplication.java     # Entry point
│       ├── config/
│       │   ├── SecurityConfig.java      # Spring Security + CORS
│       │   ├── OpenApiConfig.java       # Swagger / OpenAPI
│       │   └── DataInitializer.java     # Seeds roles on startup
│       ├── controller/
│       │   ├── AuthController.java      # POST /v1/auth/register, /login
│       │   ├── TaskController.java      # CRUD /v1/tasks
│       │   └── AdminController.java     # GET /v1/admin/users, tasks
│       ├── service/
│       │   ├── AuthService.java
│       │   ├── TaskService.java
│       │   └── UserService.java
│       ├── entity/
│       │   ├── User.java
│       │   ├── Role.java
│       │   └── Task.java
│       ├── repository/
│       │   ├── UserRepository.java
│       │   ├── RoleRepository.java
│       │   └── TaskRepository.java
│       ├── security/
│       │   ├── JwtAuthenticationFilter.java
│       │   ├── JwtAuthEntryPoint.java
│       │   ├── UserDetailsImpl.java
│       │   └── UserDetailsServiceImpl.java
│       ├── dto/
│       │   ├── request/  (LoginRequest, RegisterRequest, TaskRequest)
│       │   └── response/ (ApiResponse, AuthResponse, TaskResponse, UserResponse, PagedResponse)
│       ├── exception/
│       │   ├── GlobalExceptionHandler.java
│       │   ├── ResourceNotFoundException.java
│       │   ├── BadRequestException.java
│       │   └── AccessDeniedException.java
│       └── util/
│           └── JwtUtils.java
│
└── frontend/
    └── src/
        ├── App.jsx                      # Routes
        ├── main.jsx                     # React entry
        ├── context/AuthContext.jsx      # Auth state + JWT storage
        ├── services/api.js              # Axios instance + all API calls
        ├── components/
        │   ├── Layout.jsx               # Sidebar + nav
        │   ├── TaskCard.jsx
        │   └── TaskModal.jsx            # Create/edit dialog
        └── pages/
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── DashboardPage.jsx
            ├── TasksPage.jsx
            └── AdminPage.jsx
```

---

## Setup & Run

### Prerequisites
- Java 17+
- Maven 3.8+
- MySQL 8.x running locally
- Node.js 18+ & npm

### 1. Database

```sql
CREATE DATABASE taskflow_db;
```

### 2. Backend

```bash
cd backend

# Edit database credentials in:
# src/main/resources/application.properties
# → spring.datasource.username
# → spring.datasource.password

mvn clean install
mvn spring-boot:run
```

The app starts on **http://localhost:8080/api**  
Swagger UI: **http://localhost:8080/api/swagger-ui.html**

> Roles (`ROLE_USER`, `ROLE_ADMIN`) are auto-seeded on first startup.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Opens at **http://localhost:3000**

---

## API Endpoints

### Authentication (`/api/v1/auth`) — Public

| Method | Endpoint           | Description       |
|--------|--------------------|-------------------|
| POST   | `/register`        | Create new user   |
| POST   | `/login`           | Login, get JWT    |

### Tasks (`/api/v1/tasks`) — Authenticated

| Method | Endpoint        | Description                     |
|--------|-----------------|---------------------------------|
| POST   | `/`             | Create task                     |
| GET    | `/`             | Get my tasks (paginated, filtered) |
| GET    | `/{id}`         | Get single task                 |
| PUT    | `/{id}`         | Update task                     |
| DELETE | `/{id}`         | Delete task                     |
| GET    | `/stats`        | My task statistics              |

**Query params for GET /tasks:** `page`, `size`, `sortBy`, `direction`, `status`, `priority`, `search`

### Admin (`/api/v1/admin`) — ROLE_ADMIN only

| Method | Endpoint                       | Description            |
|--------|--------------------------------|------------------------|
| GET    | `/users`                       | All users (paginated)  |
| GET    | `/users/{id}`                  | Get user               |
| PATCH  | `/users/{id}/toggle-status`    | Activate/deactivate    |
| DELETE | `/users/{id}`                  | Delete user            |
| GET    | `/tasks`                       | All tasks (paginated)  |

---

## Creating an Admin User

Register normally, then update the role directly in MySQL:

```sql
-- Find the user
SELECT id FROM users WHERE username = 'yourusername';

-- Get admin role id
SELECT id FROM roles WHERE name = 'ROLE_ADMIN';

-- Assign
INSERT INTO user_roles (user_id, role_id) VALUES (<user_id>, <admin_role_id>);
```

---

## Security Practices

- **BCrypt** password hashing (strength 10)
- **JWT** tokens signed with HMAC-SHA256; separate access & refresh tokens
- **Stateless** sessions — no server-side sessions
- **Role-based** method security (`@PreAuthorize`)
- **CORS** configured for frontend origin
- **Input validation** via Jakarta Bean Validation (`@Valid`)
- **Global exception handler** — consistent JSON error responses

---

## Scalability Notes

### Horizontal Scaling
- **Stateless JWT auth** — any instance can validate tokens; no sticky sessions needed
- **Dockerize** each service (Dockerfile below) and scale behind a load balancer (Nginx / AWS ALB)

### Caching (Redis — optional next step)
```java
@Cacheable("tasks")
public PagedResponse<TaskResponse> getMyTasks(...) { ... }
```
Add `spring-boot-starter-data-redis` and annotate hot read paths.

### Microservices Path
- Split into `auth-service`, `task-service`, `user-service`
- API Gateway (Spring Cloud Gateway) for routing
- Service discovery via Consul or Kubernetes

### Database
- Add **read replicas** and route reads to replica datasource
- Use **connection pooling** (HikariCP — already bundled)
- Add **database indexes** on `tasks.user_id`, `tasks.status`

---

## Docker (Optional)

```dockerfile
# backend/Dockerfile
FROM eclipse-temurin:17-jre-alpine
COPY target/taskflow-api-1.0.0.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app.jar"]
```

```yaml
# docker-compose.yml
version: '3.8'
services:
  mysql:
    image: mysql:8
    environment:
      MYSQL_DATABASE: taskflow_db
      MYSQL_ROOT_PASSWORD: password
    ports: ["3306:3306"]

  backend:
    build: ./backend
    ports: ["8080:8080"]
    environment:
      SPRING_DATASOURCE_URL: jdbc:mysql://mysql:3306/taskflow_db
      SPRING_DATASOURCE_PASSWORD: password
    depends_on: [mysql]

  frontend:
    build: ./frontend
    ports: ["3000:80"]
    depends_on: [backend]
```
