# Digital Complaint Management & Grievance Portal

A full-stack web application for managing complaints and grievances, built with Angular 16+ (frontend) and Node.js + TypeScript + Express + MySQL (backend).

## Quick Start

For detailed setup instructions, see **[docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md)**

### Backend Setup
```bash
cd server
npm install
# Configure .env file (see docs/SETUP_GUIDE.md)
npm run dev
```

### Frontend Setup
```bash
npm install
npm start
```

## Documentation

All project documentation is available in the **[docs/](docs/)** folder:

- **[SETUP_GUIDE.md](docs/SETUP_GUIDE.md)** - Complete setup instructions
- **[BACKEND_API_DOCUMENTATION.md](docs/BACKEND_API_DOCUMENTATION.md)** - API endpoint documentation
- **[PROJECT_SUMMARY.md](docs/PROJECT_SUMMARY.md)** - Project overview and features
- **[REQUIREMENTS_CHECKLIST.md](docs/REQUIREMENTS_CHECKLIST.md)** - Requirements fulfillment checklist

---

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.0.2.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
