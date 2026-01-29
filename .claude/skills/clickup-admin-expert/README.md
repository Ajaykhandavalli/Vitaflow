# ClickUp Admin Expert Skill

A comprehensive Claude Code skill for ClickUp administration, business process analysis, and startup scaling.

## Overview

This skill transforms Claude into a senior ClickUp Administrator and Business Process Analyst who can:

- **Analyze business processes** using BPM methodologies
- **Design and implement workflows** in ClickUp
- **Execute automation scripts** using npm packages
- **Generate reports** and health checks on your workspace
- **Scale your startup** with proven process templates

## Quick Start

### 1. Set Up Environment

```bash
cd .claude/skills/clickup-admin-expert/clickup-utils
npm install
cp .env.example .env
```

Edit `.env` with your ClickUp credentials:
```
CLICKUP_API_KEY=pk_your_api_key_here
CLICKUP_TEAM_ID=your_team_id
```

### 2. Run Available Scripts

```bash
# Audit your workspace structure
npm run audit

# Generate reports
npm run report -- --list YOUR_LIST_ID --type all

# Run health check
npm run health-check

# Bulk create tasks from CSV
npm run bulk-create -- --list YOUR_LIST_ID --file tasks.csv
```

## Skill Capabilities

### Business Process Analysis

The skill follows a structured approach:

1. **Discovery** - Understanding current state
2. **Design** - Creating future state workflows
3. **Implementation** - Building in ClickUp
4. **Optimization** - Continuous improvement

### Process Templates Included

| Process | Category | Description |
|---------|----------|-------------|
| Employee Onboarding | HR | 30-day onboarding workflow |
| Sales Pipeline | Sales | B2B sales process |
| Product Development | Engineering | Scrum/Agile workflow |
| Customer Support | Success | Ticket management |
| Content Calendar | Marketing | Editorial workflow |
| Vendor Management | Operations | Contract tracking |
| OKR Tracking | Planning | Goals management |
| Incident Management | Engineering | Production incidents |

### NPM Automation Scripts

| Script | Command | Description |
|--------|---------|-------------|
| Workspace Audit | `npm run audit` | Analyze workspace structure |
| Generate Report | `npm run report` | Create status/overdue/velocity reports |
| Health Check | `npm run health-check` | Comprehensive health analysis |
| Bulk Create | `npm run bulk-create` | Create tasks from CSV/JSON |
| Setup Process | `node scripts/setup-process.js` | Deploy process templates |

## Usage Examples

### Ask Claude to Design a Process

```
"Help me design an employee onboarding process for my 15-person startup"
```

Claude will:
1. Ask discovery questions about your needs
2. Propose a ClickUp structure (spaces, folders, lists)
3. Define statuses and custom fields
4. Recommend automations
5. Provide implementation scripts

### Generate a Workspace Report

```
"Run a health check on my ClickUp workspace and identify issues"
```

Claude will execute the health-check script and provide:
- Overdue task analysis
- Stale task identification
- Workload distribution
- Recommendations for improvement

### Bulk Task Creation

```
"I have a spreadsheet of 50 tasks to import into ClickUp"
```

Claude will:
1. Request the CSV/JSON file
2. Map columns to ClickUp fields
3. Execute bulk creation with rate limiting
4. Report success/failures

## Workspace Templates

### Startup Foundation (1-10 employees)
- Product Space
- Marketing Space
- Sales Space
- Operations Space

### Growth Stage (10-50 employees)
- Expanded Product Space (Engineering, Design, QA)
- Revenue Space (Sales, Customer Success)
- Marketing Space (Content, Growth, Brand)
- People Operations Space
- Finance & Legal Space
- Company Space (OKRs, Planning)

## API Reference

### ClickUpClient Methods

```javascript
import { ClickUpClient } from './lib/clickup-client.js';

const client = new ClickUpClient(process.env.CLICKUP_API_KEY);

// Workspace
await client.getTeams();
await client.getFullHierarchy(teamId);

// Spaces
await client.getSpaces(teamId);
await client.createSpace(teamId, { name: 'My Space' });

// Folders & Lists
await client.getFolders(spaceId);
await client.createList(folderId, { name: 'My List' });

// Tasks
await client.getTasks(listId, { includeClosed: true });
await client.createTask(listId, { name: 'My Task', priority: 2 });
await client.bulkCreateTasks(listId, tasksArray);

// Custom Fields
await client.getCustomFields(listId);
await client.setCustomFieldValue(taskId, fieldId, value);
```

## Best Practices

### Workspace Organization
- Use consistent naming conventions
- Keep folder depth to 3 levels max
- Archive completed projects regularly

### Custom Fields
- Limit to essential fields only
- Use dropdowns for standardized options
- Create field templates for consistency

### Automations
- Start simple, add complexity gradually
- Document all automations
- Test thoroughly before deploying

## Getting Your API Key

1. Go to ClickUp Settings
2. Navigate to Apps
3. Click "Generate" under API Token
4. Copy the `pk_...` token

## Finding Your Team/Space IDs

Run the audit script to see all IDs:
```bash
npm run audit
```

Or use the API:
```javascript
const client = new ClickUpClient();
const teams = await client.getTeams();
console.log(teams); // Shows team IDs

const spaces = await client.getSpaces(teamId);
console.log(spaces); // Shows space IDs
```

## Troubleshooting

### "API Key Invalid"
- Ensure your API key starts with `pk_`
- Check that the key hasn't been regenerated

### "Rate Limited"
- Add delays between bulk operations
- Use the built-in rate limiting in scripts

### "Permission Denied"
- Verify you have admin access to the workspace
- Check space/folder permissions

## Contributing

To add new process templates, edit:
```
templates/startup-processes.json
```

Follow the existing template structure for consistency.
