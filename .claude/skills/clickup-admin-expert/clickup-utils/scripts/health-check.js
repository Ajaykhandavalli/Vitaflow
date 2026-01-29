#!/usr/bin/env node

/**
 * Health Check Script
 * Performs comprehensive health checks on your ClickUp workspace
 */

import dotenv from 'dotenv';
import chalk from 'chalk';
import ora from 'ora';
import dayjs from 'dayjs';
import { ClickUpClient } from '../lib/clickup-client.js';

dotenv.config();

const HEALTH_THRESHOLDS = {
  maxTasksPerList: 500,
  maxOverduePercentage: 20,
  minCompletionRate: 60,
  maxStaleTaskDays: 30,
  maxUnassignedPercentage: 30
};

async function runHealthCheck() {
  const spinner = ora('Connecting to ClickUp...').start();

  try {
    const client = new ClickUpClient();
    const teamId = process.env.CLICKUP_TEAM_ID;

    if (!teamId) {
      spinner.fail('CLICKUP_TEAM_ID not set');
      process.exit(1);
    }

    const healthReport = {
      timestamp: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      overallHealth: 'healthy',
      score: 100,
      checks: [],
      warnings: [],
      criticalIssues: []
    };

    // Fetch workspace data
    spinner.text = 'Analyzing workspace structure...';
    const hierarchy = await client.getFullHierarchy(teamId);

    let totalLists = 0;
    let totalTasks = 0;
    let allTasks = [];

    // Collect all tasks from workspace
    for (const space of hierarchy.spaces) {
      // Folderless lists
      for (const list of space.lists) {
        totalLists++;
        try {
          const tasks = await client.getTasks(list.id, { includeClosed: true });
          totalTasks += tasks.length;
          allTasks = allTasks.concat(tasks.map(t => ({ ...t, listName: list.name, spaceName: space.name })));

          // Check 1: List size
          if (tasks.length > HEALTH_THRESHOLDS.maxTasksPerList) {
            healthReport.warnings.push({
              type: 'large_list',
              message: `List "${list.name}" has ${tasks.length} tasks (threshold: ${HEALTH_THRESHOLDS.maxTasksPerList})`,
              location: `${space.name} > ${list.name}`,
              severity: 'warning'
            });
            healthReport.score -= 5;
          }
        } catch (error) {
          healthReport.warnings.push({
            type: 'access_error',
            message: `Could not access list "${list.name}": ${error.message}`,
            severity: 'warning'
          });
        }
      }

      // Folder lists
      for (const folder of space.folders) {
        for (const list of folder.lists) {
          totalLists++;
          try {
            const tasks = await client.getTasks(list.id, { includeClosed: true });
            totalTasks += tasks.length;
            allTasks = allTasks.concat(tasks.map(t => ({
              ...t,
              listName: list.name,
              folderName: folder.name,
              spaceName: space.name
            })));

            if (tasks.length > HEALTH_THRESHOLDS.maxTasksPerList) {
              healthReport.warnings.push({
                type: 'large_list',
                message: `List "${list.name}" has ${tasks.length} tasks`,
                location: `${space.name} > ${folder.name} > ${list.name}`,
                severity: 'warning'
              });
              healthReport.score -= 5;
            }
          } catch (error) {
            // Skip inaccessible lists
          }
        }
      }
    }

    spinner.text = 'Running health checks...';

    // Check 2: Overdue tasks
    const now = dayjs();
    const openTasks = allTasks.filter(t => t.status?.type !== 'closed');
    const overdueTasks = openTasks.filter(t => {
      if (!t.due_date) return false;
      return dayjs(parseInt(t.due_date)).isBefore(now);
    });

    const overduePercentage = openTasks.length > 0
      ? (overdueTasks.length / openTasks.length) * 100
      : 0;

    healthReport.checks.push({
      name: 'Overdue Tasks',
      status: overduePercentage <= HEALTH_THRESHOLDS.maxOverduePercentage ? 'pass' : 'fail',
      value: `${overduePercentage.toFixed(1)}%`,
      threshold: `${HEALTH_THRESHOLDS.maxOverduePercentage}%`,
      details: `${overdueTasks.length} of ${openTasks.length} open tasks are overdue`
    });

    if (overduePercentage > HEALTH_THRESHOLDS.maxOverduePercentage) {
      healthReport.criticalIssues.push({
        type: 'high_overdue',
        message: `${overduePercentage.toFixed(1)}% of tasks are overdue`,
        severity: 'critical'
      });
      healthReport.score -= 20;
    }

    // Check 3: Completion rate (last 30 days)
    const thirtyDaysAgo = now.subtract(30, 'day');
    const recentTasks = allTasks.filter(t => {
      const created = dayjs(parseInt(t.date_created));
      return created.isAfter(thirtyDaysAgo);
    });

    const recentCompleted = recentTasks.filter(t => t.status?.type === 'closed');
    const completionRate = recentTasks.length > 0
      ? (recentCompleted.length / recentTasks.length) * 100
      : 100;

    healthReport.checks.push({
      name: 'Completion Rate (30 days)',
      status: completionRate >= HEALTH_THRESHOLDS.minCompletionRate ? 'pass' : 'fail',
      value: `${completionRate.toFixed(1)}%`,
      threshold: `${HEALTH_THRESHOLDS.minCompletionRate}%`,
      details: `${recentCompleted.length} of ${recentTasks.length} recent tasks completed`
    });

    if (completionRate < HEALTH_THRESHOLDS.minCompletionRate) {
      healthReport.warnings.push({
        type: 'low_completion',
        message: `Completion rate is ${completionRate.toFixed(1)}%`,
        severity: 'warning'
      });
      healthReport.score -= 10;
    }

    // Check 4: Stale tasks (no updates in 30+ days)
    const staleTasks = openTasks.filter(t => {
      const updated = dayjs(parseInt(t.date_updated));
      return now.diff(updated, 'day') > HEALTH_THRESHOLDS.maxStaleTaskDays;
    });

    const stalePercentage = openTasks.length > 0
      ? (staleTasks.length / openTasks.length) * 100
      : 0;

    healthReport.checks.push({
      name: 'Stale Tasks',
      status: stalePercentage <= 20 ? 'pass' : 'fail',
      value: `${staleTasks.length} tasks`,
      threshold: '20% of open tasks',
      details: `${staleTasks.length} tasks haven't been updated in ${HEALTH_THRESHOLDS.maxStaleTaskDays}+ days`
    });

    if (staleTasks.length > openTasks.length * 0.2) {
      healthReport.warnings.push({
        type: 'stale_tasks',
        message: `${staleTasks.length} tasks haven't been updated in 30+ days`,
        severity: 'warning'
      });
      healthReport.score -= 10;
    }

    // Check 5: Unassigned tasks
    const unassignedTasks = openTasks.filter(t => !t.assignees || t.assignees.length === 0);
    const unassignedPercentage = openTasks.length > 0
      ? (unassignedTasks.length / openTasks.length) * 100
      : 0;

    healthReport.checks.push({
      name: 'Unassigned Tasks',
      status: unassignedPercentage <= HEALTH_THRESHOLDS.maxUnassignedPercentage ? 'pass' : 'fail',
      value: `${unassignedPercentage.toFixed(1)}%`,
      threshold: `${HEALTH_THRESHOLDS.maxUnassignedPercentage}%`,
      details: `${unassignedTasks.length} of ${openTasks.length} open tasks are unassigned`
    });

    if (unassignedPercentage > HEALTH_THRESHOLDS.maxUnassignedPercentage) {
      healthReport.warnings.push({
        type: 'high_unassigned',
        message: `${unassignedPercentage.toFixed(1)}% of tasks are unassigned`,
        severity: 'warning'
      });
      healthReport.score -= 10;
    }

    // Check 6: Tasks without due dates
    const noDueDateTasks = openTasks.filter(t => !t.due_date);
    const noDueDatePercentage = openTasks.length > 0
      ? (noDueDateTasks.length / openTasks.length) * 100
      : 0;

    healthReport.checks.push({
      name: 'Tasks Without Due Dates',
      status: noDueDatePercentage <= 40 ? 'pass' : 'fail',
      value: `${noDueDatePercentage.toFixed(1)}%`,
      threshold: '40%',
      details: `${noDueDateTasks.length} open tasks have no due date`
    });

    if (noDueDatePercentage > 40) {
      healthReport.warnings.push({
        type: 'missing_due_dates',
        message: `${noDueDatePercentage.toFixed(1)}% of tasks have no due date`,
        severity: 'warning'
      });
      healthReport.score -= 5;
    }

    // Determine overall health
    if (healthReport.score >= 90) {
      healthReport.overallHealth = 'excellent';
    } else if (healthReport.score >= 70) {
      healthReport.overallHealth = 'healthy';
    } else if (healthReport.score >= 50) {
      healthReport.overallHealth = 'needs_attention';
    } else {
      healthReport.overallHealth = 'critical';
    }

    healthReport.score = Math.max(0, healthReport.score);

    // Print report
    spinner.succeed('Health check complete\n');

    const healthColors = {
      excellent: 'green',
      healthy: 'cyan',
      needs_attention: 'yellow',
      critical: 'red'
    };

    console.log(chalk.bold.blue('🏥 WORKSPACE HEALTH CHECK'));
    console.log(chalk.gray('═'.repeat(60)));

    const healthColor = healthColors[healthReport.overallHealth];
    console.log(`\nOverall Health: ${chalk[healthColor].bold(healthReport.overallHealth.toUpperCase())}`);
    console.log(`Health Score:   ${chalk[healthColor].bold(healthReport.score + '/100')}`);

    console.log(chalk.bold('\n📋 Check Results:'));
    console.log(chalk.gray('─'.repeat(60)));

    healthReport.checks.forEach(check => {
      const icon = check.status === 'pass' ? chalk.green('✓') : chalk.red('✗');
      const valueColor = check.status === 'pass' ? 'green' : 'red';
      console.log(`${icon} ${check.name.padEnd(30)} ${chalk[valueColor](check.value.padStart(12))}`);
      console.log(chalk.gray(`  ${check.details}`));
    });

    if (healthReport.criticalIssues.length > 0) {
      console.log(chalk.bold.red('\n🚨 Critical Issues:'));
      healthReport.criticalIssues.forEach(issue => {
        console.log(chalk.red(`  • ${issue.message}`));
      });
    }

    if (healthReport.warnings.length > 0) {
      console.log(chalk.bold.yellow('\n⚠️  Warnings:'));
      healthReport.warnings.forEach(warning => {
        console.log(chalk.yellow(`  • ${warning.message}`));
        if (warning.location) {
          console.log(chalk.gray(`    Location: ${warning.location}`));
        }
      });
    }

    // Recommendations
    console.log(chalk.bold.blue('\n💡 Recommendations:'));
    if (overduePercentage > 10) {
      console.log(chalk.cyan('  • Review and update overdue tasks or adjust due dates'));
    }
    if (staleTasks.length > 5) {
      console.log(chalk.cyan('  • Archive or update stale tasks that haven\'t been touched in 30+ days'));
    }
    if (unassignedPercentage > 20) {
      console.log(chalk.cyan('  • Assign owners to unassigned tasks for accountability'));
    }
    if (noDueDatePercentage > 30) {
      console.log(chalk.cyan('  • Add due dates to tasks to improve planning and tracking'));
    }
    if (healthReport.score >= 90) {
      console.log(chalk.green('  • Great job! Keep up the excellent workspace hygiene!'));
    }

    console.log(chalk.gray('\n' + '═'.repeat(60)));
    console.log(chalk.gray(`Check completed at ${healthReport.timestamp}`));

    return healthReport;

  } catch (error) {
    spinner.fail(`Health check failed: ${error.message}`);
    console.error(chalk.red(error.stack));
    process.exit(1);
  }
}

// Run if called directly
runHealthCheck();

export { runHealthCheck };
