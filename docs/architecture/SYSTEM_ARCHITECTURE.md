# PocketATM System Architecture

## Overview
PocketATM is a cloud-native, microservices-based platform that enables cardless ATM transactions using mobile devices as virtual ATM cards through QR codes and NFC technology.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           CLIENT LAYER                                   │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                           │
│  ┌──────────────────┐         ┌──────────────────┐                      │
│  │  Angular Web App │         │ React Native App │                      │
│  │  (TypeScript)    │         │  (iOS/Android)   │                      │
│  │  - Dashboard     │         │  - QR Display    │                      │
│  │  - Virtual Card  │         │  - NFC Emulation │                      │
│  │  - Transactions  │         │  - Biometrics    │                      │
│  └────────┬─────────┘         └────────┬─────────┘                      │
│           │                            │                                 │
│           └────────────┬───────────────┘                                 │
│                        │ HTTPS/WSS                                       │
└────────────────────────┼─────────────────────────────────────────────────┘
                         │
┌────────────────────────┼─────────────────────────────────────────────────┐
│                        │         API GATEWAY LAYER                        │
├────────────────────────┼─────────────────────────────────────────────────┤
│                        ▼                                                  │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │           Spring Cloud Gateway (Port 8080)                       │    │
│  │  ┌──────────────────────────────────────────────────────────┐   │    │
│  │  │ • Request Routing        • Rate Limiting (Redis)         │   │    │
│  │  │ • Load Balancing         • Circuit Breaker (Resilience4j)│   │    │
│  │  │ • SSL Termination        • CORS Configuration            │   │    │
│  │  │ • JWT Validation         • Request/Response Logging      │   │    │
│  │  └──────────────────────────────────────────────────────────┘   │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                        │                                                  │
└────────────────────────┼──────────────────────────────────────────────────┘
                         │
┌────────────────────────┼──────────────────────────────────────────────────┐
│                        │      MICROSERVICES LAYER                          │
├────────────────────────┼──────────────────────────────────────────────────┤
│                        │                                                   │
│  ┌────────────────────┴────────────────────────────────────────────┐     │
│  │                                                                   │     │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │     │
│  │  │ User Service │  │Account Service│  │ Card Service │          │     │
│  │  │              │  │               │  │              │          │     │
│  │  │ • Auth/Login │  │ • Bank Link   │  │ • Virtual ID │          │     │
│  │  │ • Register   │  │ • KYC         │  │ • QR Gen     │          │     │
│  │  │ • Profile    │  │ • Validation  │  │ • NFC Token  │          │     │
│  │  │ • JWT        │  │ • S3 Docs     │  │ • HMAC Sign  │          │     │
│  │  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │     │
│  │         │                  │                  │                  │     │
│  │  ┌──────┴──────────────────┴──────────────────┴───────┐         │     │
│  │  │                                                      │         │     │
│  │  │  ┌──────────────────┐  ┌──────────────────────┐   │         │     │
│  │  │  │Transaction Service│  │ Notification Service │   │         │     │
│  │  │  │                   │  │                      │   │         │     │
│  │  │  │ • Deposit         │  │ • SMS (Twilio)       │   │         │     │
│  │  │  │ • Withdrawal      │  │ • Email (SMTP)       │   │         │     │
│  │  │  │ • Balance         │  │ • Push (Firebase)    │   │         │     │
│  │  │  │ • ISO 8583        │  │ • Receipts           │   │         │     │
│  │  │  │ • HSM/EPP         │  │ • Alerts             │   │         │     │
│  │  │  │ • Idempotency     │  │                      │   │         │     │
│  │  │  └─────────┬─────────┘  └──────────┬───────────┘   │         │     │
│  │  │            │                       │               │         │     │
│  │  │  ┌─────────┴───────────────────────┴──────┐        │         │     │
│  │  │  │                                         │        │         │     │
│  │  │  │    Fraud Detection Service              │        │         │     │
│  │  │  │    • Drools Rule Engine                 │        │         │     │
│  │  │  │    • ML Anomaly Detection               │        │         │     │
│  │  │  │    • Velocity Checks                    │        │         │     │
│  │  │  │    • Pattern Analysis                   │        │         │     │
│  │  │  └─────────────────────────────────────────┘        │         │     │
│  │  │                                                      │         │     │
│  │  └──────────────────────────────────────────────────────┘         │     │
│  │                                                                    │     │
│  └────────────────────────────────────────────────────────────────────┘     │
│                                  │                                          │
└──────────────────────────────────┼──────────────────────────────────────────┘
                                   │
┌──────────────────────────────────┼──────────────────────────────────────────┐
│                                  │      EVENT STREAMING LAYER                │
├──────────────────────────────────┼──────────────────────────────────────────┤
│                                  ▼                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    Apache Kafka (Event Bus)                          │   │
│  │  ┌───────────────────────────────────────────────────────────────┐  │   │
│  │  │ Topics:                                                        │  │   │
│  │  │ • user-events          • transaction-events                   │  │   │
│  │  │ • account-events       • notification-events                  │  │   │
│  │  │ • card-events          • fraud-detection-events               │  │   │
│  │  │ • audit-events         • atm-integration-events               │  │   │
│  │  └───────────────────────────────────────────────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                  │                                           │
└──────────────────────────────────┼───────────────────────────────────────────┘
                                   │
┌──────────────────────────────────┼───────────────────────────────────────────┐
│                                  │      DATA PERSISTENCE LAYER                │
├──────────────────────────────────┼───────────────────────────────────────────┤
│                                  ▼                                            │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐          │
│  │  PostgreSQL 16   │  │    Redis 7       │  │   MongoDB 6      │          │
│  │                  │  │                  │  │                  │          │
│  │ • Users          │  │ • Sessions       │  │ • Audit Logs     │          │
│  │ • Accounts       │  │ • OTP Cache      │  │ • Events         │          │
│  │ • Cards          │  │ • Rate Limits    │  │ • Analytics      │          │
│  │ • Transactions   │  │ • Temp Tokens    │  │ • Fraud Data     │          │
│  │ • KYC Data       │  │ • QR Cache       │  │ • ATM Logs       │          │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘          │
│                                                                               │
└───────────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────────┐
│                      EXTERNAL INTEGRATIONS LAYER                               │
├───────────────────────────────────────────────────────────────────────────────┤
│                                                                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │ ATM Machines │  │  Bank Core   │  │     HSM      │  │  UPI/NPCI    │    │
│  │              │  │   System     │  │              │  │   Gateway    │    │
│  │ • QR Scanner │  │ • ISO 8583   │  │ • AES-256    │  │ • UPI Switch │    │
│  │ • NFC Reader │  │ • Account    │  │ • 3DES       │  │ • GPay QR    │    │
│  │ • EPP        │  │ • Balance    │  │ • PIN Verify │  │ • Merchant   │    │
│  │ • Cash Disp. │  │ • Auth       │  │ • Key Mgmt   │  │   Payment    │    │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘    │
│                                                                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   Twilio     │  │   Firebase   │  │   AWS S3     │  │  Email SMTP  │    │
│  │   (SMS)      │  │   (Push)     │  │   (Docs)     │  │   Server     │    │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘    │
│                                                                                │
└────────────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────────────┐
│                    MONITORING & OBSERVABILITY LAYER                             │
├────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Prometheus  │  │   Grafana    │  │     ELK      │  │    Jaeger    │     │
│  │   (Metrics)  │  │ (Dashboards) │  │   (Logs)     │  │   (Tracing)  │     │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────┐
│                         CI/CD & INFRASTRUCTURE LAYER                             │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Jenkins    │  │  SonarQube   │  │    Docker    │  │  Kubernetes  │      │
│  │   (CI/CD)    │  │  (Quality)   │  │ (Containers) │  │   (AWS EKS)  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                                                  │
└──────────────────────────────────────────────────────────────────────────────────┘
```

## Key Components

### 1. API Gateway
- **Technology**: Spring Cloud Gateway
- **Port**: 8080
- **Responsibilities**:
  - Request routing to microservices
  - Rate limiting using Redis
  - Circuit breaker with Resilience4j
  - JWT token validation
  - SSL/TLS termination
  - CORS handling

### 2. Microservices

#### User Service
- Authentication and authorization
- User registration and profile management
- JWT token generation and validation
- Password management

#### Account Service
- Bank account linking
- KYC document management
- Account validation
- Document storage in AWS S3

#### Card Service
- Virtual chip ID generation
- QR code generation with HMAC signing
- NFC token generation
- Time-limited token management

#### Transaction Service
- Deposit and withdrawal processing
- Balance inquiry
- ISO 8583 message handling
- HSM integration for PIN encryption
- EPP communication
- Idempotency key management

#### Notification Service
- SMS notifications via Twilio
- Email notifications
- Push notifications via Firebase
- Transaction receipts
- Real-time alerts

#### Fraud Detection Service
- Drools rule engine
- ML-based anomaly detection
- Velocity checks
- Pattern analysis
- Risk scoring

### 3. Data Layer

#### PostgreSQL 16
- Primary transactional database
- ACID compliance
- Stores: users, accounts, cards, transactions, KYC data

#### Redis 7
- Session management
- OTP caching
- Rate limiting counters
- Temporary token storage
- QR code cache

#### MongoDB 6
- Audit logs
- Event sourcing
- Analytics data
- Fraud detection data
- ATM transaction logs

### 4. Event Streaming
- **Apache Kafka 3.6+**
- Asynchronous communication between services
- Event sourcing
- Real-time data processing

## Security Architecture

### Authentication & Authorization
- OAuth2 + JWT tokens
- Role-based access control (RBAC)
- Multi-factor authentication (MFA)
- Biometric authentication (mobile)

### Encryption
- **In Transit**: TLS 1.3
- **At Rest**: AES-256
- **PIN Encryption**: HSM-based 3DES
- **QR Codes**: HMAC-SHA256 signing

### Compliance
- PCI-DSS Level 1
- RBI Guidelines
- NPCI Standards
- GDPR (for international users)

## Deployment Architecture

### AWS EKS (Kubernetes)
- Auto-scaling pods
- Load balancing
- Service mesh
- Blue-green deployments

### AWS Services
- **RDS**: PostgreSQL
- **ElastiCache**: Redis
- **DocumentDB**: MongoDB
- **MSK**: Managed Kafka
- **S3**: Document storage
- **Secrets Manager**: Credentials
- **CloudWatch**: Monitoring
- **ALB**: Load balancing

## Data Flow

### QR Code Transaction Flow
1. User opens mobile app
2. App requests QR code from Card Service
3. Card Service generates time-limited, HMAC-signed QR
4. User scans QR at ATM
5. ATM sends ISO 8583 message to Transaction Service
6. Transaction Service validates QR, checks balance
7. User enters PIN on EPP
8. HSM validates PIN
9. Transaction authorized/declined
10. Notification sent to user
11. Audit log created

### Deposit Flow
1. User initiates deposit at ATM
2. ATM validates QR code
3. User inserts cash
4. ATM counts and validates cash
5. Transaction Service processes deposit
6. Account balance updated
7. Receipt generated
8. Notification sent

## Monitoring & Observability

### Metrics (Prometheus + Grafana)
- Request rates
- Error rates
- Response times
- Resource utilization
- Business metrics

### Logging (ELK Stack)
- Centralized log aggregation
- Log analysis and search
- Alert generation
- Compliance reporting

### Tracing (Jaeger)
- Distributed request tracing
- Performance bottleneck identification
- Service dependency mapping

## Disaster Recovery

### Backup Strategy
- PostgreSQL: Daily full + hourly incremental
- Redis: AOF + RDB snapshots
- MongoDB: Continuous backup
- S3: Versioning enabled

### High Availability
- Multi-AZ deployment
- Auto-scaling
- Circuit breakers
- Graceful degradation
- Failover mechanisms

## Performance Targets

- **API Response Time**: < 200ms (p95)
- **Transaction Processing**: < 3 seconds
- **QR Code Generation**: < 100ms
- **Availability**: 99.95%
- **Throughput**: 10,000 TPS

## Scalability

- Horizontal scaling of microservices
- Database read replicas
- Redis cluster mode
- Kafka partitioning
- CDN for static assets