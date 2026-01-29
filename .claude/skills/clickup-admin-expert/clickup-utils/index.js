/**
 * ClickUp Admin Utils
 * Main entry point for the ClickUp administration toolkit
 */

export { ClickUpClient } from './lib/clickup-client.js';
export { auditWorkspace } from './scripts/workspace-audit.js';
export { bulkCreateTasks } from './scripts/bulk-create-tasks.js';
export { generateReport } from './scripts/generate-report.js';
export { runHealthCheck } from './scripts/health-check.js';
export { setupProcess, listAvailableProcesses } from './scripts/setup-process.js';

// Quick access helpers
export async function createClient() {
  const { ClickUpClient } = await import('./lib/clickup-client.js');
  return new ClickUpClient();
}

// Export all scripts for direct access
export const scripts = {
  audit: './scripts/workspace-audit.js',
  bulkCreate: './scripts/bulk-create-tasks.js',
  report: './scripts/generate-report.js',
  healthCheck: './scripts/health-check.js',
  setupProcess: './scripts/setup-process.js'
};
