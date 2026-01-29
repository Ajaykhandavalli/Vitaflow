#!/usr/bin/env node

/**
 * Bulk Create Tasks Script
 * Create multiple tasks from a CSV file or JSON data
 */

import dotenv from 'dotenv';
import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs';
import csv from 'csv-parser';
import { ClickUpClient } from '../lib/clickup-client.js';
import { program } from 'commander';

dotenv.config();

program
  .name('bulk-create-tasks')
  .description('Bulk create tasks in ClickUp from CSV or JSON')
  .option('-l, --list <listId>', 'Target list ID')
  .option('-f, --file <path>', 'Path to CSV or JSON file')
  .option('-d, --delay <ms>', 'Delay between API calls (ms)', '200')
  .option('--dry-run', 'Preview without creating tasks')
  .parse(process.argv);

const options = program.opts();

async function parseCSV(filePath) {
  return new Promise((resolve, reject) => {
    const tasks = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
        // Map CSV columns to ClickUp task fields
        const task = {
          name: row.name || row.title || row.Name || row.Title,
          description: row.description || row.Description || '',
          priority: mapPriority(row.priority || row.Priority),
          due_date: row.due_date || row.due || row.Due ? new Date(row.due_date || row.due || row.Due).getTime() : null,
          tags: row.tags ? row.tags.split(',').map(t => t.trim()) : [],
          assignees: row.assignees ? row.assignees.split(',').map(a => parseInt(a.trim())) : []
        };

        // Handle custom fields if present
        if (row.custom_fields) {
          try {
            task.custom_fields = JSON.parse(row.custom_fields);
          } catch (e) {
            // Ignore invalid JSON
          }
        }

        tasks.push(task);
      })
      .on('end', () => resolve(tasks))
      .on('error', reject);
  });
}

function mapPriority(priority) {
  if (!priority) return null;

  const priorityMap = {
    'urgent': 1,
    'high': 2,
    'normal': 3,
    'low': 4,
    '1': 1,
    '2': 2,
    '3': 3,
    '4': 4
  };

  return priorityMap[priority.toLowerCase()] || 3;
}

async function parseJSON(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const data = JSON.parse(content);

  // Handle both array and object with tasks property
  const tasks = Array.isArray(data) ? data : data.tasks || [];

  return tasks.map(task => ({
    name: task.name || task.title,
    description: task.description || '',
    priority: mapPriority(task.priority),
    due_date: task.due_date ? new Date(task.due_date).getTime() : null,
    tags: task.tags || [],
    assignees: task.assignees || [],
    custom_fields: task.custom_fields || []
  }));
}

async function bulkCreateTasks() {
  const spinner = ora('Initializing...').start();

  try {
    const listId = options.list || process.env.CLICKUP_DEFAULT_LIST_ID;

    if (!listId) {
      spinner.fail('List ID required. Use --list or set CLICKUP_DEFAULT_LIST_ID');
      process.exit(1);
    }

    if (!options.file) {
      spinner.fail('File path required. Use --file');
      process.exit(1);
    }

    if (!fs.existsSync(options.file)) {
      spinner.fail(`File not found: ${options.file}`);
      process.exit(1);
    }

    // Parse input file
    spinner.text = 'Parsing input file...';
    const ext = options.file.toLowerCase();
    let tasks;

    if (ext.endsWith('.csv')) {
      tasks = await parseCSV(options.file);
    } else if (ext.endsWith('.json')) {
      tasks = await parseJSON(options.file);
    } else {
      spinner.fail('Unsupported file format. Use .csv or .json');
      process.exit(1);
    }

    spinner.succeed(`Parsed ${tasks.length} tasks from file`);

    // Validate tasks
    const validTasks = tasks.filter(t => t.name && t.name.trim());
    const invalidCount = tasks.length - validTasks.length;

    if (invalidCount > 0) {
      console.log(chalk.yellow(`⚠️  Skipping ${invalidCount} tasks with missing names`));
    }

    // Preview mode
    if (options.dryRun) {
      console.log(chalk.bold.blue('\n📋 DRY RUN - Tasks to be created:'));
      console.log(chalk.gray('═'.repeat(50)));

      validTasks.forEach((task, i) => {
        console.log(chalk.cyan(`\n${i + 1}. ${task.name}`));
        if (task.description) console.log(chalk.gray(`   Description: ${task.description.substring(0, 50)}...`));
        if (task.priority) console.log(chalk.gray(`   Priority: ${task.priority}`));
        if (task.due_date) console.log(chalk.gray(`   Due: ${new Date(task.due_date).toLocaleDateString()}`));
        if (task.tags?.length) console.log(chalk.gray(`   Tags: ${task.tags.join(', ')}`));
      });

      console.log(chalk.yellow(`\n✓ Dry run complete. ${validTasks.length} tasks would be created.`));
      process.exit(0);
    }

    // Create tasks
    const client = new ClickUpClient();
    const delay = parseInt(options.delay);

    console.log(chalk.bold.blue('\n🚀 Creating tasks...'));
    console.log(chalk.gray('═'.repeat(50)));

    const results = {
      success: [],
      failed: []
    };

    for (let i = 0; i < validTasks.length; i++) {
      const task = validTasks[i];
      const progressSpinner = ora(`Creating task ${i + 1}/${validTasks.length}: ${task.name}`).start();

      try {
        const created = await client.createTask(listId, task);
        results.success.push({ name: task.name, id: created.id, url: created.url });
        progressSpinner.succeed(`Created: ${task.name}`);

        // Rate limiting delay
        if (delay && i < validTasks.length - 1) {
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      } catch (error) {
        results.failed.push({ name: task.name, error: error.message });
        progressSpinner.fail(`Failed: ${task.name} - ${error.message}`);
      }
    }

    // Print summary
    console.log(chalk.bold.blue('\n\n📊 SUMMARY'));
    console.log(chalk.gray('═'.repeat(50)));
    console.log(chalk.green(`✓ Successfully created: ${results.success.length}`));
    console.log(chalk.red(`✗ Failed: ${results.failed.length}`));

    if (results.failed.length > 0) {
      console.log(chalk.bold.red('\n❌ Failed tasks:'));
      results.failed.forEach(f => {
        console.log(chalk.red(`  • ${f.name}: ${f.error}`));
      });
    }

    // Output created task URLs
    if (results.success.length > 0) {
      console.log(chalk.bold.green('\n✅ Created tasks:'));
      results.success.slice(0, 10).forEach(s => {
        console.log(chalk.green(`  • ${s.name}`));
        console.log(chalk.gray(`    ${s.url}`));
      });

      if (results.success.length > 10) {
        console.log(chalk.gray(`  ... and ${results.success.length - 10} more`));
      }
    }

    return results;

  } catch (error) {
    spinner.fail(`Bulk create failed: ${error.message}`);
    console.error(chalk.red(error.stack));
    process.exit(1);
  }
}

// Run if called directly
bulkCreateTasks();

export { bulkCreateTasks };
