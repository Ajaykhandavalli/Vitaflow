#!/usr/bin/env node

/**
 * Generate Report Script
 * Creates comprehensive reports on tasks, progress, and metrics
 */

import dotenv from 'dotenv';
import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs';
import path from 'path';
import dayjs from 'dayjs';
import { ClickUpClient } from '../lib/clickup-client.js';
import { program } from 'commander';
import { Parser } from 'json2csv';

dotenv.config();

program
  .name('generate-report')
  .description('Generate various reports from ClickUp data')
  .option('-l, --list <listId>', 'Target list ID for list-specific reports')
  .option('-t, --type <type>', 'Report type: status, overdue, velocity, team, all', 'all')
  .option('-o, --output <format>', 'Output format: console, json, csv', 'console')
  .option('-d, --dir <path>', 'Output directory for file exports', './reports')
  .option('--days <number>', 'Number of days to analyze', '30')
  .parse(process.argv);

const options = program.opts();

async function getTasksForReport(client, listId) {
  const tasks = await client.getTasks(listId, {
    includeClosed: true,
    subtasks: true
  });
  return tasks;
}

function generateStatusReport(tasks) {
  const report = {
    title: 'Task Status Distribution',
    generated: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    totalTasks: tasks.length,
    byStatus: {},
    byPriority: {}
  };

  tasks.forEach(task => {
    // Count by status
    const status = task.status?.status || 'Unknown';
    report.byStatus[status] = (report.byStatus[status] || 0) + 1;

    // Count by priority
    const priority = task.priority?.priority || 'none';
    report.byPriority[priority] = (report.byPriority[priority] || 0) + 1;
  });

  // Calculate percentages
  report.statusPercentages = {};
  Object.entries(report.byStatus).forEach(([status, count]) => {
    report.statusPercentages[status] = ((count / report.totalTasks) * 100).toFixed(1) + '%';
  });

  return report;
}

function generateOverdueReport(tasks) {
  const now = dayjs();
  const overdueTasks = tasks.filter(task => {
    if (!task.due_date) return false;
    const dueDate = dayjs(parseInt(task.due_date));
    const isClosed = task.status?.type === 'closed';
    return dueDate.isBefore(now) && !isClosed;
  });

  const report = {
    title: 'Overdue Tasks Report',
    generated: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    totalOverdue: overdueTasks.length,
    tasks: overdueTasks.map(task => ({
      name: task.name,
      id: task.id,
      status: task.status?.status,
      dueDate: dayjs(parseInt(task.due_date)).format('YYYY-MM-DD'),
      daysOverdue: now.diff(dayjs(parseInt(task.due_date)), 'day'),
      assignees: task.assignees?.map(a => a.username || a.email).join(', ') || 'Unassigned',
      priority: task.priority?.priority || 'none',
      url: task.url
    })).sort((a, b) => b.daysOverdue - a.daysOverdue)
  };

  // Severity breakdown
  report.bySeverity = {
    critical: report.tasks.filter(t => t.daysOverdue > 14).length,
    high: report.tasks.filter(t => t.daysOverdue > 7 && t.daysOverdue <= 14).length,
    medium: report.tasks.filter(t => t.daysOverdue > 3 && t.daysOverdue <= 7).length,
    low: report.tasks.filter(t => t.daysOverdue <= 3).length
  };

  return report;
}

function generateVelocityReport(tasks, days) {
  const now = dayjs();
  const startDate = now.subtract(days, 'day');

  const report = {
    title: `Velocity Report (Last ${days} Days)`,
    generated: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    period: {
      start: startDate.format('YYYY-MM-DD'),
      end: now.format('YYYY-MM-DD'),
      days: days
    },
    metrics: {
      tasksCreated: 0,
      tasksCompleted: 0,
      completionRate: 0,
      avgCompletionTime: 0
    },
    dailyBreakdown: {},
    weeklyTrend: []
  };

  // Tasks created in period
  const createdInPeriod = tasks.filter(task => {
    const created = dayjs(parseInt(task.date_created));
    return created.isAfter(startDate);
  });
  report.metrics.tasksCreated = createdInPeriod.length;

  // Tasks completed in period
  const completedInPeriod = tasks.filter(task => {
    if (task.status?.type !== 'closed') return false;
    const updated = dayjs(parseInt(task.date_updated));
    return updated.isAfter(startDate);
  });
  report.metrics.tasksCompleted = completedInPeriod.length;

  // Completion rate
  if (report.metrics.tasksCreated > 0) {
    report.metrics.completionRate = ((report.metrics.tasksCompleted / report.metrics.tasksCreated) * 100).toFixed(1);
  }

  // Daily breakdown
  for (let i = 0; i < days; i++) {
    const date = now.subtract(i, 'day').format('YYYY-MM-DD');
    const created = createdInPeriod.filter(t =>
      dayjs(parseInt(t.date_created)).format('YYYY-MM-DD') === date
    ).length;
    const completed = completedInPeriod.filter(t =>
      dayjs(parseInt(t.date_updated)).format('YYYY-MM-DD') === date
    ).length;

    report.dailyBreakdown[date] = { created, completed };
  }

  // Weekly trend (last 4 weeks)
  for (let week = 0; week < 4; week++) {
    const weekStart = now.subtract(week * 7, 'day').subtract(7, 'day');
    const weekEnd = now.subtract(week * 7, 'day');

    const weekCreated = createdInPeriod.filter(t => {
      const created = dayjs(parseInt(t.date_created));
      return created.isAfter(weekStart) && created.isBefore(weekEnd);
    }).length;

    const weekCompleted = completedInPeriod.filter(t => {
      const updated = dayjs(parseInt(t.date_updated));
      return updated.isAfter(weekStart) && updated.isBefore(weekEnd);
    }).length;

    report.weeklyTrend.unshift({
      week: `Week ${4 - week}`,
      start: weekStart.format('MM/DD'),
      end: weekEnd.format('MM/DD'),
      created: weekCreated,
      completed: weekCompleted
    });
  }

  return report;
}

function generateTeamReport(tasks) {
  const report = {
    title: 'Team Workload Report',
    generated: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    totalTasks: tasks.length,
    unassigned: 0,
    byAssignee: {}
  };

  tasks.forEach(task => {
    if (!task.assignees || task.assignees.length === 0) {
      report.unassigned++;
      return;
    }

    task.assignees.forEach(assignee => {
      const name = assignee.username || assignee.email || 'Unknown';
      if (!report.byAssignee[name]) {
        report.byAssignee[name] = {
          total: 0,
          open: 0,
          inProgress: 0,
          completed: 0,
          overdue: 0
        };
      }

      report.byAssignee[name].total++;

      const statusType = task.status?.type;
      if (statusType === 'closed' || statusType === 'done') {
        report.byAssignee[name].completed++;
      } else if (statusType === 'custom' && task.status?.status?.toLowerCase().includes('progress')) {
        report.byAssignee[name].inProgress++;
      } else {
        report.byAssignee[name].open++;
      }

      // Check overdue
      if (task.due_date && dayjs(parseInt(task.due_date)).isBefore(dayjs()) &&
          statusType !== 'closed') {
        report.byAssignee[name].overdue++;
      }
    });
  });

  return report;
}

function printStatusReport(report) {
  console.log(chalk.bold.blue(`\n📊 ${report.title}`));
  console.log(chalk.gray('═'.repeat(50)));
  console.log(`Total Tasks: ${report.totalTasks}\n`);

  console.log(chalk.bold('By Status:'));
  Object.entries(report.byStatus).forEach(([status, count]) => {
    const percentage = report.statusPercentages[status];
    const bar = '█'.repeat(Math.round((count / report.totalTasks) * 30));
    console.log(`  ${status.padEnd(20)} ${String(count).padStart(4)} ${percentage.padStart(7)} ${chalk.cyan(bar)}`);
  });

  console.log(chalk.bold('\nBy Priority:'));
  const priorityColors = { urgent: 'red', high: 'yellow', normal: 'blue', low: 'gray', none: 'gray' };
  Object.entries(report.byPriority).forEach(([priority, count]) => {
    const color = priorityColors[priority] || 'white';
    console.log(chalk[color](`  ${priority.padEnd(20)} ${count}`));
  });
}

function printOverdueReport(report) {
  console.log(chalk.bold.red(`\n⚠️  ${report.title}`));
  console.log(chalk.gray('═'.repeat(50)));
  console.log(`Total Overdue: ${report.totalOverdue}\n`);

  console.log(chalk.bold('By Severity:'));
  console.log(chalk.red(`  Critical (>14 days): ${report.bySeverity.critical}`));
  console.log(chalk.yellow(`  High (8-14 days):    ${report.bySeverity.high}`));
  console.log(chalk.blue(`  Medium (4-7 days):   ${report.bySeverity.medium}`));
  console.log(chalk.gray(`  Low (1-3 days):      ${report.bySeverity.low}`));

  if (report.tasks.length > 0) {
    console.log(chalk.bold('\nTop 10 Overdue Tasks:'));
    report.tasks.slice(0, 10).forEach((task, i) => {
      const color = task.daysOverdue > 14 ? 'red' : task.daysOverdue > 7 ? 'yellow' : 'white';
      console.log(chalk[color](`  ${i + 1}. ${task.name}`));
      console.log(chalk.gray(`     ${task.daysOverdue} days overdue | Due: ${task.dueDate} | ${task.assignees}`));
    });
  }
}

function printVelocityReport(report) {
  console.log(chalk.bold.green(`\n📈 ${report.title}`));
  console.log(chalk.gray('═'.repeat(50)));
  console.log(`Period: ${report.period.start} to ${report.period.end}\n`);

  console.log(chalk.bold('Metrics:'));
  console.log(`  Tasks Created:    ${report.metrics.tasksCreated}`);
  console.log(`  Tasks Completed:  ${report.metrics.tasksCompleted}`);
  console.log(`  Completion Rate:  ${report.metrics.completionRate}%`);

  console.log(chalk.bold('\nWeekly Trend:'));
  report.weeklyTrend.forEach(week => {
    const netChange = week.completed - week.created;
    const netColor = netChange >= 0 ? 'green' : 'red';
    console.log(`  ${week.week} (${week.start}-${week.end}): Created: ${week.created}, Completed: ${week.completed}, Net: ${chalk[netColor](netChange)}`);
  });
}

function printTeamReport(report) {
  console.log(chalk.bold.cyan(`\n👥 ${report.title}`));
  console.log(chalk.gray('═'.repeat(50)));
  console.log(`Total Tasks: ${report.totalTasks}`);
  console.log(`Unassigned:  ${report.unassigned}\n`);

  console.log(chalk.bold('By Team Member:'));
  const sortedMembers = Object.entries(report.byAssignee)
    .sort(([, a], [, b]) => b.total - a.total);

  console.log('  ' + 'Name'.padEnd(25) + 'Total'.padStart(7) + 'Open'.padStart(7) +
    'InProg'.padStart(8) + 'Done'.padStart(7) + 'Overdue'.padStart(9));
  console.log(chalk.gray('  ' + '-'.repeat(63)));

  sortedMembers.forEach(([name, stats]) => {
    const overdueColor = stats.overdue > 0 ? 'red' : 'green';
    console.log(
      `  ${name.padEnd(25)}` +
      `${String(stats.total).padStart(7)}` +
      `${String(stats.open).padStart(7)}` +
      `${String(stats.inProgress).padStart(8)}` +
      `${String(stats.completed).padStart(7)}` +
      chalk[overdueColor](`${String(stats.overdue).padStart(9)}`)
    );
  });
}

async function exportReport(report, format, dir, type) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const filename = `clickup-${type}-report-${dayjs().format('YYYY-MM-DD-HHmmss')}`;

  if (format === 'json') {
    const filepath = path.join(dir, `${filename}.json`);
    fs.writeFileSync(filepath, JSON.stringify(report, null, 2));
    console.log(chalk.green(`\n✓ Report exported to: ${filepath}`));
  } else if (format === 'csv') {
    // Flatten report for CSV
    let csvData;
    if (type === 'overdue') {
      csvData = report.tasks;
    } else if (type === 'team') {
      csvData = Object.entries(report.byAssignee).map(([name, stats]) => ({
        name,
        ...stats
      }));
    } else if (type === 'status') {
      csvData = Object.entries(report.byStatus).map(([status, count]) => ({
        status,
        count,
        percentage: report.statusPercentages[status]
      }));
    } else {
      csvData = [report];
    }

    const parser = new Parser();
    const csvContent = parser.parse(csvData);
    const filepath = path.join(dir, `${filename}.csv`);
    fs.writeFileSync(filepath, csvContent);
    console.log(chalk.green(`\n✓ Report exported to: ${filepath}`));
  }
}

async function generateReport() {
  const spinner = ora('Initializing...').start();

  try {
    const client = new ClickUpClient();
    const listId = options.list || process.env.CLICKUP_DEFAULT_LIST_ID;

    if (!listId) {
      spinner.fail('List ID required. Use --list or set CLICKUP_DEFAULT_LIST_ID');
      process.exit(1);
    }

    spinner.text = 'Fetching tasks...';
    const tasks = await getTasksForReport(client, listId);
    spinner.succeed(`Retrieved ${tasks.length} tasks`);

    const reportType = options.type.toLowerCase();
    const days = parseInt(options.days);
    const reports = {};

    // Generate requested reports
    if (reportType === 'all' || reportType === 'status') {
      reports.status = generateStatusReport(tasks);
      if (options.output === 'console') printStatusReport(reports.status);
    }

    if (reportType === 'all' || reportType === 'overdue') {
      reports.overdue = generateOverdueReport(tasks);
      if (options.output === 'console') printOverdueReport(reports.overdue);
    }

    if (reportType === 'all' || reportType === 'velocity') {
      reports.velocity = generateVelocityReport(tasks, days);
      if (options.output === 'console') printVelocityReport(reports.velocity);
    }

    if (reportType === 'all' || reportType === 'team') {
      reports.team = generateTeamReport(tasks);
      if (options.output === 'console') printTeamReport(reports.team);
    }

    // Export if requested
    if (options.output !== 'console') {
      for (const [type, report] of Object.entries(reports)) {
        await exportReport(report, options.output, options.dir, type);
      }
    }

    return reports;

  } catch (error) {
    spinner.fail(`Report generation failed: ${error.message}`);
    console.error(chalk.red(error.stack));
    process.exit(1);
  }
}

// Run if called directly
generateReport();

export { generateReport };
