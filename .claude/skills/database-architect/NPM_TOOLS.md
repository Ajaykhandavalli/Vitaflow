# NPM Database Tools Reference

Comprehensive reference for NPM packages available to the Database Architect skill.

## Schema Design & Visualization

### dbml-renderer
Generate ERD diagrams from DBML schema definitions.

```bash
# Install
npm install -g @softwaretechnik/dbml-renderer

# Generate SVG diagram
npx @softwaretechnik/dbml-renderer -i schema.dbml -o erd.svg -f svg

# Generate PNG
npx @softwaretechnik/dbml-renderer -i schema.dbml -o erd.png -f png
```

**Use cases:**
- Visual documentation for stakeholders
- Schema review in pull requests
- Architecture documentation

### pg-to-dbml
Extract DBML schema from existing PostgreSQL database.

```bash
npx pg-to-dbml \
  --connection-string "postgresql://user:pass@host:5432/db" \
  --out-file schema.dbml \
  --schema public
```

### tbls
Generate database documentation automatically.

```bash
# Generate markdown docs
npx tbls doc "postgres://user:pass@host:5432/db" ./docs/schema

# Generate with custom config
npx tbls doc --config .tbls.yml
```

---

## Type Generation & ORM

### @supabase/supabase-js
Official Supabase client with TypeScript support.

```bash
npm install @supabase/supabase-js

# Generate types from remote
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > types/supabase.ts
```

### kysely
Type-safe SQL query builder.

```bash
npm install kysely pg

# Code generation
npx kysely-codegen --dialect postgres --out-file types/database.ts
```

**Example:**
```typescript
import { Kysely, PostgresDialect } from 'kysely'
import { Pool } from 'pg'

const db = new Kysely<Database>({
  dialect: new PostgresDialect({
    pool: new Pool({ connectionString: process.env.DATABASE_URL })
  })
})

// Type-safe queries
const users = await db
  .selectFrom('users')
  .where('status', '=', 'active')
  .selectAll()
  .execute()
```

### drizzle-orm
TypeScript ORM with migration support.

```bash
npm install drizzle-orm pg
npm install -D drizzle-kit

# Generate migrations
npx drizzle-kit generate:pg

# Push schema changes
npx drizzle-kit push:pg
```

### kanel
Generate TypeScript types from PostgreSQL schema.

```bash
npm install -D kanel kanel-zod

# Generate with config
npx kanel --config kanel.config.js
```

---

## Data Generation & Seeding

### @faker-js/faker
Generate realistic fake data for testing.

```bash
npm install @faker-js/faker
```

**Example seed script:**
```typescript
import { faker } from '@faker-js/faker'

function generateUsers(count: number) {
  return Array.from({ length: count }, () => ({
    id: faker.string.uuid(),
    email: faker.internet.email(),
    name: faker.person.fullName(),
    avatar_url: faker.image.avatar(),
    created_at: faker.date.past().toISOString()
  }))
}

// Generate 100 test users
const users = generateUsers(100)
```

### json-to-sql
Convert JSON data to SQL INSERT statements.

```bash
npx json-to-sql ./data/users.json --table users --output seed.sql
```

---

## SQL Formatting & Linting

### sql-formatter
Format SQL files consistently.

```bash
npm install -g sql-formatter

# Format single file
npx sql-formatter -l postgresql migrations/001_create_users.sql

# Format all migrations
npx sql-formatter -l postgresql "migrations/**/*.sql"
```

### sqlfluff
Lint and auto-fix SQL files.

```bash
pip install sqlfluff  # Python-based but essential

# Lint migrations
sqlfluff lint migrations/*.sql --dialect postgres

# Auto-fix issues
sqlfluff fix migrations/*.sql --dialect postgres
```

---

## Migration Management

### node-pg-migrate
Programmatic PostgreSQL migrations.

```bash
npm install node-pg-migrate

# Create migration
npx node-pg-migrate create add_users_table

# Run migrations
DATABASE_URL=$DATABASE_URL npx node-pg-migrate up

# Rollback
DATABASE_URL=$DATABASE_URL npx node-pg-migrate down
```

### db-migrate
Database-agnostic migration tool.

```bash
npm install -g db-migrate db-migrate-pg

# Create migration
db-migrate create add-users --sql-file

# Run migrations
db-migrate up

# Rollback
db-migrate down
```

---

## Query Analysis

### pg-query-parser
Parse and analyze PostgreSQL queries.

```bash
npm install pg-query-parser
```

**Example:**
```typescript
import { parse } from 'pg-query-parser'

const result = parse('SELECT * FROM users WHERE status = $1')
console.log(JSON.stringify(result, null, 2))
// Analyze query structure, find table references, etc.
```

### explain-json
Visualize PostgreSQL EXPLAIN output.

```typescript
// Run EXPLAIN ANALYZE and format output
const plan = await client.query('EXPLAIN (ANALYZE, FORMAT JSON) SELECT ...')
// Parse and visualize the execution plan
```

---

## Testing

### pgtap
PostgreSQL testing framework.

```bash
# Install extension in PostgreSQL
CREATE EXTENSION IF NOT EXISTS pgtap;

# Run tests
npx pg_prove -d testdb tests/*.sql
```

**Example test:**
```sql
BEGIN;
SELECT plan(3);

SELECT has_table('users');
SELECT has_column('users', 'email');
SELECT col_is_unique('users', 'email');

SELECT * FROM finish();
ROLLBACK;
```

### testcontainers
Spin up PostgreSQL in Docker for tests.

```bash
npm install @testcontainers/postgresql
```

**Example:**
```typescript
import { PostgreSqlContainer } from '@testcontainers/postgresql'

const container = await new PostgreSqlContainer().start()
const connectionString = container.getConnectionUri()
// Run tests against fresh database
await container.stop()
```

---

## Performance & Monitoring

### pg-monitor
Monitor PostgreSQL queries in development.

```bash
npm install pg-monitor
```

**Example:**
```typescript
import pgMonitor from 'pg-monitor'

pgMonitor.attach({ query: true, error: true })
// Logs all queries with timing
```

### pgbench (via bash)
Load testing for PostgreSQL.

```bash
# Initialize test data
pgbench -i -s 10 $DATABASE_URL

# Run benchmark
pgbench -c 10 -j 2 -t 1000 $DATABASE_URL
```

---

## Backup & Sync

### pg-copy-streams
Efficient COPY operations.

```bash
npm install pg-copy-streams
```

**Example:**
```typescript
import { from as copyFrom } from 'pg-copy-streams'

const stream = client.query(copyFrom('COPY users FROM STDIN WITH CSV'))
fs.createReadStream('users.csv').pipe(stream)
```

### postgres-backup
Automated PostgreSQL backups.

```bash
# Using pg_dump via bash
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# Compressed
pg_dump $DATABASE_URL | gzip > backup_$(date +%Y%m%d).sql.gz
```

---

## Validation

### zod
Schema validation for database inputs.

```bash
npm install zod
```

**Example:**
```typescript
import { z } from 'zod'

const UserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(255),
  age: z.number().int().positive().optional()
})

// Validate before insert
const validatedData = UserSchema.parse(inputData)
await db.insert('users', validatedData)
```

### @sinclair/typebox
JSON Schema validation with TypeScript inference.

```bash
npm install @sinclair/typebox
```

---

## Quick Reference Commands

```bash
# Schema visualization
npx @softwaretechnik/dbml-renderer -i schema.dbml -o erd.svg

# Type generation
npx supabase gen types typescript --project-id $PROJECT_ID > types/database.ts
npx kysely-codegen --dialect postgres --out-file types/db.ts

# SQL formatting
npx sql-formatter -l postgresql migrations/*.sql

# Fake data
node -e "import('@faker-js/faker').then(f => console.log(f.faker.person.fullName()))"

# Migration
npx node-pg-migrate create migration_name
DATABASE_URL=$URL npx node-pg-migrate up

# Testing
npx pg_prove -d testdb tests/*.sql
```

---

## Integration with Supabase MCP

These NPM tools complement the Supabase MCP capabilities:

| NPM Tool | MCP Equivalent | Combined Use |
|----------|----------------|--------------|
| kysely-codegen | generate_typescript_types | Use MCP for Supabase, NPM for custom types |
| node-pg-migrate | apply_migration | NPM for local dev, MCP for production |
| @faker-js/faker | execute_sql | Generate data locally, insert via MCP |
| sql-formatter | - | Format before apply_migration |
| testcontainers | create_branch | NPM for local, MCP for remote branches |
