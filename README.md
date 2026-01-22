## Reusable Prompts

### UserApp API Prompt
Use this to recreate the backend:

```
Create a Spring Boot microservice “UserApp” on JDK 21 with H2 in-memory DB and full CRUD (create, read by id, list, update, delete).
Base package: com.gcopilotdemo.api
Class suffixes: Cntl (controller), Sve (service), Repo (repository)
Use a POJO entity, DTOs, validation, OpenAPI 3.0 spec file (openapi.yaml), and expose Swagger UI.
Include Spock tests and Jacoco with a 90% coverage gate.

Manual usage steps:
1) cd UserApp
2) mvn spring-boot:run
3) mvn verify
4) mvn jacoco:report
5) If the report path is missing, re-run step 4
6) Open UserApp/target/site/jacoco/index.html
```

### React UI Prompt
Use this to recreate the React UI in react-ui/:

```
Create a React UI (latest) for UserApp CRUD in react-ui/.
Use functional components + hooks, optimized rendering, and an API service layer.
Screens: list users, create, update, delete with error handling.
Tests: React Testing Library + Vitest with 90% coverage gate and HTML report at coverage/index.html.

Manual usage steps:
1) cd react-ui
2) npm run dev
3) npm test
4) Open react-ui/coverage/index.html
```

### Angular UI Prompt
Use this to recreate the Angular UI in angular-ui/:

```
Create an Angular UI (latest) for UserApp CRUD in angular-ui/.
Use standalone components, OnPush, services for API calls, and optimized rendering.
Screens: list users, create, update, delete with error handling.
Tests: Karma-only with 90% coverage gate and HTML report at coverage/index.html.

Manual usage steps:
1) cd angular-ui
2) npm start
3) npm test
4) Open angular-ui/coverage/index.html
```


# UserApp Workspace

This workspace contains three apps:
- UserApp (Spring Boot backend) in UserApp/
- Angular UI in angular-ui/
- React UI in react-ui/


## UserApp (Backend)
**Tech stack**
- Java 21, Spring Boot 3.2.x
- Spring Web, Spring Data JPA, Bean Validation
- H2 in-memory DB
- OpenAPI (springdoc), Swagger UI
- Spock tests + JaCoCo coverage gate (90%)

**Run**
```bash
cd UserApp
mvn spring-boot:run
```

**Test + Coverage**
```bash
cd UserApp
mvn verify
```

Coverage gate: 90% line coverage (JaCoCo check during verify).

**Generate/فتح coverage report manually**
```bash
cd UserApp
mvn jacoco:report
```
If the report path is missing, run the command again.

Open: UserApp/target/site/jacoco/index.html

## Angular UI
**Tech stack**
- Angular (latest), standalone components, OnPush
- Reactive Forms, HttpClient
- Karma + Jasmine tests, 90% coverage gate

**Run**
```bash
cd angular-ui
npm start
```

**Test + Coverage**
```bash
cd angular-ui
npm test
```

Coverage report: angular-ui/coverage/index.html

**Open coverage report manually**
Open: angular-ui/coverage/index.html

## React UI
**Tech stack**
- React (latest) + TypeScript
- Vite
- React Testing Library + Vitest, 90% coverage gate

**Run**
```bash
cd react-ui
npm run dev
```

**Test + Coverage**
```bash
cd react-ui
npm test
```

Coverage report: react-ui/coverage/index.html

**Open coverage report manually**
Open: react-ui/coverage/index.html

