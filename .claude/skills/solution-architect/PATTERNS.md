# Solution Patterns for Portable Automation

Ready-to-use solution templates for common automation scenarios. All patterns are designed to work without admin access or software installation.

---

## Pattern 1: Excel Report Generator

**Problem:** Generate formatted Excel reports from data (JSON, CSV, API)

**Architecture:**
```
┌──────────────┐     ┌─────────────┐     ┌──────────────┐
│ Data Source  │────►│  ExcelJS    │────►│ .xlsx File   │
│ (JSON/CSV)   │     │  Processor  │     │ (Formatted)  │
└──────────────┘     └─────────────┘     └──────────────┘
```

**Complete Solution:**

```javascript
// excel-report-generator.js
const ExcelJS = require('exceljs');
const fs = require('fs');

async function generateReport(data, config = {}) {
  const {
    outputPath = 'report.xlsx',
    sheetName = 'Report',
    title = 'Generated Report',
    columns = null,
    styling = true
  } = config;

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Automation System';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet(sheetName);

  // Auto-detect columns if not provided
  const cols = columns || Object.keys(data[0] || {}).map(key => ({
    header: key.charAt(0).toUpperCase() + key.slice(1),
    key: key,
    width: 15
  }));

  sheet.columns = cols;

  // Add title row
  if (title) {
    sheet.insertRow(1, [title]);
    sheet.mergeCells(1, 1, 1, cols.length);
    sheet.getRow(1).font = { size: 16, bold: true };
    sheet.getRow(1).alignment = { horizontal: 'center' };
  }

  // Add data
  const startRow = title ? 3 : 2;
  data.forEach((row, index) => {
    sheet.addRow(row);
  });

  // Style header row
  if (styling) {
    const headerRow = sheet.getRow(title ? 2 : 1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4472C4' }
    };
    headerRow.alignment = { horizontal: 'center' };

    // Auto-fit columns
    sheet.columns.forEach(column => {
      let maxLength = column.header.length;
      column.eachCell({ includeEmpty: true }, cell => {
        const cellLength = cell.value ? cell.value.toString().length : 0;
        maxLength = Math.max(maxLength, cellLength);
      });
      column.width = Math.min(maxLength + 2, 50);
    });

    // Add borders
    sheet.eachRow((row, rowNumber) => {
      row.eachCell(cell => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
      });
    });

    // Freeze header
    sheet.views = [{ state: 'frozen', ySplit: title ? 2 : 1 }];
  }

  await workbook.xlsx.writeFile(outputPath);
  console.log(`Report generated: ${outputPath}`);
  return outputPath;
}

// Usage example
const sampleData = [
  { name: 'John Doe', email: 'john@example.com', status: 'Active', score: 95 },
  { name: 'Jane Smith', email: 'jane@example.com', status: 'Pending', score: 87 },
  { name: 'Bob Wilson', email: 'bob@example.com', status: 'Active', score: 92 }
];

generateReport(sampleData, {
  outputPath: 'sales_report.xlsx',
  sheetName: 'Sales Team',
  title: 'Q1 2025 Sales Report',
  columns: [
    { header: 'Full Name', key: 'name', width: 20 },
    { header: 'Email Address', key: 'email', width: 30 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Score', key: 'score', width: 10 }
  ]
});
```

**Package.json:**
```json
{
  "name": "excel-report-generator",
  "version": "1.0.0",
  "main": "excel-report-generator.js",
  "dependencies": {
    "exceljs": "^4.4.0"
  }
}
```

---

## Pattern 2: Excel Template Processor

**Problem:** Fill data into an existing Excel template

**Architecture:**
```
┌──────────────┐     ┌─────────────┐     ┌──────────────┐
│  Template    │────►│  Template   │────►│  Filled      │
│  .xlsx       │     │  Processor  │     │  .xlsx       │
└──────────────┘     └─────────────┘     └──────────────┘
        │                   │
        │            ┌──────┴──────┐
        └───────────►│  Data Map   │
                     │  (JSON)     │
                     └─────────────┘
```

**Complete Solution:**

```javascript
// template-processor.js
const ExcelJS = require('exceljs');

async function processTemplate(templatePath, dataMap, outputPath) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(templatePath);

  workbook.eachSheet(sheet => {
    sheet.eachRow((row, rowNumber) => {
      row.eachCell((cell, colNumber) => {
        if (typeof cell.value === 'string') {
          // Replace placeholders like {{fieldName}}
          const matches = cell.value.match(/\{\{(\w+)\}\}/g);
          if (matches) {
            let newValue = cell.value;
            matches.forEach(match => {
              const key = match.replace(/[{}]/g, '');
              if (dataMap[key] !== undefined) {
                newValue = newValue.replace(match, dataMap[key]);
              }
            });
            cell.value = newValue;
          }
        }
      });
    });
  });

  await workbook.xlsx.writeFile(outputPath);
  console.log(`Template processed: ${outputPath}`);
  return outputPath;
}

// Usage
processTemplate('invoice_template.xlsx', {
  invoiceNumber: 'INV-2025-001',
  customerName: 'Acme Corp',
  date: '2025-01-15',
  total: '$1,500.00',
  items: 'Widget x 10'
}, 'invoice_filled.xlsx');
```

---

## Pattern 3: Email Sender (Microsoft Graph)

**Problem:** Send emails via Outlook/M365 when SMTP disabled

**Architecture:**
```
┌──────────────┐     ┌─────────────┐     ┌──────────────┐
│ Email Data   │────►│  Graph API  │────►│  Sent Email  │
│ (recipients, │     │  Client     │     │  (via M365)  │
│  body, etc.) │     └─────────────┘     └──────────────┘
└──────────────┘            │
                     ┌──────┴──────┐
                     │  OAuth2     │
                     │  Token      │
                     └─────────────┘
```

**Complete Solution:**

```javascript
// graph-email-sender.js
const { Client } = require('@microsoft/microsoft-graph-client');
const { ClientSecretCredential } = require('@azure/identity');
require('dotenv').config();

class GraphEmailSender {
  constructor() {
    this.credential = new ClientSecretCredential(
      process.env.AZURE_TENANT_ID,
      process.env.AZURE_CLIENT_ID,
      process.env.AZURE_CLIENT_SECRET
    );

    this.client = Client.initWithMiddleware({
      authProvider: {
        getAccessToken: async () => {
          const token = await this.credential.getToken(
            'https://graph.microsoft.com/.default'
          );
          return token.token;
        }
      }
    });

    this.senderEmail = process.env.SENDER_EMAIL;
  }

  async sendEmail({ to, cc, subject, body, attachments = [] }) {
    const toRecipients = Array.isArray(to) ? to : [to];
    const ccRecipients = cc ? (Array.isArray(cc) ? cc : [cc]) : [];

    const message = {
      subject,
      body: {
        contentType: 'HTML',
        content: body
      },
      toRecipients: toRecipients.map(email => ({
        emailAddress: { address: email }
      })),
      ccRecipients: ccRecipients.map(email => ({
        emailAddress: { address: email }
      }))
    };

    // Add attachments if any
    if (attachments.length > 0) {
      message.attachments = await Promise.all(
        attachments.map(async att => ({
          '@odata.type': '#microsoft.graph.fileAttachment',
          name: att.name,
          contentBytes: att.content.toString('base64')
        }))
      );
    }

    await this.client.api(`/users/${this.senderEmail}/sendMail`).post({
      message,
      saveToSentItems: true
    });

    console.log(`Email sent to: ${toRecipients.join(', ')}`);
  }

  async sendBulkEmails(recipients, templateFn) {
    const results = [];
    for (const recipient of recipients) {
      try {
        const emailContent = templateFn(recipient);
        await this.sendEmail(emailContent);
        results.push({ email: recipient.email, status: 'sent' });
        // Rate limiting - wait 100ms between sends
        await new Promise(r => setTimeout(r, 100));
      } catch (error) {
        results.push({ email: recipient.email, status: 'failed', error: error.message });
      }
    }
    return results;
  }
}

// Usage
const sender = new GraphEmailSender();

// Single email
await sender.sendEmail({
  to: 'recipient@example.com',
  subject: 'Monthly Report',
  body: '<h1>Report Attached</h1><p>Please find the monthly report attached.</p>',
  attachments: [
    { name: 'report.xlsx', content: fs.readFileSync('report.xlsx') }
  ]
});

// Bulk emails with template
const recipients = [
  { email: 'john@example.com', name: 'John', amount: 100 },
  { email: 'jane@example.com', name: 'Jane', amount: 250 }
];

await sender.sendBulkEmails(recipients, (r) => ({
  to: r.email,
  subject: `Invoice for ${r.name}`,
  body: `<p>Dear ${r.name},</p><p>Your invoice for $${r.amount} is attached.</p>`
}));
```

**Environment Variables (.env):**
```
AZURE_TENANT_ID=your-tenant-id
AZURE_CLIENT_ID=your-client-id
AZURE_CLIENT_SECRET=your-client-secret
SENDER_EMAIL=sender@yourcompany.com
```

**Package.json:**
```json
{
  "name": "graph-email-sender",
  "version": "1.0.0",
  "dependencies": {
    "@microsoft/microsoft-graph-client": "^3.0.7",
    "@azure/identity": "^4.0.0",
    "dotenv": "^16.3.1"
  }
}
```

---

## Pattern 4: Excel-to-Email Mail Merge

**Problem:** Read contacts from Excel, send personalized emails

**Architecture:**
```
┌──────────────┐     ┌─────────────┐     ┌──────────────┐
│ Contacts     │────►│  Mail Merge │────►│ Sent Emails  │
│ .xlsx        │     │  Processor  │     │ (bulk)       │
└──────────────┘     └─────────────┘     └──────────────┘
        │                   │                    │
        │            ┌──────┴──────┐      ┌──────┴──────┐
        └───────────►│  Template   │      │  Log File   │
                     │  (HTML)     │      │  (.csv)     │
                     └─────────────┘      └─────────────┘
```

**Complete Solution:**

```javascript
// mail-merge.js
const ExcelJS = require('exceljs');
const nodemailer = require('nodemailer');
const fs = require('fs');

class MailMerge {
  constructor(smtpConfig) {
    this.transporter = nodemailer.createTransport(smtpConfig);
    this.log = [];
  }

  async loadContacts(excelPath, sheetName = null) {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(excelPath);

    const sheet = sheetName
      ? workbook.getWorksheet(sheetName)
      : workbook.worksheets[0];

    const contacts = [];
    const headers = [];

    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) {
        // First row is headers
        row.eachCell((cell, colNumber) => {
          headers[colNumber] = cell.value?.toString().toLowerCase().trim();
        });
      } else {
        const contact = {};
        row.eachCell((cell, colNumber) => {
          const header = headers[colNumber];
          if (header) {
            contact[header] = cell.value;
          }
        });
        if (contact.email) {
          contacts.push(contact);
        }
      }
    });

    return contacts;
  }

  fillTemplate(template, data) {
    let result = template;
    Object.entries(data).forEach(([key, value]) => {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'gi');
      result = result.replace(regex, value || '');
    });
    return result;
  }

  async sendEmails(contacts, options) {
    const {
      subject,
      htmlTemplate,
      textTemplate,
      from,
      attachments = [],
      delayMs = 500,
      testMode = false
    } = options;

    console.log(`Processing ${contacts.length} contacts...`);

    for (let i = 0; i < contacts.length; i++) {
      const contact = contacts[i];

      const mailOptions = {
        from,
        to: contact.email,
        subject: this.fillTemplate(subject, contact),
        html: this.fillTemplate(htmlTemplate, contact),
        text: textTemplate ? this.fillTemplate(textTemplate, contact) : undefined,
        attachments
      };

      try {
        if (testMode) {
          console.log(`[TEST] Would send to: ${contact.email}`);
          this.log.push({
            email: contact.email,
            status: 'test',
            timestamp: new Date().toISOString()
          });
        } else {
          await this.transporter.sendMail(mailOptions);
          console.log(`[${i + 1}/${contacts.length}] Sent to: ${contact.email}`);
          this.log.push({
            email: contact.email,
            status: 'sent',
            timestamp: new Date().toISOString()
          });
        }
      } catch (error) {
        console.error(`[${i + 1}/${contacts.length}] Failed: ${contact.email} - ${error.message}`);
        this.log.push({
          email: contact.email,
          status: 'failed',
          error: error.message,
          timestamp: new Date().toISOString()
        });
      }

      // Rate limiting
      if (i < contacts.length - 1) {
        await new Promise(r => setTimeout(r, delayMs));
      }
    }

    return this.log;
  }

  async saveLog(path) {
    const csv = [
      'email,status,error,timestamp',
      ...this.log.map(l =>
        `"${l.email}","${l.status}","${l.error || ''}","${l.timestamp}"`
      )
    ].join('\n');

    fs.writeFileSync(path, csv);
    console.log(`Log saved to: ${path}`);
  }
}

// Usage
const mailMerge = new MailMerge({
  host: 'smtp.office365.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Load contacts from Excel
const contacts = await mailMerge.loadContacts('contacts.xlsx');

// HTML template
const htmlTemplate = `
<!DOCTYPE html>
<html>
<body>
  <h2>Hello {{name}}!</h2>
  <p>Your account status: <strong>{{status}}</strong></p>
  <p>Amount due: ${{amount}}</p>
  <p>Best regards,<br>The Team</p>
</body>
</html>
`;

// Send emails
await mailMerge.sendEmails(contacts, {
  from: '"Company Name" <noreply@company.com>',
  subject: 'Your Account Update - {{name}}',
  htmlTemplate,
  delayMs: 1000, // 1 second between emails
  testMode: false // Set to true for testing
});

// Save log
await mailMerge.saveLog('send_log.csv');
```

---

## Pattern 5: Email Reader & Processor

**Problem:** Read unread emails, extract data, save to Excel

**Architecture:**
```
┌──────────────┐     ┌─────────────┐     ┌──────────────┐
│  Inbox       │────►│  Email      │────►│  Processed   │
│  (IMAP)      │     │  Parser     │     │  .xlsx       │
└──────────────┘     └─────────────┘     └──────────────┘
                            │
                     ┌──────┴──────┐
                     │  Mark as    │
                     │  Read       │
                     └─────────────┘
```

**Complete Solution:**

```javascript
// email-reader.js
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const ExcelJS = require('exceljs');

class EmailReader {
  constructor(config) {
    this.config = config;
    this.client = null;
  }

  async connect() {
    this.client = new ImapFlow({
      host: this.config.host,
      port: this.config.port || 993,
      secure: true,
      auth: {
        user: this.config.user,
        pass: this.config.password
      },
      logger: false
    });

    await this.client.connect();
    console.log('Connected to mailbox');
  }

  async getUnreadEmails(folder = 'INBOX', limit = 50) {
    const lock = await this.client.getMailboxLock(folder);
    const emails = [];

    try {
      const searchCriteria = { unseen: true };

      for await (const message of this.client.fetch(searchCriteria, {
        source: true,
        envelope: true,
        uid: true
      })) {
        const parsed = await simpleParser(message.source);

        emails.push({
          uid: message.uid,
          messageId: message.envelope.messageId,
          from: parsed.from?.text || '',
          to: parsed.to?.text || '',
          subject: parsed.subject || '',
          date: parsed.date,
          text: parsed.text || '',
          html: parsed.html || '',
          attachments: parsed.attachments?.map(a => ({
            filename: a.filename,
            contentType: a.contentType,
            size: a.size
          })) || []
        });

        if (emails.length >= limit) break;
      }
    } finally {
      lock.release();
    }

    return emails;
  }

  async markAsRead(uids, folder = 'INBOX') {
    const lock = await this.client.getMailboxLock(folder);
    try {
      await this.client.messageFlagsAdd(uids, ['\\Seen']);
      console.log(`Marked ${uids.length} emails as read`);
    } finally {
      lock.release();
    }
  }

  async disconnect() {
    if (this.client) {
      await this.client.logout();
      console.log('Disconnected from mailbox');
    }
  }
}

async function processEmailsToExcel(config, outputPath) {
  const reader = new EmailReader(config);

  try {
    await reader.connect();
    const emails = await reader.getUnreadEmails();

    if (emails.length === 0) {
      console.log('No unread emails found');
      return;
    }

    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Emails');

    sheet.columns = [
      { header: 'Date', key: 'date', width: 20 },
      { header: 'From', key: 'from', width: 30 },
      { header: 'Subject', key: 'subject', width: 50 },
      { header: 'Preview', key: 'preview', width: 50 },
      { header: 'Attachments', key: 'attachments', width: 20 }
    ];

    emails.forEach(email => {
      sheet.addRow({
        date: email.date?.toISOString() || '',
        from: email.from,
        subject: email.subject,
        preview: email.text?.substring(0, 200) || '',
        attachments: email.attachments.map(a => a.filename).join(', ')
      });
    });

    // Style header
    sheet.getRow(1).font = { bold: true };
    sheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    await workbook.xlsx.writeFile(outputPath);
    console.log(`Saved ${emails.length} emails to ${outputPath}`);

    // Optionally mark as read
    const uids = emails.map(e => e.uid);
    // await reader.markAsRead(uids);

  } finally {
    await reader.disconnect();
  }
}

// Usage
processEmailsToExcel({
  host: 'outlook.office365.com',
  user: process.env.EMAIL_USER,
  password: process.env.EMAIL_PASS
}, 'inbox_report.xlsx');
```

**Package.json:**
```json
{
  "name": "email-reader",
  "version": "1.0.0",
  "dependencies": {
    "imapflow": "^1.0.161",
    "mailparser": "^3.6.6",
    "exceljs": "^4.4.0"
  }
}
```

---

## Pattern 6: Scheduled Automation Runner

**Problem:** Run automation scripts on schedule without installation

**Windows Task Scheduler Setup:**

```batch
@echo off
REM run-automation.bat
REM Place in same folder as portable Node.js

SET SCRIPT_DIR=%~dp0
SET NODE=%SCRIPT_DIR%node\node.exe
SET SCRIPT=%SCRIPT_DIR%src\index.js

REM Set environment variables
SET NODE_ENV=production

REM Run script with logging
"%NODE%" "%SCRIPT%" >> "%SCRIPT_DIR%logs\%date:~-4,4%%date:~-7,2%%date:~-10,2%.log" 2>&1
```

**PowerShell Scheduler Script:**
```powershell
# schedule-task.ps1
$taskName = "ExcelAutomation"
$scriptPath = "C:\Automation\run-automation.bat"

$action = New-ScheduledTaskAction -Execute $scriptPath
$trigger = New-ScheduledTaskTrigger -Daily -At 9:00AM
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable

Register-ScheduledTask -TaskName $taskName `
    -Action $action `
    -Trigger $trigger `
    -Settings $settings `
    -Description "Daily Excel automation" `
    -User $env:USERNAME
```

**n8n Schedule Trigger Alternative:**
```json
{
  "nodes": [
    {
      "name": "Schedule",
      "type": "n8n-nodes-base.scheduleTrigger",
      "parameters": {
        "rule": {
          "interval": [{ "field": "cronExpression", "expression": "0 9 * * *" }]
        }
      }
    },
    {
      "name": "Execute Script",
      "type": "n8n-nodes-base.executeCommand",
      "parameters": {
        "command": "node /automation/src/index.js"
      }
    }
  ]
}
```

---

## Pattern 7: Offline Bundle Creator

**Problem:** Create self-contained automation package for offline use

**Bundle Script:**
```javascript
// create-bundle.js
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

async function createBundle(config) {
  const {
    name,
    entryPoint,
    nodeVersion = '20.10.0',
    platform = 'win-x64'
  } = config;

  const bundleDir = path.join(__dirname, 'dist', name);

  // Clean and create directories
  fs.rmSync(bundleDir, { recursive: true, force: true });
  fs.mkdirSync(path.join(bundleDir, 'runtime'), { recursive: true });
  fs.mkdirSync(path.join(bundleDir, 'src'), { recursive: true });
  fs.mkdirSync(path.join(bundleDir, 'config'), { recursive: true });
  fs.mkdirSync(path.join(bundleDir, 'logs'), { recursive: true });

  // Download portable Node.js
  console.log('Downloading portable Node.js...');
  const nodeUrl = `https://nodejs.org/dist/v${nodeVersion}/node-v${nodeVersion}-${platform}.zip`;
  // Use your preferred download method

  // Copy source files
  console.log('Copying source files...');
  fs.cpSync('src', path.join(bundleDir, 'src'), { recursive: true });
  fs.cpSync('package.json', path.join(bundleDir, 'package.json'));

  // Install production dependencies
  console.log('Installing dependencies...');
  execSync('npm ci --production', { cwd: bundleDir });

  // Create launcher scripts
  const batContent = `@echo off
SET NODE=%~dp0runtime\\node.exe
SET SCRIPT=%~dp0src\\${entryPoint}
"%NODE%" "%SCRIPT%" %*
`;

  const shContent = `#!/bin/bash
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
"$SCRIPT_DIR/runtime/node" "$SCRIPT_DIR/src/${entryPoint}" "$@"
`;

  fs.writeFileSync(path.join(bundleDir, 'run.bat'), batContent);
  fs.writeFileSync(path.join(bundleDir, 'run.sh'), shContent);

  // Create config template
  const configTemplate = {
    email: {
      host: 'smtp.example.com',
      port: 587,
      user: 'your-email@example.com'
    },
    settings: {
      logLevel: 'info'
    }
  };
  fs.writeFileSync(
    path.join(bundleDir, 'config', 'config.example.json'),
    JSON.stringify(configTemplate, null, 2)
  );

  // Create README
  const readme = `# ${name}

## Setup
1. Copy config/config.example.json to config/config.json
2. Edit config.json with your settings
3. Run: run.bat (Windows) or ./run.sh (Mac/Linux)

## Requirements
- None! This bundle includes everything needed.

## Logs
Check the logs/ folder for execution logs.
`;
  fs.writeFileSync(path.join(bundleDir, 'README.md'), readme);

  // Create ZIP archive
  console.log('Creating archive...');
  const output = fs.createWriteStream(`dist/${name}.zip`);
  const archive = archiver('zip', { zlib: { level: 9 } });

  archive.pipe(output);
  archive.directory(bundleDir, name);
  await archive.finalize();

  console.log(`Bundle created: dist/${name}.zip`);
}

createBundle({
  name: 'excel-email-automation',
  entryPoint: 'index.js'
});
```

---

## Pattern 8: Error-Resilient Processor

**Problem:** Process large datasets with retry logic and resumability

```javascript
// resilient-processor.js
const fs = require('fs');

class ResilientProcessor {
  constructor(options = {}) {
    this.checkpointFile = options.checkpointFile || 'checkpoint.json';
    this.maxRetries = options.maxRetries || 3;
    this.retryDelayMs = options.retryDelayMs || 1000;
    this.checkpoint = this.loadCheckpoint();
  }

  loadCheckpoint() {
    try {
      if (fs.existsSync(this.checkpointFile)) {
        return JSON.parse(fs.readFileSync(this.checkpointFile, 'utf8'));
      }
    } catch (e) {
      console.warn('Could not load checkpoint, starting fresh');
    }
    return { processedIds: [], lastIndex: 0, errors: [] };
  }

  saveCheckpoint() {
    fs.writeFileSync(this.checkpointFile, JSON.stringify(this.checkpoint, null, 2));
  }

  async processWithRetry(item, processFn) {
    let lastError;

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        const result = await processFn(item);
        return { success: true, result };
      } catch (error) {
        lastError = error;
        console.warn(`Attempt ${attempt}/${this.maxRetries} failed: ${error.message}`);

        if (attempt < this.maxRetries) {
          await new Promise(r => setTimeout(r, this.retryDelayMs * attempt));
        }
      }
    }

    return { success: false, error: lastError.message };
  }

  async processAll(items, processFn, getId) {
    const startIndex = this.checkpoint.lastIndex;
    console.log(`Starting from index ${startIndex}, ${items.length - startIndex} items remaining`);

    for (let i = startIndex; i < items.length; i++) {
      const item = items[i];
      const itemId = getId(item);

      if (this.checkpoint.processedIds.includes(itemId)) {
        console.log(`Skipping already processed: ${itemId}`);
        continue;
      }

      console.log(`[${i + 1}/${items.length}] Processing: ${itemId}`);

      const result = await this.processWithRetry(item, processFn);

      if (result.success) {
        this.checkpoint.processedIds.push(itemId);
      } else {
        this.checkpoint.errors.push({
          id: itemId,
          error: result.error,
          timestamp: new Date().toISOString()
        });
      }

      this.checkpoint.lastIndex = i + 1;
      this.saveCheckpoint();
    }

    console.log(`Processing complete. Successes: ${this.checkpoint.processedIds.length}, Errors: ${this.checkpoint.errors.length}`);
    return this.checkpoint;
  }

  clearCheckpoint() {
    fs.rmSync(this.checkpointFile, { force: true });
    this.checkpoint = { processedIds: [], lastIndex: 0, errors: [] };
  }
}

// Usage
const processor = new ResilientProcessor({
  checkpointFile: 'email_progress.json',
  maxRetries: 3,
  retryDelayMs: 2000
});

// Process emails - if interrupted, will resume from checkpoint
await processor.processAll(
  contactList,
  async (contact) => {
    await sendEmail(contact);
  },
  (contact) => contact.email // ID function
);
```

---

## Quick Reference: Solution Selection

| Scenario | Pattern | Key Packages |
|----------|---------|--------------|
| Generate Excel from data | Pattern 1 | exceljs |
| Fill Excel template | Pattern 2 | exceljs, xlsx-populate |
| Send via Outlook/M365 | Pattern 3 | @microsoft/microsoft-graph-client |
| Mail merge from Excel | Pattern 4 | exceljs + nodemailer |
| Read inbox to Excel | Pattern 5 | imapflow + exceljs |
| Schedule automation | Pattern 6 | Task Scheduler / n8n |
| Offline deployment | Pattern 7 | archiver + pkg |
| Large batch processing | Pattern 8 | Custom checkpoint system |
