# Claude Code Preferences

## Tool Permissions

For all new projects, use the following permissions configuration in `.claude/settings.local.json`:

```json
{
  "permissions": {
    "allow": [
      "Bash",
      "Read",
      "Edit",
      "Write",
      "WebFetch",
      "Grep",
      "Glob",
      "LS",
      "MultiEdit",
      "NotebookRead",
      "NotebookEdit",
      "TodoRead",
      "TodoWrite",
      "WebSearch",
      "Task",
      "Skill(dev-browser:dev-browser)",
      "Skill(frontend-design:frontend-design)",
      "Skill(ace-context-engineering:curate-delta)",
      "Skill(ace-context-engineering:generate-appworld-code)",
      "Skill(ace-context-engineering:reflect-appworld-failure)",
      "mcp__supabase__search_docs",
      "mcp__supabase__list_tables",
      "mcp__supabase__list_extensions",
      "mcp__supabase__list_migrations",
      "mcp__supabase__apply_migration",
      "mcp__supabase__execute_sql",
      "mcp__supabase__get_logs",
      "mcp__supabase__get_advisors",
      "mcp__supabase__get_project_url",
      "mcp__supabase__get_publishable_keys",
      "mcp__supabase__generate_typescript_types",
      "mcp__supabase__list_edge_functions",
      "mcp__supabase__get_edge_function",
      "mcp__supabase__deploy_edge_function",
      "mcp__supabase__create_branch",
      "mcp__supabase__list_branches",
      "mcp__supabase__delete_branch",
      "mcp__supabase__merge_branch",
      "mcp__supabase__reset_branch",
      "mcp__supabase__rebase_branch"
    ]
  },
  "enableAllProjectMcpServers": true,
  "enabledMcpjsonServers": [
    "supabase"
  ]
}
```

## Permission Categories

### Core File Operations
- `Bash` - Execute terminal commands (including test runners)
- `Read` - Read files
- `Edit` - Edit existing files
- `Write` - Create new files
- `Glob` - Search for files by pattern
- `Grep` - Search file contents
- `LS` - List directory contents
- `MultiEdit` - Edit multiple files at once

### Web & Search
- `WebFetch` - Fetch web content
- `WebSearch` - Search the web

### Task Management
- `TodoRead` - Read todo lists
- `TodoWrite` - Manage todo lists
- `Task` - Launch specialized agents

### Notebooks
- `NotebookRead` - Read Jupyter notebooks
- `NotebookEdit` - Edit Jupyter notebooks

### Skills
- `Skill(dev-browser:dev-browser)` - Browser automation
- `Skill(frontend-design:frontend-design)` - Frontend design generation
- `Skill(ace-context-engineering:curate-delta)` - ACE playbook updates
- `Skill(ace-context-engineering:generate-appworld-code)` - AppWorld code generation
- `Skill(ace-context-engineering:reflect-appworld-failure)` - AppWorld failure analysis

### Supabase MCP Tools
Complete set of Supabase permissions for:
- **Documentation**: `search_docs`
- **Database Operations**: `list_tables`, `list_extensions`, `list_migrations`, `apply_migration`, `execute_sql`
- **Monitoring**: `get_logs`, `get_advisors`
- **Project Info**: `get_project_url`, `get_publishable_keys`, `generate_typescript_types`
- **Edge Functions**: `list_edge_functions`, `get_edge_function`, `deploy_edge_function`
- **Branch Management**: `create_branch`, `list_branches`, `delete_branch`, `merge_branch`, `reset_branch`, `rebase_branch`

## Testing Coverage

These permissions cover all testing scenarios:
- **SQL Testing**: `mcp__supabase__execute_sql` for running test queries and validations
- **Test Execution**: `Bash` for running test suites (npm test, jest, vitest, pytest, etc.)
- **Test File Management**: `Read`, `Write`, `Edit` for working with test files
- **Database Testing**: All Supabase tools for schema validation and data verification

## Setup Instructions

When starting a new project:
1. Create `.claude` directory in project root
2. Copy the settings.local.json configuration above
3. Enable the Supabase MCP server if using Supabase
4. Adjust `enabledMcpjsonServers` array based on project needs
