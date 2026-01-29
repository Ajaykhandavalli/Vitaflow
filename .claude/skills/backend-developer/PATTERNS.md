# Backend Development Patterns Reference

## API Design Patterns

### Resource Naming Conventions
```
✓ Good:
/api/users              # Collection
/api/users/123          # Specific resource
/api/users/123/orders   # Sub-resource
/api/orders?user_id=123 # Filtered collection

✗ Avoid:
/api/getUsers           # Verb in URL
/api/user               # Inconsistent singular
/api/users/123/getOrders # Verb in URL
```

### HTTP Methods & Status Codes
```
GET    /resources      → 200 OK (list)
GET    /resources/:id  → 200 OK (single) | 404 Not Found
POST   /resources      → 201 Created | 400 Bad Request | 409 Conflict
PUT    /resources/:id  → 200 OK | 201 Created | 404 Not Found
PATCH  /resources/:id  → 200 OK | 404 Not Found
DELETE /resources/:id  → 204 No Content | 404 Not Found

Common Status Codes:
200 - Success
201 - Created
204 - No Content (successful DELETE)
400 - Bad Request (validation error)
401 - Unauthorized (missing/invalid token)
403 - Forbidden (valid token, no permission)
404 - Not Found
409 - Conflict (duplicate, constraint violation)
422 - Unprocessable Entity (business rule violation)
429 - Too Many Requests (rate limited)
500 - Internal Server Error
503 - Service Unavailable
```

### Pagination Patterns

#### Offset Pagination
```typescript
// Request
GET /api/jobs?page=2&limit=20

// Response
{
  "data": [...],
  "meta": {
    "page": 2,
    "limit": 20,
    "total": 156,
    "totalPages": 8,
    "hasMore": true
  }
}

// Implementation
const offset = (page - 1) * limit;
const { data, count } = await supabase
  .from('jobs')
  .select('*', { count: 'exact' })
  .range(offset, offset + limit - 1);
```

#### Cursor Pagination (Better for large datasets)
```typescript
// Request
GET /api/jobs?cursor=abc123&limit=20

// Response
{
  "data": [...],
  "meta": {
    "nextCursor": "xyz789",
    "hasMore": true
  }
}

// Implementation
const { data } = await supabase
  .from('jobs')
  .select('*')
  .gt('id', cursor)  // Or use created_at for time-based
  .order('id', { ascending: true })
  .limit(limit + 1); // Fetch one extra to check hasMore

const hasMore = data.length > limit;
const items = hasMore ? data.slice(0, -1) : data;
const nextCursor = hasMore ? items[items.length - 1].id : null;
```

### Filtering & Sorting
```typescript
// Request
GET /api/jobs?status=applied&company=Google&sort=-created_at,title

// Implementation
function buildQuery(params: QueryParams) {
  let query = supabase.from('jobs').select('*');

  // Filters
  if (params.status) {
    query = query.eq('status', params.status);
  }
  if (params.company) {
    query = query.ilike('company', `%${params.company}%`);
  }
  if (params.minSalary) {
    query = query.gte('salary', params.minSalary);
  }

  // Sorting (- prefix = descending)
  if (params.sort) {
    const sortFields = params.sort.split(',');
    for (const field of sortFields) {
      const ascending = !field.startsWith('-');
      const column = field.replace('-', '');
      query = query.order(column, { ascending });
    }
  }

  return query;
}
```

### Partial Updates (PATCH)
```typescript
// Only update provided fields
const updateJobSchema = z.object({
  title: z.string().optional(),
  company: z.string().optional(),
  status: z.enum(['saved', 'applied']).optional(),
}).partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided' }
);

// Implementation
async function updateJob(id: string, input: Partial<Job>) {
  // Remove undefined values
  const updates = Object.fromEntries(
    Object.entries(input).filter(([_, v]) => v !== undefined)
  );

  const { data, error } = await supabase
    .from('jobs')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  return data;
}
```

---

## Authentication & Authorization

### JWT Token Structure
```typescript
// Access Token Payload
interface AccessTokenPayload {
  sub: string;        // User ID
  email: string;
  role: string;       // 'user' | 'admin'
  iat: number;        // Issued at
  exp: number;        // Expiration (short: 15min-1hr)
}

// Refresh Token Payload
interface RefreshTokenPayload {
  sub: string;
  jti: string;        // Token ID (for revocation)
  iat: number;
  exp: number;        // Long-lived (7-30 days)
}
```

### Token Refresh Flow
```typescript
// POST /api/auth/refresh
async function refreshTokens(c: Context) {
  const refreshToken = c.req.header('X-Refresh-Token');

  // Verify refresh token
  const payload = await verifyRefreshToken(refreshToken);

  // Check if token is revoked
  const isRevoked = await isTokenRevoked(payload.jti);
  if (isRevoked) {
    throw new AppError('INVALID_TOKEN', 'Token has been revoked');
  }

  // Get user
  const user = await getUserById(payload.sub);
  if (!user) {
    throw new AppError('UNAUTHORIZED', 'User not found');
  }

  // Generate new tokens
  const newAccessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);

  // Revoke old refresh token (rotation)
  await revokeToken(payload.jti);

  return c.json({
    success: true,
    data: {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    },
  });
}
```

### Role-Based Access Control (RBAC)
```typescript
// Define permissions
const permissions = {
  'jobs:read': ['user', 'admin'],
  'jobs:create': ['user', 'admin'],
  'jobs:update': ['user', 'admin'],  // Own resources only
  'jobs:delete': ['user', 'admin'],  // Own resources only
  'jobs:admin': ['admin'],           // Any resource
  'users:read': ['admin'],
  'users:manage': ['admin'],
};

// Middleware
function requirePermission(permission: string) {
  return async (c: Context, next: Next) => {
    const userRole = c.get('userRole');

    if (!permissions[permission]?.includes(userRole)) {
      throw new AppError('FORBIDDEN', 'Insufficient permissions');
    }

    await next();
  };
}

// Usage
app.delete(
  '/api/users/:id',
  authMiddleware,
  requirePermission('users:manage'),
  deleteUser
);
```

### Resource-Level Authorization
```typescript
// Check if user owns the resource
async function authorizeResourceAccess(
  userId: string,
  resourceId: string,
  resourceType: string
): Promise<void> {
  const { data } = await supabase
    .from(resourceType)
    .select('user_id')
    .eq('id', resourceId)
    .single();

  if (!data) {
    throw new AppError('NOT_FOUND', `${resourceType} not found`);
  }

  if (data.user_id !== userId) {
    throw new AppError('FORBIDDEN', 'Not authorized to access this resource');
  }
}

// Or use RLS (preferred)
// The query will simply return null if user doesn't own it
```

---

## Database Patterns

### Query Optimization
```typescript
// Select only needed columns
const { data } = await supabase
  .from('jobs')
  .select('id, title, company, status')  // Not SELECT *
  .eq('user_id', userId);

// Use indexes - check with EXPLAIN
const result = await supabase.rpc('explain_query', {
  query: `SELECT * FROM jobs WHERE status = 'applied' AND user_id = $1`,
  params: [userId],
});

// Batch operations
const { data } = await supabase
  .from('jobs')
  .insert([job1, job2, job3])  // Single INSERT
  .select();

// Use transactions for related operations
const { data, error } = await supabase.rpc('create_job_with_tags', {
  job_data: { title, company },
  tag_ids: [1, 2, 3],
});
```

### Soft Delete Pattern
```typescript
// Schema (via database-architect)
// ALTER TABLE jobs ADD COLUMN deleted_at TIMESTAMPTZ;
// CREATE INDEX idx_jobs_active ON jobs(id) WHERE deleted_at IS NULL;

// Service implementation
class JobsService {
  async delete(id: string, userId: string) {
    // Soft delete
    await supabase
      .from('jobs')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId);
  }

  async list(userId: string) {
    // Only get non-deleted
    return supabase
      .from('jobs')
      .select('*')
      .eq('user_id', userId)
      .is('deleted_at', null);  // Or use RLS policy
  }

  async restore(id: string, userId: string) {
    await supabase
      .from('jobs')
      .update({ deleted_at: null })
      .eq('id', id)
      .eq('user_id', userId);
  }
}
```

### Optimistic Locking
```typescript
// Schema has version column
interface Job {
  id: string;
  title: string;
  version: number;  // Incremented on each update
}

async function updateJob(id: string, input: UpdateJobInput, expectedVersion: number) {
  const { data, error } = await supabase
    .from('jobs')
    .update({
      ...input,
      version: expectedVersion + 1,
    })
    .eq('id', id)
    .eq('version', expectedVersion)  // Only update if version matches
    .select()
    .single();

  if (!data) {
    throw new AppError(
      'CONFLICT',
      'Resource was modified by another request. Please refresh and try again.'
    );
  }

  return data;
}
```

### Upsert Pattern
```typescript
// Insert or update based on unique constraint
async function upsertJob(userId: string, url: string, data: JobInput) {
  const { data: job } = await supabase
    .from('jobs')
    .upsert(
      {
        user_id: userId,
        url: url,  // Unique constraint on (user_id, url)
        ...data,
      },
      {
        onConflict: 'user_id,url',
        ignoreDuplicates: false,
      }
    )
    .select()
    .single();

  return job;
}
```

---

## Caching Patterns

### Cache-Aside (Lazy Loading)
```typescript
import { Redis } from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

async function getJob(id: string): Promise<Job> {
  const cacheKey = `job:${id}`;

  // Try cache first
  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  // Cache miss - fetch from DB
  const { data } = await supabase
    .from('jobs')
    .select('*')
    .eq('id', id)
    .single();

  // Store in cache
  if (data) {
    await redis.setex(cacheKey, 3600, JSON.stringify(data)); // 1 hour TTL
  }

  return data;
}

// Invalidate on update
async function updateJob(id: string, input: UpdateJobInput) {
  const { data } = await supabase
    .from('jobs')
    .update(input)
    .eq('id', id)
    .select()
    .single();

  // Invalidate cache
  await redis.del(`job:${id}`);

  return data;
}
```

### Write-Through Cache
```typescript
async function createJob(input: CreateJobInput): Promise<Job> {
  // Write to database
  const { data } = await supabase
    .from('jobs')
    .insert(input)
    .select()
    .single();

  // Write to cache immediately
  await redis.setex(`job:${data.id}`, 3600, JSON.stringify(data));

  // Invalidate list cache
  await redis.del('jobs:list:*');

  return data;
}
```

### Request Deduplication
```typescript
// Prevent duplicate concurrent requests
const inFlightRequests = new Map<string, Promise<any>>();

async function dedupedFetch<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  // Check if request is already in flight
  const existing = inFlightRequests.get(key);
  if (existing) {
    return existing;
  }

  // Start new request
  const promise = fetcher().finally(() => {
    inFlightRequests.delete(key);
  });

  inFlightRequests.set(key, promise);
  return promise;
}

// Usage
async function getJob(id: string) {
  return dedupedFetch(`job:${id}`, async () => {
    const { data } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', id)
      .single();
    return data;
  });
}
```

---

## Rate Limiting

### Token Bucket Algorithm
```typescript
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(100, '1 m'), // 100 requests per minute
  analytics: true,
});

async function rateLimitMiddleware(c: Context, next: Next) {
  const identifier = c.get('userId') || c.req.header('x-forwarded-for') || 'anonymous';

  const { success, limit, remaining, reset } = await ratelimit.limit(identifier);

  // Add rate limit headers
  c.header('X-RateLimit-Limit', limit.toString());
  c.header('X-RateLimit-Remaining', remaining.toString());
  c.header('X-RateLimit-Reset', reset.toString());

  if (!success) {
    return c.json(
      {
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many requests. Please try again later.',
          retryAfter: Math.ceil((reset - Date.now()) / 1000),
        },
      },
      429
    );
  }

  await next();
}
```

### Different Limits per Endpoint
```typescript
const limits = {
  default: Ratelimit.slidingWindow(100, '1 m'),
  auth: Ratelimit.slidingWindow(5, '1 m'),     // Strict for auth
  search: Ratelimit.slidingWindow(30, '1 m'),  // Medium for search
  upload: Ratelimit.fixedWindow(10, '1 h'),    // Low for uploads
};

function createRateLimiter(type: keyof typeof limits) {
  return new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: limits[type],
  });
}

// Usage
app.post('/api/auth/login', rateLimitMiddleware('auth'), login);
app.get('/api/search', rateLimitMiddleware('search'), search);
```

---

## Background Jobs & Queues

### Simple Queue with Supabase
```typescript
// Queue table schema
// CREATE TABLE job_queue (
//   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
//   type TEXT NOT NULL,
//   payload JSONB NOT NULL,
//   status TEXT DEFAULT 'pending',
//   attempts INT DEFAULT 0,
//   max_attempts INT DEFAULT 3,
//   scheduled_at TIMESTAMPTZ DEFAULT NOW(),
//   started_at TIMESTAMPTZ,
//   completed_at TIMESTAMPTZ,
//   error TEXT,
//   created_at TIMESTAMPTZ DEFAULT NOW()
// );

// Producer
async function enqueueJob(type: string, payload: any) {
  await supabase.from('job_queue').insert({
    type,
    payload,
    status: 'pending',
  });
}

// Consumer (Edge Function or cron)
async function processQueue() {
  // Claim a job (atomic operation)
  const { data: job } = await supabase.rpc('claim_next_job');

  if (!job) return;

  try {
    // Process based on type
    switch (job.type) {
      case 'send_email':
        await sendEmail(job.payload);
        break;
      case 'process_resume':
        await processResume(job.payload);
        break;
    }

    // Mark complete
    await supabase
      .from('job_queue')
      .update({ status: 'completed', completed_at: new Date() })
      .eq('id', job.id);

  } catch (error) {
    // Handle failure
    await supabase
      .from('job_queue')
      .update({
        status: job.attempts >= job.max_attempts ? 'failed' : 'pending',
        attempts: job.attempts + 1,
        error: error.message,
      })
      .eq('id', job.id);
  }
}

// SQL function to claim job
// CREATE OR REPLACE FUNCTION claim_next_job()
// RETURNS job_queue AS $$
//   UPDATE job_queue
//   SET status = 'processing', started_at = NOW()
//   WHERE id = (
//     SELECT id FROM job_queue
//     WHERE status = 'pending' AND scheduled_at <= NOW()
//     ORDER BY created_at
//     FOR UPDATE SKIP LOCKED
//     LIMIT 1
//   )
//   RETURNING *;
// $$ LANGUAGE SQL;
```

---

## Webhook Patterns

### Incoming Webhooks
```typescript
// Verify webhook signature (e.g., Stripe)
async function verifyWebhookSignature(c: Context, next: Next) {
  const signature = c.req.header('stripe-signature');
  const body = await c.req.text();

  try {
    const event = stripe.webhooks.constructEvent(
      body,
      signature!,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
    c.set('webhookEvent', event);
    await next();
  } catch (err) {
    throw new AppError('UNAUTHORIZED', 'Invalid webhook signature');
  }
}

// Idempotent processing
async function handleWebhook(c: Context) {
  const event = c.get('webhookEvent');

  // Check if already processed
  const { data: existing } = await supabase
    .from('webhook_events')
    .select('id')
    .eq('event_id', event.id)
    .single();

  if (existing) {
    return c.json({ received: true }); // Already processed
  }

  // Record event
  await supabase.from('webhook_events').insert({
    event_id: event.id,
    type: event.type,
    payload: event.data,
  });

  // Process event
  switch (event.type) {
    case 'payment_intent.succeeded':
      await handlePaymentSuccess(event.data.object);
      break;
    // ... other handlers
  }

  return c.json({ received: true });
}
```

### Outgoing Webhooks
```typescript
async function sendWebhook(url: string, event: string, payload: any) {
  const timestamp = Date.now();
  const body = JSON.stringify({ event, data: payload, timestamp });

  // Generate signature
  const signature = crypto
    .createHmac('sha256', process.env.WEBHOOK_SECRET!)
    .update(body)
    .digest('hex');

  // Send with retries
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Signature': signature,
          'X-Webhook-Timestamp': timestamp.toString(),
        },
        body,
      });

      if (response.ok) {
        await logWebhookDelivery(url, event, 'success');
        return;
      }

      if (response.status < 500) {
        // Client error - don't retry
        await logWebhookDelivery(url, event, 'failed', response.status);
        return;
      }
    } catch (error) {
      if (attempt === 3) {
        await logWebhookDelivery(url, event, 'failed', error.message);
      }
    }

    // Exponential backoff
    await sleep(Math.pow(2, attempt) * 1000);
  }
}
```

---

## File Upload Patterns

### Presigned URL Upload (Supabase Storage)
```typescript
// Generate presigned URL for client upload
async function getUploadUrl(userId: string, filename: string) {
  const path = `${userId}/${Date.now()}-${filename}`;

  const { data, error } = await supabase.storage
    .from('resumes')
    .createSignedUploadUrl(path);

  if (error) {
    throw new AppError('INTERNAL_ERROR', 'Failed to generate upload URL');
  }

  return {
    uploadUrl: data.signedUrl,
    path: data.path,
  };
}

// Confirm upload and create database record
async function confirmUpload(userId: string, path: string, metadata: any) {
  // Verify file exists
  const { data: file } = await supabase.storage
    .from('resumes')
    .list(path.split('/').slice(0, -1).join('/'), {
      search: path.split('/').pop(),
    });

  if (!file?.length) {
    throw new AppError('NOT_FOUND', 'Uploaded file not found');
  }

  // Create record
  const { data } = await supabase
    .from('resumes')
    .insert({
      user_id: userId,
      storage_path: path,
      filename: metadata.filename,
      size: metadata.size,
      mime_type: metadata.mimeType,
    })
    .select()
    .single();

  return data;
}
```

### File Validation
```typescript
const ALLOWED_TYPES = ['application/pdf', 'application/msword'];
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

function validateFile(file: File) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new AppError(
      'VALIDATION_ERROR',
      `Invalid file type. Allowed: ${ALLOWED_TYPES.join(', ')}`
    );
  }

  if (file.size > MAX_SIZE) {
    throw new AppError(
      'VALIDATION_ERROR',
      `File too large. Maximum size: ${MAX_SIZE / 1024 / 1024}MB`
    );
  }
}
```

---

## Logging & Monitoring

### Structured Logging
```typescript
import pino from 'pino';

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  formatters: {
    level: (label) => ({ level: label }),
  },
  base: {
    service: 'api',
    environment: process.env.NODE_ENV,
  },
});

// Request logging middleware
async function requestLogger(c: Context, next: Next) {
  const requestId = crypto.randomUUID();
  c.set('requestId', requestId);

  const start = Date.now();

  logger.info({
    requestId,
    method: c.req.method,
    path: c.req.path,
    userAgent: c.req.header('user-agent'),
  }, 'Request started');

  await next();

  const duration = Date.now() - start;

  logger.info({
    requestId,
    method: c.req.method,
    path: c.req.path,
    status: c.res.status,
    duration,
  }, 'Request completed');
}

// Error logging
function logError(error: Error, context: Record<string, any>) {
  logger.error({
    ...context,
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack,
    },
  }, 'Error occurred');
}
```

### Health Check Endpoint
```typescript
app.get('/health', async (c) => {
  const checks = {
    database: await checkDatabase(),
    cache: await checkCache(),
    storage: await checkStorage(),
  };

  const healthy = Object.values(checks).every((c) => c.status === 'healthy');

  return c.json(
    {
      status: healthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      checks,
    },
    healthy ? 200 : 503
  );
});

async function checkDatabase() {
  try {
    const start = Date.now();
    await supabase.from('_health').select('1').single();
    return { status: 'healthy', latency: Date.now() - start };
  } catch {
    return { status: 'unhealthy' };
  }
}
```

---

## Security Checklist

### Input Validation
```typescript
// Always validate with Zod
const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  // Sanitize HTML
  bio: z.string().transform((val) => sanitizeHtml(val)),
  // Limit string length
  name: z.string().max(100),
  // Validate enums
  role: z.enum(['user', 'admin']),
});
```

### SQL Injection Prevention
```typescript
// ✓ Use parameterized queries (Supabase does this automatically)
const { data } = await supabase
  .from('users')
  .select('*')
  .eq('email', userInput);

// ✗ Never interpolate user input
// const { data } = await supabase.rpc(`SELECT * FROM users WHERE email = '${userInput}'`);
```

### XSS Prevention Headers
```typescript
app.use(async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('X-XSS-Protection', '1; mode=block');
  c.header('Content-Security-Policy', "default-src 'self'");
});
```

### CORS Configuration
```typescript
import { cors } from 'hono/cors';

app.use(
  cors({
    origin: ['https://myapp.com', 'https://staging.myapp.com'],
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    maxAge: 86400,
  })
);
```
