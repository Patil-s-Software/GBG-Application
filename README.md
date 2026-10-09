# GBG Application

GBG is a collaborative financial management app built to help friend groups manage shared expenses, track balances, and settle dues without confusion.

It consists of:
- Backend: Java Spring Boot REST API
- Frontend: React.js SPA
- Database: MySQL

## Features
- Group management for trips, apartments, and shared events
- Expense tracking with equal, percentage, and custom splits
- Dashboard with category-wise spending insights
- Smart settlement calculations for who owes whom
- Secure authentication and authorization
- Email OTP / invitation support

## Tech Stack
- Java 17
- Spring Boot 3.3.5
- Spring Security + JWT
- Spring Data JPA + Hibernate
- MySQL
- React 19
- Bootstrap + Recharts
- Maven

## Prerequisites
Before starting, make sure you have installed:
- JDK 17+
- Maven (or use the included Maven wrapper in backend)
- Node.js 18+
- npm
- MySQL 8+
- Git

## Project Structure
```bash
GBG-Application/
├── backend/
│   ├── src/main/java
│   ├── src/main/resources
│   ├── pom.xml
│   ├── mvnw
│   └── dockerfile
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env
├── README.md
└── .gitignore
```

## First-Time Setup

### 1) Clone the repository
```bash
git clone https://github.com/Patil-s-Software/GBG-Application.git
cd GBG-Application
```

### 2) Create a MySQL database
Open MySQL and create a database for the app:
```sql
CREATE DATABASE gbg_db;
```

You can use any database name you like, but keep it consistent with the configuration file you create later.

### 3) Configure backend environment
Inside the backend resources folder, create a local profile file from the example:
```bash
cd backend/src/main/resources
cp application-dev-example.properties application-dev.properties
```

Then update `application-dev.properties` with your local values:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/gbg_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=your_db_username
spring.datasource.password=your_db_password

jwt.secret=your-local-jwt-secret-min-32-chars

sendgrid.api-key=your-sendgrid-key
sendgrid.from-email=your-email@example.com
```

Note: the app is configured with `spring.profiles.active=dev` in `backend/src/main/resources/application.properties`, so Spring will load `application-dev.properties` during local development.

### 4) Configure frontend base URL
The frontend uses a local API base URL in `frontend/.env`.

Open `frontend/.env` and confirm:
```env
REACT_APP_BASE_URL=http://localhost:8080
```

If you want to change the backend URL, update this value accordingly.

### 5) Install dependencies
Backend:
```bash
cd backend
./mvnw install
```

Frontend:
```bash
cd ../frontend
npm install
```

### 6) Run the application
Start the backend:
```bash
cd backend
./mvnw spring-boot:run
```

The backend should run on:
- http://localhost:8080

Swagger UI is available at:
- http://localhost:8080/swagger-ui/index.html

Start the frontend in another terminal:
```bash
cd frontend
npm start
```

The frontend should run on:
- http://localhost:3000

## Useful Commands

Backend build:
```bash
cd backend
./mvnw clean package
```

Run backend tests:
```bash
cd backend
./mvnw test
```

Frontend production build:
```bash
cd frontend
npm run build
```

## Notes
- If you are using a different database name or credentials, update the values in `backend/src/main/resources/application-dev.properties`.
- If the app fails to start due to database connectivity, make sure MySQL is running and the database/user credentials match your local setup.
- For production deployment, the project also includes `application-prod.properties` using environment variables such as `SPRING_DATASOURCE_URL`, `JWT_SECRET`, and `SENDGRID_API_KEY`.

## Contributing
Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## License
This project is currently under active development and may not have a formal public license yet.


