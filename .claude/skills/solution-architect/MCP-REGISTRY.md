# Open Source MCP Server Registry

Model Context Protocol (MCP) servers extend Claude Code's capabilities by providing standardized access to external tools, databases, and services. This registry catalogs production-ready MCP servers useful for automation solutions.

---

## Official Reference Servers

These servers are maintained by the MCP steering group and demonstrate best practices.

### Filesystem
```yaml
Repository: modelcontextprotocol/servers/filesystem
Purpose: Secure file operations with configurable access
Portable: Yes (npx)
```

**Capabilities:**
- Read/write files
- Directory listing
- File search
- Configurable allowed paths (security)

**Installation:**
```json
// .mcp.json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/path/to/allowed/directory"
      ]
    }
  }
}
```

**Use Cases:**
- Read automation input files
- Write output reports
- Process file batches

---

### Memory (Knowledge Graph)
```yaml
Repository: modelcontextprotocol/servers/memory
Purpose: Persistent knowledge storage across sessions
Portable: Yes (npx)
```

**Capabilities:**
- Store entities and relationships
- Query knowledge graph
- Persist across sessions
- Full-text search

**Installation:**
```json
{
  "mcpServers": {
    "memory": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-memory"]
    }
  }
}
```

**Use Cases:**
- Remember user preferences
- Store solution configurations
- Track automation history

---

### Fetch (Web Content)
```yaml
Repository: modelcontextprotocol/servers/fetch
Purpose: Fetch and convert web content
Portable: Yes (npx)
```

**Capabilities:**
- HTTP GET requests
- HTML to markdown conversion
- Content extraction

**Installation:**
```json
{
  "mcpServers": {
    "fetch": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-fetch"]
    }
  }
}
```

**Use Cases:**
- Fetch API data
- Scrape web content
- Documentation lookup

---

### Git
```yaml
Repository: modelcontextprotocol/servers/git
Purpose: Git repository operations
Portable: Yes (npx)
```

**Capabilities:**
- Clone repositories
- Read commit history
- Search code
- Branch operations

**Installation:**
```json
{
  "mcpServers": {
    "git": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-git"]
    }
  }
}
```

---

### Sequential Thinking
```yaml
Repository: modelcontextprotocol/servers/sequential-thinking
Purpose: Structured problem-solving through thought sequences
Portable: Yes (npx)
```

**Capabilities:**
- Break down complex problems
- Dynamic reasoning
- Reflective analysis
- Step-by-step solutions

**Installation:**
```json
{
  "mcpServers": {
    "sequential-thinking": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-sequential-thinking"]
    }
  }
}
```

**Use Cases:**
- Architecture decisions
- Complex automation planning
- Debugging logic

---

## Database & Storage

### SQLite
```yaml
Repository: modelcontextprotocol/servers/sqlite
Purpose: Local SQLite database operations
Portable: Yes (npx)
Native Deps: None (pure JS)
```

**Capabilities:**
- Create/read SQLite databases
- Execute SQL queries
- Schema management
- No external database required

**Installation:**
```json
{
  "mcpServers": {
    "sqlite": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-sqlite", "database.db"]
    }
  }
}
```

**Use Cases:**
- Local data storage for automation
- Track processing history
- Cache API responses

---

### Supabase
```yaml
Repository: supabase/mcp-server-supabase
Purpose: Full Supabase platform access
Portable: Yes (npx)
Requires: Supabase account
```

**Capabilities:**
- Database operations (Postgres)
- Edge Functions management
- Storage operations
- Authentication management
- Real-time subscriptions

**Installation:**
```json
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": ["-y", "@supabase/mcp-server"],
      "env": {
        "SUPABASE_URL": "https://xxx.supabase.co",
        "SUPABASE_SERVICE_KEY": "your-service-key"
      }
    }
  }
}
```

**Use Cases:**
- Cloud database for automation data
- Serverless function hosting
- File storage
- User authentication

---

### PostgreSQL
```yaml
Repository: modelcontextprotocol/servers/postgres
Purpose: PostgreSQL database access
Portable: Yes (npx)
Requires: PostgreSQL connection
```

**Installation:**
```json
{
  "mcpServers": {
    "postgres": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-postgres"],
      "env": {
        "DATABASE_URL": "postgresql://user:pass@host:5432/db"
      }
    }
  }
}
```

---

## Browser & Web Automation

### Playwright
```yaml
Repository: microsoft/playwright-mcp (community)
Purpose: Browser automation and testing
Portable: Partial (requires browser binaries)
```

**Capabilities:**
- Navigate web pages
- Fill forms
- Click elements
- Take screenshots
- Execute JavaScript
- Handle authentication

**Installation:**
```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["-y", "@anthropic/mcp-server-playwright"]
    }
  }
}
```

**Use Cases:**
- Web scraping
- Form automation
- UI testing
- Screenshot capture
- Web application testing

**Note:** Browser binaries are large. For restricted environments, consider:
1. Pre-installing browsers to user folder
2. Using Playwright's browser download to custom path
3. Using remote browser services (Browserless, etc.)

---

### Puppeteer
```yaml
Repository: punkpeye/awesome-mcp-servers (various)
Purpose: Alternative browser automation
Portable: Partial
```

Similar to Playwright but Chromium-only.

---

## Cloud & Infrastructure

### AWS
```yaml
Repository: aws/mcp-servers (various)
Purpose: AWS service integration
Portable: Yes (npx)
Requires: AWS credentials
```

**Available Servers:**
- S3 (storage)
- Bedrock (AI)
- CDK (infrastructure)

---

### Cloudflare
```yaml
Repository: cloudflare/mcp-server
Purpose: Cloudflare platform access
Portable: Yes (npx)
```

**Capabilities:**
- Workers deployment
- KV storage
- R2 storage
- D1 database

---

### GitHub
```yaml
Repository: modelcontextprotocol/servers/github
Purpose: GitHub repository and API access
Portable: Yes (npx)
```

**Capabilities:**
- Repository operations
- Issue management
- PR operations
- Code search
- Actions status

**Installation:**
```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_TOKEN": "your-github-token"
      }
    }
  }
}
```

**Use Cases:**
- Find reference implementations
- Check package health
- Repository automation

---

## Workflow & Automation

### n8n
```yaml
Repository: n8n-io/n8n-mcp (if available)
Purpose: Workflow automation trigger
Portable: Depends on deployment
```

**Capabilities:**
- Trigger workflows
- Pass data to workflows
- Receive workflow results

**Use Cases:**
- Complex multi-step automation
- Integration with 400+ services
- Scheduled tasks

---

## Research & Documentation

### Arxiv
```yaml
Repository: community/arxiv-mcp
Purpose: Academic paper search
Portable: Yes (npx)
```

**Capabilities:**
- Search academic papers
- Get paper metadata
- Download abstracts

**Use Cases:**
- Research best practices
- Find algorithm implementations
- Technical documentation

---

### Hacker News
```yaml
Repository: community/hackernews-mcp
Purpose: Tech community discussions
Portable: Yes (npx)
```

**Capabilities:**
- Search stories
- Get top stories
- Read comments

**Use Cases:**
- Community feedback on tools
- Industry trends
- Known issues with packages

---

### Context7
```yaml
Repository: context7/mcp-server
Purpose: Up-to-date framework documentation
Portable: Yes (npx)
```

**Capabilities:**
- Search documentation
- Get current API references
- Framework examples

**Use Cases:**
- Current API documentation
- Framework best practices

---

## MCP Setup Templates

### Minimal Setup (Automation Focused)
```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "C:/Users/username/automation"
      ]
    },
    "memory": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-memory"]
    },
    "sqlite": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-sqlite",
        "C:/Users/username/automation/data.db"
      ]
    }
  }
}
```

### Full Research Setup
```json
{
  "mcpServers": {
    "sequential-thinking": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-sequential-thinking"]
    },
    "memory": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-memory"]
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_TOKEN": "${GITHUB_TOKEN}"
      }
    },
    "fetch": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-fetch"]
    }
  }
}
```

### Cloud-Connected Setup
```json
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": ["-y", "@supabase/mcp-server"],
      "env": {
        "SUPABASE_URL": "${SUPABASE_URL}",
        "SUPABASE_SERVICE_KEY": "${SUPABASE_SERVICE_KEY}"
      }
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_TOKEN": "${GITHUB_TOKEN}"
      }
    },
    "playwright": {
      "command": "npx",
      "args": ["-y", "@anthropic/mcp-server-playwright"]
    }
  }
}
```

---

## Portability Considerations

### Fully Portable (No External Dependencies)
- filesystem
- memory
- sequential-thinking
- sqlite
- fetch
- git (requires git CLI)

### Requires External Service
- supabase (cloud account)
- github (API token)
- postgres (database server)
- aws-* (AWS account)
- cloudflare (account)

### Requires Local Installation
- playwright (browser binaries)
- puppeteer (Chromium)

---

## Creating Custom MCP Servers

For solutions requiring custom capabilities, you can create a minimal MCP server:

```javascript
// custom-mcp-server.js
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new Server({
  name: "custom-automation",
  version: "1.0.0",
}, {
  capabilities: {
    tools: {}
  }
});

// Define tools
server.setRequestHandler("tools/list", async () => ({
  tools: [{
    name: "process_excel",
    description: "Process an Excel file",
    inputSchema: {
      type: "object",
      properties: {
        filePath: { type: "string" }
      },
      required: ["filePath"]
    }
  }]
}));

server.setRequestHandler("tools/call", async (request) => {
  if (request.params.name === "process_excel") {
    // Your Excel processing logic
    return { content: [{ type: "text", text: "Processed successfully" }] };
  }
});

// Start server
const transport = new StdioServerTransport();
await server.connect(transport);
```

**Package.json for custom server:**
```json
{
  "name": "custom-mcp-server",
  "version": "1.0.0",
  "type": "module",
  "main": "custom-mcp-server.js",
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "exceljs": "^4.4.0"
  }
}
```

---

## Resources

- [Official MCP Documentation](https://modelcontextprotocol.io)
- [MCP Servers Repository](https://github.com/modelcontextprotocol/servers)
- [Awesome MCP Servers](https://github.com/punkpeye/awesome-mcp-servers)
- [MCP Server Registry](https://mcpservers.org)
