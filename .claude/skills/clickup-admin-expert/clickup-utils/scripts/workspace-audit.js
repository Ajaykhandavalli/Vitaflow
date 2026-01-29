#!/usr/bin/env node

/**
 * Workspace Audit Script
 * Analyzes your ClickUp workspace structure and provides recommendations
 */

import dotenv from 'dotenv';
import chalk from 'chalk';
import ora from 'ora';
import { ClickUpClient } from '../lib/clickup-client.js';
import dayjs from 'dayjs';

dotenv.config();

async function auditWorkspace() {
  const spinner = ora('Connecting to ClickUp...').start();

  try {
    const client = new ClickUpClient();
    const teamId = process.env.CLICKUP_TEAM_ID;

    if (!teamId) {
      spinner.fail('CLICKUP_TEAM_ID not set in environment');
      process.exit(1);
    }

    spinner.text = 'Fetching workspace hierarchy...';
    const hierarchy = await client.getFullHierarchy(teamId);

    spinner.succeed('Workspace data retrieved successfully\n');

    // Generate audit report
    const report = {
      timestamp: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      summary: {
        totalSpaces: 0,
        totalFolders: 0,
        totalLists: 0,
        totalTasks: 0
      },
      issues: [],
      recommendations: [],
      spaces: []
    };

    console.log(chalk.bold.blue('\n📊 WORKSPACE AUDIT REPORT'));
    console.log(chalk.gray('═'.repeat(50)));

    for (const space of hierarchy.spaces) {
      report.summary.totalSpaces++;
      const spaceReport = {
        name: space.name,
        id: space.id,
        folders: space.folders.length,
        folderlessLists: space.lists.length,
        totalLists: 0,
        totalTasks: 0,
        issues: []
      };

      console.log(chalk.bold.cyan(`\n📁 Space: ${space.name}`));

      // Check space naming convention
      if (!space.name.match(/^[A-Z]/)) {
        spaceReport.issues.push('Space name should start with capital letter');
        report.issues.push(`Space "${space.name}": Name should start with capital letter`);
      }

      // Audit folders
      for (const folder of space.folders) {
        report.summary.totalFolders++;
        spaceReport.totalLists += folder.lists.length;
        report.summary.totalLists += folder.lists.length;

        console.log(chalk.yellow(`  📂 Folder: ${folder.name} (${folder.lists.length} lists)`));

        // Check for empty folders
        if (folder.lists.length === 0) {
          spaceReport.issues.push(`Empty folder: ${folder.name}`);
          report.issues.push(`Space "${space.name}" > Folder "${folder.name}": Empty folder`);
        }

        // Audit lists in folders
        for (const list of folder.lists) {
          console.log(chalk.gray(`    📋 List: ${list.name} (${list.task_count || 0} tasks)`));
          report.summary.totalTasks += list.task_count || 0;
          spaceReport.totalTasks += list.task_count || 0;

          // Check for lists with too many tasks
          if (list.task_count > 500) {
            spaceReport.issues.push(`Large list: ${list.name} has ${list.task_count} tasks`);
            report.issues.push(`List "${list.name}": Consider splitting (${list.task_count} tasks)`);
          }
        }
      }

      // Audit folderless lists
      if (space.lists.length > 0) {
        console.log(chalk.yellow('  📋 Folderless Lists:'));
        for (const list of space.lists) {
          report.summary.totalLists++;
          spaceReport.totalLists++;
          console.log(chalk.gray(`    📋 ${list.name} (${list.task_count || 0} tasks)`));
          report.summary.totalTasks += list.task_count || 0;
          spaceReport.totalTasks += list.task_count || 0;
        }

        // Recommend organizing folderless lists
        if (space.lists.length > 5) {
          spaceReport.issues.push(`${space.lists.length} folderless lists - consider organizing into folders`);
          report.recommendations.push(`Space "${space.name}": Organize ${space.lists.length} folderless lists into folders`);
        }
      }

      report.spaces.push(spaceReport);
    }

    // Print summary
    console.log(chalk.bold.blue('\n\n📈 SUMMARY'));
    console.log(chalk.gray('═'.repeat(50)));
    console.log(`  Spaces:  ${report.summary.totalSpaces}`);
    console.log(`  Folders: ${report.summary.totalFolders}`);
    console.log(`  Lists:   ${report.summary.totalLists}`);
    console.log(`  Tasks:   ${report.summary.totalTasks}`);

    // Print issues
    if (report.issues.length > 0) {
      console.log(chalk.bold.red('\n\n⚠️  ISSUES FOUND'));
      console.log(chalk.gray('═'.repeat(50)));
      report.issues.forEach(issue => {
        console.log(chalk.red(`  • ${issue}`));
      });
    }

    // Print recommendations
    if (report.recommendations.length > 0) {
      console.log(chalk.bold.yellow('\n\n💡 RECOMMENDATIONS'));
      console.log(chalk.gray('═'.repeat(50)));
      report.recommendations.forEach(rec => {
        console.log(chalk.yellow(`  • ${rec}`));
      });
    }

    // General best practice recommendations
    console.log(chalk.bold.green('\n\n✅ BEST PRACTICES CHECK'));
    console.log(chalk.gray('═'.repeat(50)));

    const avgTasksPerList = report.summary.totalTasks / report.summary.totalLists || 0;
    console.log(`  Average tasks per list: ${avgTasksPerList.toFixed(1)}`);

    if (avgTasksPerList > 100) {
      console.log(chalk.yellow('  ⚠️  Consider breaking down lists with many tasks'));
    } else {
      console.log(chalk.green('  ✓ Task distribution looks healthy'));
    }

    if (report.summary.totalFolders < report.summary.totalSpaces * 2) {
      console.log(chalk.yellow('  ⚠️  Consider using more folders to organize lists'));
    } else {
      console.log(chalk.green('  ✓ Folder usage looks good'));
    }

    console.log(chalk.gray('\n' + '═'.repeat(50)));
    console.log(chalk.gray(`Audit completed at ${report.timestamp}`));

    return report;

  } catch (error) {
    spinner.fail(`Audit failed: ${error.message}`);
    console.error(chalk.red(error.stack));
    process.exit(1);
  }
}

// Run if called directly
auditWorkspace();

export { auditWorkspace };
