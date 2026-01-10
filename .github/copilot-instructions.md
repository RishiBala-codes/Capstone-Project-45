# Copilot Instructions - Matrimorphosis Complaint Management Portal

## Project Overview
This is a full-stack complaint management system with Angular 21 frontend, Node.js/Express backend, and MySQL database. Users submit complaints, staff members process them, and admins manage analytics.

## Architecture

### Three-Tier Structure
- **Frontend** (`src/app/`): Angular components, services, routing
- **Backend** (`server/src/`): Express API routes, middleware, database
- **Database** (`server/src/config/`): MySQL pool with init scripts

## Frontend Conventions (Angular 21)

### Service Pattern
All API communication flows through services (e.g., `complaints.service.ts`, `auth.service.ts`):
- Use `@Injectable({ providedIn: 'root' })` for singleton services
- Inject `HttpClient` for API calls
- Return `Observable` types from HTTP methods
- Services handle tap/map/catchError patterns with RxJS

### Component Structure
Components use:
- `signal()` for reactive state management (Angular 21+)
- `@Component` with `imports: []` for lazy-loaded dependencies
- `ChangeDetectionStrategy.OnPush` for performance
- Form validation with `ReactiveFormsModule` and `FormBuilder`

**Example**: `complaint-details.component.ts` uses signals for form state, FormBuilder for validation, and injects services.

### Routing Guards
- `authGuard`: Checks for token in localStorage
- `roleGuard`: Verifies user role (admin/staff/user)
- Protected routes wrap children with `canActivate` guards

### Authentication Flow
- `auth.interceptor.ts` auto-attaches `Authorization: Bearer {token}` header
- Token stored in localStorage after login/register
- `AuthService.getRole()` extracts role from JWT token
- HTTP error responses trigger re-login redirect

## Backend Conventions (Express + TypeScript)

### Middleware Stack (in `index.ts`)
```
Express → CORS → JSON Parser → Routes → Error Handler
```

### Route Protection Pattern
Every protected route uses:
```typescript
router.method('/path', authenticate, authorize('admin', 'user'), handler)
```
- `authenticate` middleware validates JWT token and attaches `req.user`
- `authorize` middleware checks user roles

### Query Patterns
Queries in route handlers use role-based filtering:
```typescript
if (req.user?.role === 'admin' || req.user?.role === 'staff') {
  // Return all complaints
} else {
  // Filter WHERE user_id = req.user.id
}
```

### Error Handling
- Use custom `AppError` class for operational errors
- `errorHandler` middleware catches all errors and formats JSON responses
- Status codes: 400 (validation), 401 (auth), 403 (permission), 500 (server)

### Validation
- `validation.ts` defines schema validators using `express-validator`
- Apply validators in route: `validate(complaintValidation)` middleware
- Returns 400 with error details if validation fails

## Database Design

### Key Tables
- `users` (id, email, password_hash, name, role)
- `complaints` (id, user_id, title, description, category, priority, status, staff_id)
- `feedback` (id, complaint_id, rating, feedback_text)

### User Roles
- `user`: Submit and track complaints
- `staff`: View/update assigned complaints and statuses
- `admin`: View all complaints, assign staff, access analytics

**Note**: Always filter queries by user_id for regular users; staff/admin see all complaints.

## Critical Workflows

### Running Locally
```bash
# Frontend (port 4200)
npm start

# Backend (port 3000, requires separate terminal)
cd server && npm run dev

# Database setup
mysql -u root complaint_management < server/src/config/db-init.sql
```

### Build Process
- Frontend: `npm run build` → Angular CLI outputs to dist/
- Backend: `npm run build` in server/ → TypeScript compiles to dist/

### Key Files to Edit
- **New routes**: `server/src/routes/*.routes.ts` (follow pattern: authenticate → authorize → validate → handler)
- **New components**: Create folder in `src/app/{feature}/`, use standalone components with imports
- **Database changes**: Update `server/src/config/db-init.sql` and apply migrations

## Integration Points

### Frontend-Backend Communication
1. Component calls service method (e.g., `complaintsService.submitComplaint()`)
2. Service makes HTTP POST to `http://localhost:3000/api/complaints`
3. `auth.interceptor.ts` adds token header
4. Backend middleware validates token → checks role → validates input → queries database
5. Service returns Observable; component subscribes and updates signals

### Data Flow Example
- User submits complaint form → `complaint-details.component.ts` calls `complaintsService.submitComplaint(formData)`
- Service POSTs to `/api/complaints` with Authorization header
- Backend `complaints.routes.ts` POST handler inserts row with `user_id` from token
- Database returns inserted complaint with id → service returns Observable → component shows success/error

## Development Patterns

### API Call Pattern
```typescript
// Frontend service
method(): Observable<Type> {
  return this.http.post<Type>(`${this.apiUrl}/path`, data).pipe(
    tap(response => console.log('Success')),
    catchError(error => throwError(() => error))
  );
}

// Component
private service = inject(MyService);
this.service.method().subscribe(result => this.state.set(result));
```

### Backend Route Pattern
```typescript
router.post('/', authenticate, authorize('user', 'admin'),
  validate(myValidation),
  async (req, res, next) => {
    try {
      // req.user contains {id, email, role}
      const result = await pool.query('INSERT...', [req.user.id, ...]);
      res.json(result);
    } catch (error) {
      next(error); // Passes to errorHandler
    }
  }
);
```

## Type System
- Frontend uses `any` in many places (add types gradually using `ComplaintType`, `UserType` interfaces)
- Backend has `JwtPayload`, `ComplaintCreateRequest` types in `server/src/types/index.ts`
- Add new types there for complex operations

## Common Pitfalls
1. **Forget auth interceptor**: Ensure `AuthService.getToken()` returns token before API calls
2. **Missing role checks**: Always validate user role in backend; frontend guards aren't sufficient
3. **Hardcoded localhost**: Use environment variables for API URL (already in services)
4. **Database connection**: Pool must be imported from `config/database.ts`; reuse pool instance
5. **Token expiry**: Frontend doesn't refresh tokens; handle 401s with re-login flow

## File Organization by Feature
- `complaints/`: complaint submission, list, details, feedback, routing
- `admin/`: admin dashboard, analytics
- `staff/`: staff dashboard, assignment views
- `auth/`: login, register, token management
- `interceptors/`: auth token injection
- `guards/`: auth and role protection

## When Adding Features
1. **Backend first**: Create route → validation → database query
2. **Service layer**: Add method to frontend service that calls route
3. **Component**: Subscribe to service, manage state with signals
4. **Routing**: Update app.routes.ts or feature-specific routes.ts
5. **Guards**: Apply authGuard and roleGuard to protected routes
