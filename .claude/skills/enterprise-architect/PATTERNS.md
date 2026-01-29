# Enterprise Architecture Patterns Reference

## Cloud-Native Patterns

### Twelve-Factor App Methodology

| Factor | Description | Implementation |
|--------|-------------|----------------|
| 1. Codebase | One codebase, many deploys | Git + branching strategy |
| 2. Dependencies | Explicitly declare and isolate | package.json, requirements.txt |
| 3. Config | Store in environment | Environment variables, secrets manager |
| 4. Backing Services | Treat as attached resources | Connection strings, service URLs |
| 5. Build, Release, Run | Strictly separate stages | CI/CD pipeline |
| 6. Processes | Execute as stateless processes | No sticky sessions, external state |
| 7. Port Binding | Export services via port | Self-contained web server |
| 8. Concurrency | Scale out via process model | Horizontal scaling |
| 9. Disposability | Fast startup, graceful shutdown | Container orchestration |
| 10. Dev/Prod Parity | Keep environments similar | Docker, IaC |
| 11. Logs | Treat as event streams | Structured logging, stdout |
| 12. Admin Processes | Run as one-off processes | Kubernetes Jobs |

### Container Orchestration Patterns

#### Sidecar Pattern
```
┌─────────────────────────────────────┐
│              Pod                     │
│  ┌─────────────┬─────────────────┐  │
│  │   Main      │    Sidecar       │  │
│  │ Container   │   Container      │  │
│  │             │  (Logging/Proxy) │  │
│  └─────────────┴─────────────────┘  │
│         Shared Volume/Network        │
└─────────────────────────────────────┘
```

**Use Cases:**
- Log collection (Fluentd)
- Service mesh proxy (Envoy)
- Configuration sync
- Secrets injection

#### Ambassador Pattern
```
┌─────────────────────────────────────┐
│              Pod                     │
│  ┌─────────────┐  ┌──────────────┐  │
│  │   Main      │  │  Ambassador  │──┼──► External
│  │ Container   │──│  Container   │  │    Service
│  └─────────────┘  └──────────────┘  │
└─────────────────────────────────────┘
```

**Use Cases:**
- Connection pooling
- Circuit breaking
- Protocol translation

#### Init Container Pattern
```
┌─────────────────────────────────────┐
│              Pod                     │
│                                      │
│  ┌─────────────┐                    │
│  │    Init     │ (runs first)       │
│  │ Container 1 │                    │
│  └──────┬──────┘                    │
│         ▼                           │
│  ┌─────────────┐                    │
│  │    Init     │ (runs second)      │
│  │ Container 2 │                    │
│  └──────┬──────┘                    │
│         ▼                           │
│  ┌─────────────┐                    │
│  │    Main     │ (runs after init)  │
│  │ Container   │                    │
│  └─────────────┘                    │
└─────────────────────────────────────┘
```

**Use Cases:**
- Database migrations
- Waiting for dependencies
- Downloading assets
- Security setup

---

## Distributed Systems Patterns

### Circuit Breaker
```
States:
┌─────────────────────────────────────────────────────┐
│                                                     │
│   CLOSED ─────────► OPEN ─────────► HALF-OPEN     │
│      │               │                   │         │
│      │  (failures    │  (timeout)        │         │
│      │   exceed      │                   │         │
│      │   threshold)  │                   │         │
│      │               │                   │         │
│      │               │◄──────────────────┘         │
│      │               │   (test request fails)      │
│      │               │                             │
│      │◄──────────────┴───────────────────          │
│                (test request succeeds)             │
└─────────────────────────────────────────────────────┘
```

**Configuration:**
```javascript
{
  failureThreshold: 5,        // Open after 5 failures
  successThreshold: 3,        // Close after 3 successes
  timeout: 10000,             // Reset after 10 seconds
  monitorInterval: 5000       // Check health every 5s
}
```

### Retry with Exponential Backoff
```
Attempt 1: Immediate
         ↓ (fail)
Attempt 2: Wait 1s + jitter
         ↓ (fail)
Attempt 3: Wait 2s + jitter
         ↓ (fail)
Attempt 4: Wait 4s + jitter
         ↓ (fail)
Attempt 5: Wait 8s + jitter
         ↓ (fail)
Give up or dead letter queue
```

**Best Practices:**
- Always add jitter (random delay)
- Set maximum retry count
- Use idempotent operations only
- Log retry attempts for debugging

### Bulkhead Pattern
```
┌─────────────────────────────────────────────────────┐
│                   Application                        │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐   │
│  │  Thread     │ │  Thread     │ │  Thread     │   │
│  │  Pool A     │ │  Pool B     │ │  Pool C     │   │
│  │  (Service A)│ │ (Service B) │ │ (Service C) │   │
│  │ [10 threads]│ │[10 threads] │ │ [5 threads] │   │
│  └─────────────┘ └─────────────┘ └─────────────┘   │
│                                                     │
│  If Service A is slow, it can only affect its pool │
└─────────────────────────────────────────────────────┘
```

### Saga Pattern (Choreography)
```
Order Created
     │
     ├──► Payment Service ──► Payment Completed
     │         │
     │         └── (fail) ──► Cancel Order
     │
     └──► Inventory Service ──► Items Reserved
               │
               └── (fail) ──► Refund Payment
                              Cancel Order
```

### Saga Pattern (Orchestration)
```
┌───────────────────────────────────────┐
│           Saga Orchestrator            │
│                                        │
│  Step 1: Create Order ─────────────┐  │
│  Step 2: Reserve Inventory ────────┤  │
│  Step 3: Process Payment ──────────┤  │
│  Step 4: Ship Order ───────────────┤  │
│                                    │  │
│  Compensation:                     │  │
│  - Cancel Shipment                 │  │
│  - Refund Payment                  │  │
│  - Release Inventory               │  │
│  - Cancel Order                    │  │
└────────────────────────────────────┘  │
```

### Outbox Pattern
```
┌─────────────────────────────────────────────────────┐
│                    Service                           │
│                                                      │
│  BEGIN TRANSACTION                                   │
│  ┌─────────────────────────────────────────────┐   │
│  │ 1. Write to business table                   │   │
│  │ 2. Write event to outbox table               │   │
│  └─────────────────────────────────────────────┘   │
│  COMMIT                                             │
│                                                      │
│  ┌─────────────────────────────────────────────┐   │
│  │ Background process:                          │   │
│  │ - Poll outbox table                         │   │
│  │ - Publish events to message broker          │   │
│  │ - Mark events as published                  │   │
│  └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

---

## Integration Patterns

### API Versioning Strategies

#### URL Versioning
```
/api/v1/users
/api/v2/users
```
**Pros:** Clear, cacheable
**Cons:** URL pollution

#### Header Versioning
```
GET /api/users
Accept: application/vnd.api+json;version=2
```
**Pros:** Clean URLs
**Cons:** Less visible

#### Query Parameter
```
/api/users?version=2
```
**Pros:** Easy to test
**Cons:** Caching challenges

### Event Schema Evolution

#### Schema Registry Pattern
```
┌──────────────┐    ┌────────────────────┐
│   Producer   │───►│  Schema Registry   │
└──────────────┘    │                    │
                    │  - Version control │
┌──────────────┐    │  - Compatibility   │
│   Consumer   │◄───│  - Validation      │
└──────────────┘    └────────────────────┘
```

**Compatibility Modes:**
- **BACKWARD**: New schema can read old data
- **FORWARD**: Old schema can read new data
- **FULL**: Both directions compatible

### Rate Limiting Algorithms

#### Token Bucket
```
┌─────────────────────────────────────┐
│         Token Bucket                 │
│  ┌─────────────────────────────┐   │
│  │ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○        │   │
│  │   Tokens (max: 100)         │   │
│  └─────────────────────────────┘   │
│                                     │
│  Refill: 10 tokens/second          │
│  Request cost: 1-10 tokens         │
└─────────────────────────────────────┘
```

#### Sliding Window
```
Timeline: [----|----|----|----|----]
          1s   2s   3s   4s   5s

Count requests in sliding 1-minute window
Smoother than fixed windows
```

---

## Data Architecture Patterns

### Data Lake Architecture
```
┌─────────────────────────────────────────────────────┐
│                    Data Lake                         │
│                                                      │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐            │
│  │  Raw    │  │ Curated │  │Analytics│            │
│  │  Zone   │─►│  Zone   │─►│  Zone   │            │
│  │(Bronze) │  │(Silver) │  │ (Gold)  │            │
│  └─────────┘  └─────────┘  └─────────┘            │
│                                                      │
│  Bronze: Raw data, append-only                      │
│  Silver: Cleaned, deduplicated                      │
│  Gold: Business-ready, aggregated                   │
└─────────────────────────────────────────────────────┘
```

### Data Mesh Principles
```
1. Domain Ownership
   └─► Teams own their data as a product

2. Data as a Product
   └─► SLOs, documentation, discoverability

3. Self-Serve Platform
   └─► Infrastructure as a platform

4. Federated Governance
   └─► Global standards, local autonomy
```

### Polyglot Persistence
```
┌─────────────────────────────────────────────────────┐
│                   Application                        │
├──────────┬──────────┬──────────┬───────────────────┤
│  Users   │  Orders  │  Search  │    Sessions       │
│          │          │          │                    │
│ Postgres │  MongoDB │  Elastic │     Redis         │
│ (ACID)   │ (Flex)   │ (Search) │    (Speed)        │
└──────────┴──────────┴──────────┴───────────────────┘
```

---

## Security Patterns

### OAuth 2.0 Flows

#### Authorization Code Flow (Web Apps)
```
┌────────┐                               ┌────────────┐
│  User  │                               │    IdP     │
└───┬────┘                               └─────┬──────┘
    │                                          │
    │  1. Click Login                          │
    ▼                                          │
┌────────┐  2. Redirect to IdP                 │
│  App   │─────────────────────────────────────►
└───┬────┘                                     │
    │                                          │
    │◄─────────────────────────────────────────│
    │  3. User authenticates                   │
    │                                          │
    │  4. Redirect with auth code              │
    │◄─────────────────────────────────────────│
    │                                          │
    │  5. Exchange code for tokens             │
    │─────────────────────────────────────────►│
    │                                          │
    │◄─────────────────────────────────────────│
    │  6. Access + Refresh tokens              │
```

#### Client Credentials Flow (Service-to-Service)
```
┌──────────┐                          ┌────────────┐
│ Service  │  1. client_id + secret   │    IdP     │
│    A     │─────────────────────────►│            │
│          │                          │            │
│          │◄─────────────────────────│            │
│          │  2. Access token         │            │
└──────────┘                          └────────────┘
```

### API Security Checklist
```
Authentication:
□ Use OAuth 2.0 / OIDC
□ Implement token refresh
□ Secure token storage

Authorization:
□ Implement RBAC/ABAC
□ Validate permissions per request
□ Audit access logs

Transport:
□ TLS 1.3 minimum
□ Certificate pinning (mobile)
□ HSTS headers

Input Validation:
□ Validate all inputs
□ Parameterized queries
□ Content-Type validation

Rate Limiting:
□ Per-user limits
□ Per-IP limits
□ Burst protection

Logging:
□ Audit sensitive operations
□ No PII in logs
□ Immutable audit trail
```

---

## Performance Patterns

### N+1 Query Prevention
```sql
-- BAD: N+1 queries
SELECT * FROM orders WHERE user_id = 1;
-- Then for each order:
SELECT * FROM order_items WHERE order_id = ?;

-- GOOD: Eager loading
SELECT o.*, oi.*
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.id
WHERE o.user_id = 1;

-- GOOD: Batch loading
SELECT * FROM orders WHERE user_id = 1;
SELECT * FROM order_items WHERE order_id IN (1, 2, 3, 4, 5);
```

### Connection Pooling
```
┌─────────────────────────────────────┐
│           Application               │
│  ┌─────────────────────────────┐   │
│  │      Connection Pool        │   │
│  │  ┌───┐ ┌───┐ ┌───┐ ┌───┐  │   │
│  │  │ C │ │ C │ │ C │ │ C │  │   │
│  │  └───┘ └───┘ └───┘ └───┘  │   │
│  │     min: 5   max: 20       │   │
│  └─────────────────────────────┘   │
└──────────────────┬──────────────────┘
                   │
                   ▼
            ┌──────────────┐
            │   Database   │
            └──────────────┘
```

**Configuration Guidelines:**
- `min_connections`: 5-10 (warm pool)
- `max_connections`: DB connections / app instances
- `connection_timeout`: 5-10 seconds
- `idle_timeout`: 10-30 minutes

### Read-Through Cache
```
┌──────────┐     ┌───────────┐     ┌──────────┐
│  Client  │────►│   Cache   │────►│ Database │
└──────────┘     └───────────┘     └──────────┘
                      │
                      │ 1. Check cache
                      │ 2. If miss, load from DB
                      │ 3. Store in cache
                      │ 4. Return to client
```

---

## DevOps Patterns

### GitOps Workflow
```
Developer                Git Repo              Cluster
    │                       │                     │
    │  1. Push code         │                     │
    │──────────────────────►│                     │
    │                       │                     │
    │                       │  2. Argo CD detects │
    │                       │     change          │
    │                       │─────────────────────►
    │                       │                     │
    │                       │  3. Sync state     │
    │                       │◄────────────────────│
    │                       │                     │
```

### Blue-Green Deployment
```
┌──────────────────────────────────────────────┐
│                Load Balancer                  │
└──────────────────────┬───────────────────────┘
                       │
         ┌─────────────┴─────────────┐
         │                           │
    ┌────┴────┐                ┌────┴────┐
    │  BLUE   │                │  GREEN  │
    │  (v1)   │                │  (v2)   │
    │ Active  │                │ Standby │
    └─────────┘                └─────────┘

Steps:
1. Deploy v2 to Green
2. Test Green environment
3. Switch traffic to Green
4. Blue becomes standby
```

### Canary Deployment
```
┌──────────────────────────────────────────────┐
│            Traffic Distribution               │
│                                              │
│  ████████████████████████████░░ 95% → v1    │
│  ░░                             5% → v2     │
│                                              │
│  Gradually increase v2 if metrics are good   │
└──────────────────────────────────────────────┘
```

---

## Cost Optimization Patterns

### Right-Sizing Framework
```
1. Collect Metrics (2+ weeks)
   └─► CPU, Memory, Network, Storage

2. Analyze Utilization
   └─► Average vs Peak
   └─► Time-of-day patterns

3. Recommendations
   └─► < 20% avg utilization: Downsize
   └─► > 80% peak: Upsize or auto-scale
   └─► Sporadic: Consider spot/preemptible

4. Implement with Safety
   └─► Start with non-production
   └─► Monitor closely after changes
```

### Reserved vs On-Demand Decision
```
Workload Type           Recommendation
─────────────────────────────────────────
Steady-state 24/7   →   Reserved (1-3 year)
Business hours      →   Savings Plans
Dev/Test            →   Spot/Preemptible
Burst/Unpredictable →   On-Demand
```

### Cost Allocation Tags
```
Required Tags:
├─► Environment: prod/staging/dev
├─► Team: platform/product/data
├─► Service: api/web/worker
├─► CostCenter: CC-12345
└─► Owner: team-email@company.com
```
