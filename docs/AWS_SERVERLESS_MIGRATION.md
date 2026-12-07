# AWS Serverless Microservices Migration Architecture

## 1. Modular Monolith Design Philosophy

The E-Challan backend (`backend/src/`) is intentionally organized as a **modular monolith** with strict boundaries between HTTP controllers, domain services, data models, and cross-cutting audit logging:

- **Controllers (`src/controllers/`)** handle HTTP request parsing, status codes, cookies, and response serialization. They contain zero business logic or direct database queries.
- **Services (`src/services/`)** encapsulate domain workflows and persistence operations behind explicit function signatures (`authService`, `challanService`, `paymentService`, `auditService`, `userService`, `dashboardService`).
- **Audit Isolation (`src/services/auditService.js`)** exposes a clean event-style interface (`recordAuditEvent({ userId, userName, userRole, action, resource, resourceId, details, ipAddress })`) with built-in credential redaction, enabling drop-in replacement with an asynchronous event bus (AWS EventBridge).

---

## 2. Target Microservice Decomposition Map

| Local Monolith Module | Target AWS Services | Migration Strategy |
| :--- | :--- | :--- |
| **Authentication Service** (`authService.js`, `authController.js`, `authMiddleware.js`) | **AWS Cognito** + **AWS Lambda** + **API Gateway Authorizer** | Replace `bcryptjs` + self-signed JWT cookies with Amazon Cognito User Pools (`CITIZEN`, `TRAFFIC_POLICE`, `ADMIN` groups). API Gateway JWT Authorizer validates tokens at the edge before invoking downstream Lambdas. |
| **Challan Management Service** (`challanService.js`, `challanController.js`) | **AWS Lambda** + **API Gateway** + **Amazon DynamoDB** | Extract `challanService` into Lambda handlers (`createChallan`, `getChallan`, `listChallans`, `updateChallanStatus`). Store records in a `Challans` DynamoDB table with PK=`CHALLAN#<challanId>`, GSI1=`VEHICLE#<vehicleNumber>`, GSI2=`CITIZEN#<citizenId>`. |
| **Payment Service** (`paymentService.js`, `paymentController.js`) | **AWS Lambda** + **Amazon DynamoDB** (+ optional **AWS Step Functions**) | Extract `simulatePayment` and receipt generation into isolated Payment Lambdas. Use DynamoDB `TransactWriteItems` (atomic conditional check `attribute_not_exists` / `status <> PAID`) to preserve duplicate-payment protection without MongoDB. |
| **Audit Logging Service** (`auditService.js`, `auditController.js`) | **Amazon EventBridge** + **AWS Lambda** + **Amazon DynamoDB** | Replace direct MongoDB writes inside `recordAuditEvent()` with `EventBridgeClient.putEvents()`. A dedicated Audit Consumer Lambda subscribes to all `echallan.*` domain events and writes immutable time-ordered entries to an `AuditLogs` DynamoDB table (PK=`RESOURCE#<resource>`, SK=`TS#<isoTimestamp>`). |

---

## 3. Step-by-Step Extraction Sequence

### Phase 1: Decouple Audit Logging via EventBridge
1. Keep the existing `recordAuditEvent(payload)` signature in `auditService.js`.
2. Swap its internal `AuditLog.create(...)` call for `PutEventsCommand` to an AWS EventBridge custom bus (`echallan-events`).
3. Deploy an independent `audit-ingestor-lambda` that persists events to DynamoDB with TTL or S3 Glacier archival for compliance.

### Phase 2: Migrate Auth to Amazon Cognito
1. Provision a Cognito User Pool with custom attributes (`vehicleNumbers`, `badgeNumber`) and groups (`CITIZEN`, `TRAFFIC_POLICE`, `ADMIN`).
2. Configure API Gateway HTTP API JWT Authorizer pointing to Cognito JWKS.
3. Pass `event.requestContext.authorizer.jwt.claims` (`sub`, `cognito:groups`) to downstream Lambdas, replacing `authMiddleware.js` and `roleMiddleware.js`.

### Phase 3: Extract Challan & Payment Services to Lambda + DynamoDB
1. Wrap each `challanService` and `paymentService` method in thin AWS Lambda adapter handlers (translating `APIGatewayProxyEventV2` into the service's plain JS input object).
2. Replace Mongoose queries with DynamoDB DocumentClient calls inside repository helpers.
3. Connect `Payment Service` to `Challan Service` via EventBridge `PaymentSucceeded` events or DynamoDB `TransactWriteItems` to keep challan status and payment records strongly consistent.

### Phase 4: Analytics & Dashboard Aggregation
- Use **DynamoDB Streams** feeding an aggregation Lambda (or Amazon OpenSearch / Athena over S3 exports) to maintain pre-computed monthly challan, revenue, and violation category counters for the Admin Dashboard.
