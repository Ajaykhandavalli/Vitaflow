#!/usr/bin/env node

/**
 * Setup Process Script
 * Creates ClickUp structures from process templates
 */

import dotenv from 'dotenv';
import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import inquirer from 'inquirer';
import { ClickUpClient } from '../lib/clickup-client.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load process templates
const templatesPath = path.join(__dirname, '..', '..', 'templates', 'startup-processes.json');
const templates = JSON.parse(fs.readFileSync(templatesPath, 'utf-8'));

async function listAvailableProcesses() {
  console.log(chalk.bold.blue('\n📋 Available Process Templates:\n'));

  const processes = Object.entries(templates.processes);
  processes.forEach(([key, process], index) => {
    console.log(chalk.cyan(`  ${index + 1}. ${process.name}`));
    console.log(chalk.gray(`     ${process.description}`));
    console.log(chalk.gray(`     Category: ${process.category}`));
    console.log('');
  });

  console.log(chalk.bold.blue('\n🏗️  Workspace Templates:\n'));

  const workspaces = Object.entries(templates.workspace_templates);
  workspaces.forEach(([key, template], index) => {
    console.log(chalk.cyan(`  ${index + 1}. ${template.name}`));
    console.log(chalk.gray(`     ${template.description}`));
    console.log('');
  });
}

async function setupProcess(processKey, targetSpaceId) {
  const spinner = ora('Initializing...').start();

  try {
    const client = new ClickUpClient();
    const process = templates.processes[processKey];

    if (!process) {
      spinner.fail(`Process template "${processKey}" not found`);
      process.exit(1);
    }

    spinner.text = `Setting up: ${process.name}`;

    // Get or create space
    let spaceId = targetSpaceId;
    if (!spaceId) {
      const teamId = process.env.CLICKUP_TEAM_ID;
      const spaces = await client.getSpaces(teamId);
      const existingSpace = spaces.find(s => s.name === process.space);

      if (existingSpace) {
        spaceId = existingSpace.id;
        spinner.text = `Using existing space: ${process.space}`;
      } else {
        spinner.text = `Creating space: ${process.space}`;
        const newSpace = await client.createSpace(teamId, {
          name: process.space,
          multiple_assignees: true,
          features: {
            due_dates: { enabled: true },
            time_tracking: { enabled: true },
            tags: { enabled: true },
            time_estimates: { enabled: true },
            custom_fields: { enabled: true }
          }
        });
        spaceId = newSpace.id;
      }
    }

    // Get or create folder
    spinner.text = `Setting up folder: ${process.folder}`;
    const folders = await client.getFolders(spaceId);
    let folder = folders.find(f => f.name === process.folder);

    if (!folder) {
      folder = await client.createFolder(spaceId, { name: process.folder });
    }

    // Create list with statuses
    spinner.text = `Creating list: ${process.list_name}`;

    const listData = {
      name: process.list_name,
      content: process.description,
      status: process.statuses[0].name
    };

    const list = await client.createList(folder.id, listData);

    // Note: Custom statuses and fields need to be created via the UI or
    // using advanced API features. This script creates the structure.

    spinner.succeed(`Process "${process.name}" set up successfully!`);

    console.log(chalk.bold.green('\n✅ Created Structure:'));
    console.log(chalk.gray('─'.repeat(50)));
    console.log(`  Space:  ${process.space}`);
    console.log(`  Folder: ${process.folder}`);
    console.log(`  List:   ${process.list_name}`);

    console.log(chalk.bold.yellow('\n⚠️  Manual Steps Required:'));
    console.log(chalk.gray('─'.repeat(50)));
    console.log('  1. Go to the list in ClickUp');
    console.log('  2. Configure statuses:');
    process.statuses.forEach(status => {
      console.log(chalk.gray(`     • ${status.name}`));
    });

    console.log('  3. Add custom fields:');
    process.custom_fields.forEach(field => {
      console.log(chalk.gray(`     • ${field.name} (${field.type})`));
    });

    if (process.automations && process.automations.length > 0) {
      console.log('  4. Set up automations:');
      process.automations.forEach(auto => {
        console.log(chalk.gray(`     • ${auto.trigger} → ${auto.action}`));
      });
    }

    // Create task templates if desired
    if (process.task_templates && process.task_templates.length > 0) {
      const { createTasks } = await inquirer.prompt([{
        type: 'confirm',
        name: 'createTasks',
        message: 'Would you like to create template tasks?',
        default: false
      }]);

      if (createTasks) {
        spinner.start('Creating template tasks...');

        for (const taskTemplate of process.task_templates) {
          try {
            await client.createTask(list.id, {
              name: taskTemplate.name,
              description: taskTemplate.description || '',
              // Status will default to first status
            });
            await new Promise(resolve => setTimeout(resolve, 200)); // Rate limiting
          } catch (error) {
            console.log(chalk.yellow(`  Warning: Could not create task "${taskTemplate.name}"`));
          }
        }

        spinner.succeed(`Created ${process.task_templates.length} template tasks`);
      }
    }

    return {
      spaceId,
      folderId: folder.id,
      listId: list.id,
      process: process.name
    };

  } catch (error) {
    spinner.fail(`Setup failed: ${error.message}`);
    console.error(chalk.red(error.stack));
    process.exit(1);
  }
}

async function interactiveSetup() {
  console.log(chalk.bold.blue('\n🚀 ClickUp Process Setup Wizard\n'));

  // Choose setup type
  const { setupType } = await inquirer.prompt([{
    type: 'list',
    name: 'setupType',
    message: 'What would you like to set up?',
    choices: [
      { name: 'Individual Process', value: 'process' },
      { name: 'Full Workspace Template', value: 'workspace' },
      { name: 'View Available Templates', value: 'list' }
    ]
  }]);

  if (setupType === 'list') {
    await listAvailableProcesses();
    return;
  }

  if (setupType === 'workspace') {
    console.log(chalk.yellow('\n⚠️  Workspace templates create multiple spaces and require careful planning.'));
    console.log(chalk.gray('   Contact your ClickUp admin to set up a full workspace template.\n'));

    const workspaceChoices = Object.entries(templates.workspace_templates).map(([key, template]) => ({
      name: `${template.name} - ${template.description}`,
      value: key
    }));

    const { templateKey } = await inquirer.prompt([{
      type: 'list',
      name: 'templateKey',
      message: 'Which workspace template would you like to view?',
      choices: workspaceChoices
    }]);

    const template = templates.workspace_templates[templateKey];
    console.log(chalk.bold.blue(`\n📊 ${template.name} Structure:\n`));

    template.spaces.forEach(space => {
      console.log(chalk.cyan(`📁 ${space.name}`));
      space.folders.forEach(folder => {
        console.log(chalk.yellow(`  📂 ${folder.name}`));
        folder.lists.forEach(list => {
          console.log(chalk.gray(`    📋 ${list}`));
        });
      });
    });

    return;
  }

  // Individual process setup
  const processChoices = Object.entries(templates.processes).map(([key, process]) => ({
    name: `${process.name} (${process.category})`,
    value: key
  }));

  const { processKey } = await inquirer.prompt([{
    type: 'list',
    name: 'processKey',
    message: 'Which process would you like to set up?',
    choices: processChoices
  }]);

  const { confirm } = await inquirer.prompt([{
    type: 'confirm',
    name: 'confirm',
    message: `Ready to set up "${templates.processes[processKey].name}"?`,
    default: true
  }]);

  if (confirm) {
    await setupProcess(processKey);
  }
}

// Main execution
const args = process.argv.slice(2);

if (args[0] === '--list') {
  listAvailableProcesses();
} else if (args[0] === '--process' && args[1]) {
  setupProcess(args[1], args[2]);
} else {
  interactiveSetup();
}

export { setupProcess, listAvailableProcesses };
