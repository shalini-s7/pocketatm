# 💳 PocketATM — Virtual ATM Card Platform

> Transform your mobile phone into a virtual ATM card. Deposit and withdraw cash at ATM machines — no physical card required.

---

## 🏦 Overview

PocketATM is a full-stack banking platform that enables **cardless ATM transactions** using QR codes and NFC technology. Built on a secure microservices architecture with a working web frontend, Java Spring Boot backend, and a fully containerized infrastructure stack.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 🔲 Virtual ATM Card | Mobile phone acts as ATM card via QR / NFC |
| 💸 Cardless Transactions | Deposit & withdraw without a physical card |
| 🔐 HMAC-Signed QR Codes | Time-limited, cryptographically secure tokens |
| 🔒 PIN Encryption | HSM-based AES-256 and 3DES encryption |
| 📡 ISO 8583 Integration | Standard banking protocol for ATM communication |
| ⚡ Real-time Processing | Instant transaction authorization and settlement |
| 🛡️ Fraud Detection | ML-based anomaly detection + Drools rule engine |
| ✅ PCI-DSS Compliant | Level 1 compliance for payment card security |
| 📋 RBI Guidelines | Compliant with Reserve Bank of India regulations |

---

## 🗂️ Project Structure

```
PocketATM/
├── backend/
│   ├── api-gateway/                  # Spring Cloud Gateway (port 8080)
│   ├── common/
│   │   ├── dto/                      # Shared Data Transfer Objects
│   │   ├── security/                 # Shared security utilities
│   │   └── utils/                    # Common utility classes
│   ├── services/
│   │   ├── user-service/             # Auth, KYC          (port 8081)
│   │   ├── account-service/          # Bank accounts      (port 8082)
│   │   ├── card-service/             # Virtual card, QR   (port 8083)
│   │   ├── transaction-service/      # Deposits/Withdrawals(port 8084)
│   │   ├── notification-service/     # SMS, email, push   (port 8085)
│   │   └── fraud-detection-service/  # ML fraud detection (port 8086)
│   └── pom.xml
├── frontend/
│   ├── vanilla-web/                  # ✅ Working web frontend (HTML/CSS/JS)
│   │   ├── splash.html               # Splash / loading screen
│   │   ├── login.html                # Login & registration
│   │   ├── index.html                # Main dashboard
│   │   ├── app.js                    # Core application logic
│   │   ├── style.css                 # Main stylesheet
│   │   ├── rewards.css               # Rewards section styles
│   │   └── sections.css              # Section-specific styles
│   └── web-app/                      # Angular web app (in progress)
├── infrastructure/
│   ├── docker/
│   │   ├── docker-compose.yml        # Full infrastructure stack
│   │   ├── prometheus/               # Metrics config
│   │   ├── grafana/                  # Dashboards
│   │   ├── logstash/                 # Log pipeline config
│   │   └── init-scripts/             # DB initialization SQL
│   ├── kubernetes/                   # K8s manifests (planned)
│   └── jenkins/                      # CI/CD pipelines (planned)
└── docs/
    └── architecture/
        └── SYSTEM_ARCHITECTURE.md
```

---

## 🚀 Getting Started

### Prerequisites

| Tool | Version | Check |
|---|---|---|
| Java JDK | 21+ | `java -version` |
| Maven | 3.9+ | `mvn -version` |
| Node.js & npm | 20+ | `node -v` |
| Docker Desktop | 24+ | `docker --version` |
| Git | latest | `git --version` |

---

### Option 1 — Frontend Only (No Docker Needed)

Open directly in your browser — no setup required:

```
frontend/vanilla-web/splash.html
```

**Flow:** `splash.html` → `login.html` → `index.html` (dashboard)

---

### Option 2 — Full Stack with Docker

**1. Start all infrastructure services**
```bash
cd infrastructure/docker
docker-compose up -d
```

**2. Build backend**
```bash
cd backend
mvn clean install -DskipTests
```

**3. Start API Gateway**
```bash
cd backend/api-gateway
mvn spring-boot:run
```

**4. Start microservices** *(each in a separate terminal)*
```bash
cd backend/services/user-service             && mvn spring-boot:run
cd backend/services/account-service          && mvn spring-boot:run
cd backend/services/card-service             && mvn spring-boot:run
cd backend/services/transaction-service      && mvn spring-boot:run
cd backend/services/notification-service     && mvn spring-boot:run
cd backend/services/fraud-detection-service  && mvn spring-boot:run
```

---

## 🌐 Service URLs

| Service | URL | Credentials |
|---|---|---|
| API Gateway | http://localhost:8080 | — |
| Swagger UI | http://localhost:8080/swagger-ui.html | — |
| Prometheus | http://localhost:9090 | — |
| Grafana | http://localhost:3000 | admin / admin123 |
| Kibana | http://localhost:5601 | — |
| Kafka UI | http://localhost:8090 | — |
| pgAdmin | http://localhost:5050 | admin@pocketatm.com / admin123 |
| Redis Commander | http://localhost:8081 | — |
| Mongo Express | http://localhost:8082 | admin / admin123 |
| SonarQube | http://localhost:9000 | admin / admin |
| Jaeger (Tracing) | http://localhost:16686 | — |

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────┐
│           Spring Cloud Gateway  (:8080)              │
│      Routing · Rate Limiting · SSL Termination       │
└──────────────────────┬───────────────────────────────┘
                       │
     ┌─────────────────┼─────────────────┐
     │                 │                 │
┌────▼───────┐  ┌──────▼──────┐  ┌──────▼──────────┐
│User Service│  │Card Service │  │Transaction Svc  │
│ Auth + KYC │  │QR · NFC · ID│  │Deposit/Withdraw │
└────────────┘  └─────────────┘  └─────────────────┘
     │                 │                 │
     └─────────────────┼─────────────────┘
                       │
              ┌────────▼────────┐
              │  Apache Kafka   │
              │  Event Stream   │
              └─────────────────┘
```

**Stack Summary**

- **Backend**: Java 21 · Spring Boot 3.2+ · Spring Cloud Gateway
- **Security**: Spring Security · OAuth2 · JWT · AES-256 / 3DES
- **Messaging**: Apache Kafka 3.6+
- **Databases**: PostgreSQL 16 · Redis 7 · MongoDB 6
- **Frontend**: Vanilla HTML/CSS/JS · Angular 17+
- **Infra**: Docker · Kubernetes · Jenkins
- **Monitoring**: Prometheus · Grafana · ELK Stack · Jaeger
- **Standards**: ISO 8583 · PCI-DSS Level 1 · RBI Guidelines

---

## 🔧 Environment Configuration

Create a `.env` file in the project root:

```env
# Database
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=pocketatm
POSTGRES_USER=pocketatm_user
POSTGRES_PASSWORD=pocketatm_pass_2026

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=redis_pass_2026

# MongoDB
MONGO_HOST=localhost
MONGO_PORT=27017
MONGO_USER=mongo_admin
MONGO_PASSWORD=mongo_pass_2026

# Kafka
KAFKA_BOOTSTRAP_SERVERS=localhost:9093

# JWT
JWT_SECRET=pocketatm-super-secret-key-change-in-production-2026
JWT_EXPIRATION=86400000
```

> ⚠️ Never commit `.env` to version control — it is listed in `.gitignore`.

---

## 🧪 Testing

```bash
# Unit tests
cd backend && mvn test

# Integration tests
cd backend && mvn verify

# Angular tests
cd frontend/web-app && npm test
```

---

## 🛠️ Troubleshooting

**Port already in use (Windows)**
```powershell
netstat -ano | findstr :8080
taskkill /PID <PID> /F
```

**Docker services not starting**
```bash
docker-compose down -v
docker-compose up -d
```

**Maven build failure**
```bash
mvn clean install -U -DskipTests
```

---

## 📚 Documentation

- [System Architecture](docs/architecture/SYSTEM_ARCHITECTURE.md)
- [API Reference](http://localhost:8080/swagger-ui.html) *(when running locally)*

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

**Built with ❤️ by the PocketATM Team**
