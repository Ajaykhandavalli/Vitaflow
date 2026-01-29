# NPM Package Registry for Portable Automation

This registry contains curated npm packages that work without native dependencies and can run in restricted environments. All packages are pure JavaScript or have portable alternatives.

---

## Excel & Spreadsheet Manipulation

### ExcelJS (Recommended)
```
Package: exceljs
Version: 4.4.0+
Weekly Downloads: 2M+
License: MIT
Native Dependencies: None (pure JS)
```

**Capabilities:**
- Read/write .xlsx files
- Full styling support (fonts, colors, borders, fills)
- Formulas (calculation engine included)
- Data validation
- Conditional formatting
- Images and shapes
- Multiple worksheets
- Streaming for large files

**Installation:**
```bash
npm install exceljs
```

**Quick Start:**
```javascript
const ExcelJS = require('exceljs');

// Create workbook
const workbook = new ExcelJS.Workbook();
const sheet = workbook.addWorksheet('Sheet1');

// Add data
sheet.addRow(['Name', 'Email', 'Status']);
sheet.addRow(['John Doe', 'john@example.com', 'Active']);

// Style header
sheet.getRow(1).font = { bold: true };
sheet.getRow(1).fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFE0E0E0' }
};

// Add formula
sheet.getCell('D2').value = { formula: 'UPPER(A2)' };

// Save
await workbook.xlsx.writeFile('output.xlsx');
```

**Streaming (Large Files):**
```javascript
const workbook = new ExcelJS.stream.xlsx.WorkbookWriter({
  filename: 'large-output.xlsx'
});

const sheet = workbook.addWorksheet('Data');
for (let i = 0; i < 1000000; i++) {
  sheet.addRow([i, `Row ${i}`, new Date()]).commit();
}
await workbook.commit();
```

---

### SheetJS (xlsx)
```
Package: xlsx
Version: 0.18.5
Weekly Downloads: 3M+
License: Apache-2.0
Native Dependencies: None
Security Note: Check for CVEs before use
```

**Capabilities:**
- Read many formats (.xlsx, .xls, .csv, .ods, .numbers)
- Write .xlsx, .csv
- Fast parsing
- Minimal styling support

**Installation:**
```bash
npm install xlsx
```

**Quick Start:**
```javascript
const XLSX = require('xlsx');

// Read
const workbook = XLSX.readFile('input.xlsx');
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const data = XLSX.utils.sheet_to_json(sheet);

// Write
const newSheet = XLSX.utils.json_to_sheet([
  { Name: 'John', Email: 'john@example.com' },
  { Name: 'Jane', Email: 'jane@example.com' }
]);
const newWorkbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(newWorkbook, newSheet, 'Contacts');
XLSX.writeFile(newWorkbook, 'output.xlsx');
```

---

### xlsx-populate
```
Package: xlsx-populate
Version: 1.21.0
Weekly Downloads: 200K+
License: MIT
Native Dependencies: None
```

**Best For:** When you need to preserve complex Excel formatting

**Quick Start:**
```javascript
const XlsxPopulate = require('xlsx-populate');

const workbook = await XlsxPopulate.fromFileAsync('template.xlsx');
workbook.sheet(0).cell('A1').value('Updated Value');
await workbook.toFileAsync('output.xlsx');
```

---

## Email & Communication

### Nodemailer
```
Package: nodemailer
Version: 6.9.0+
Weekly Downloads: 4M+
License: MIT
Native Dependencies: None
```

**Capabilities:**
- Send via SMTP
- HTML and plain text
- Attachments
- OAuth2 support
- Connection pooling

**Installation:**
```bash
npm install nodemailer
```

**SMTP Example:**
```javascript
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp.office365.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

await transporter.sendMail({
  from: '"Sender" <sender@company.com>',
  to: 'recipient@example.com',
  subject: 'Test Email',
  html: '<h1>Hello</h1><p>This is a test.</p>',
  attachments: [
    { filename: 'report.xlsx', path: './report.xlsx' }
  ]
});
```

**OAuth2 (for M365 with disabled basic auth):**
```javascript
const transporter = nodemailer.createTransport({
  host: 'smtp.office365.com',
  port: 587,
  secure: false,
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
    accessToken: process.env.ACCESS_TOKEN
  }
});
```

---

### ImapFlow (Email Reading)
```
Package: imapflow
Version: 1.0.0+
Weekly Downloads: 100K+
License: MIT
Native Dependencies: None
```

**Capabilities:**
- Read emails via IMAP
- OAuth2 support
- IDLE support (real-time)
- Search and filter

**Installation:**
```bash
npm install imapflow
```

**Quick Start:**
```javascript
const { ImapFlow } = require('imapflow');

const client = new ImapFlow({
  host: 'outlook.office365.com',
  port: 993,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    accessToken: process.env.ACCESS_TOKEN
  }
});

await client.connect();

const lock = await client.getMailboxLock('INBOX');
try {
  const messages = client.fetch('1:10', { envelope: true, source: true });
  for await (const msg of messages) {
    console.log(msg.envelope.subject);
  }
} finally {
  lock.release();
}

await client.logout();
```

---

### Microsoft Graph Client
```
Package: @microsoft/microsoft-graph-client
Version: 3.0.0+
Weekly Downloads: 500K+
License: MIT
Native Dependencies: None
```

**Best For:** M365 environments where SMTP/IMAP disabled

**Installation:**
```bash
npm install @microsoft/microsoft-graph-client @azure/identity
```

**Quick Start:**
```javascript
const { Client } = require('@microsoft/microsoft-graph-client');
const { ClientSecretCredential } = require('@azure/identity');

const credential = new ClientSecretCredential(
  process.env.TENANT_ID,
  process.env.CLIENT_ID,
  process.env.CLIENT_SECRET
);

const client = Client.initWithMiddleware({
  authProvider: {
    getAccessToken: async () => {
      const token = await credential.getToken('https://graph.microsoft.com/.default');
      return token.token;
    }
  }
});

// Read emails
const messages = await client.api('/users/{user-id}/messages')
  .filter('isRead eq false')
  .top(10)
  .get();

// Send email
await client.api('/users/{user-id}/sendMail').post({
  message: {
    subject: 'Test',
    body: { contentType: 'HTML', content: '<h1>Hello</h1>' },
    toRecipients: [{ emailAddress: { address: 'recipient@example.com' } }]
  }
});
```

---

## PDF Generation

### PDFKit
```
Package: pdfkit
Version: 0.14.0+
Weekly Downloads: 1M+
License: MIT
Native Dependencies: None
```

**Capabilities:**
- Create PDFs from scratch
- Text, images, shapes
- Tables (with pdfkit-table)
- No external dependencies

**Installation:**
```bash
npm install pdfkit
```

**Quick Start:**
```javascript
const PDFDocument = require('pdfkit');
const fs = require('fs');

const doc = new PDFDocument();
doc.pipe(fs.createWriteStream('output.pdf'));

doc.fontSize(25).text('Hello World!', 100, 100);
doc.image('logo.png', { width: 150 });
doc.end();
```

---

### pdf-lib
```
Package: pdf-lib
Version: 1.17.0+
Weekly Downloads: 800K+
License: MIT
Native Dependencies: None
```

**Best For:** Modifying existing PDFs

**Installation:**
```bash
npm install pdf-lib
```

**Quick Start:**
```javascript
const { PDFDocument, rgb } = require('pdf-lib');
const fs = require('fs');

// Modify existing PDF
const pdfBytes = fs.readFileSync('input.pdf');
const pdfDoc = await PDFDocument.load(pdfBytes);

const pages = pdfDoc.getPages();
const firstPage = pages[0];
firstPage.drawText('APPROVED', {
  x: 50,
  y: 50,
  size: 30,
  color: rgb(0, 0.5, 0)
});

const modifiedPdf = await pdfDoc.save();
fs.writeFileSync('output.pdf', modifiedPdf);
```

---

## Data Processing

### csv-parser (Reading)
```
Package: csv-parser
Version: 3.0.0+
Weekly Downloads: 2M+
License: MIT
Native Dependencies: None
```

**Installation:**
```bash
npm install csv-parser
```

**Quick Start:**
```javascript
const csv = require('csv-parser');
const fs = require('fs');

const results = [];
fs.createReadStream('data.csv')
  .pipe(csv())
  .on('data', (row) => results.push(row))
  .on('end', () => console.log(results));
```

---

### fast-csv (Read & Write)
```
Package: fast-csv
Version: 5.0.0+
Weekly Downloads: 1M+
License: MIT
Native Dependencies: None
```

**Quick Start:**
```javascript
const { parse, format } = require('fast-csv');
const fs = require('fs');

// Read
fs.createReadStream('input.csv')
  .pipe(parse({ headers: true }))
  .on('data', row => console.log(row));

// Write
const stream = format({ headers: true });
stream.pipe(fs.createWriteStream('output.csv'));
stream.write({ name: 'John', email: 'john@example.com' });
stream.end();
```

---

### Papaparse
```
Package: papaparse
Version: 5.4.0+
Weekly Downloads: 1.5M+
License: MIT
Native Dependencies: None
Works In: Browser + Node.js
```

**Best For:** Browser-compatible CSV parsing

---

## File System & Archives

### archiver (Create ZIP)
```
Package: archiver
Version: 6.0.0+
Weekly Downloads: 3M+
License: MIT
Native Dependencies: None
```

**Quick Start:**
```javascript
const archiver = require('archiver');
const fs = require('fs');

const output = fs.createWriteStream('archive.zip');
const archive = archiver('zip', { zlib: { level: 9 } });

archive.pipe(output);
archive.directory('folder/', 'folder');
archive.file('document.pdf', { name: 'docs/document.pdf' });
await archive.finalize();
```

---

### adm-zip (Read/Write ZIP)
```
Package: adm-zip
Version: 0.5.0+
Weekly Downloads: 2M+
License: MIT
Native Dependencies: None
```

**Quick Start:**
```javascript
const AdmZip = require('adm-zip');

// Create
const zip = new AdmZip();
zip.addLocalFile('file.txt');
zip.addLocalFolder('folder/');
zip.writeZip('archive.zip');

// Extract
const zipRead = new AdmZip('archive.zip');
zipRead.extractAllTo('output/', true);
```

---

## HTTP & APIs

### axios
```
Package: axios
Version: 1.6.0+
Weekly Downloads: 40M+
License: MIT
Native Dependencies: None
```

**Quick Start:**
```javascript
const axios = require('axios');

const response = await axios.get('https://api.example.com/data', {
  headers: { 'Authorization': `Bearer ${token}` }
});

await axios.post('https://api.example.com/submit', {
  name: 'John',
  data: [1, 2, 3]
});
```

---

### node-fetch
```
Package: node-fetch
Version: 3.3.0+
Weekly Downloads: 30M+
License: MIT
Native Dependencies: None
```

**Quick Start:**
```javascript
const fetch = require('node-fetch');

const response = await fetch('https://api.example.com/data');
const data = await response.json();
```

---

## Date & Time

### date-fns
```
Package: date-fns
Version: 3.0.0+
Weekly Downloads: 20M+
License: MIT
Native Dependencies: None
Tree-Shakeable: Yes
```

**Quick Start:**
```javascript
const { format, addDays, parseISO } = require('date-fns');

const today = new Date();
const nextWeek = addDays(today, 7);
const formatted = format(nextWeek, 'yyyy-MM-dd');
```

---

### dayjs
```
Package: dayjs
Version: 1.11.0+
Weekly Downloads: 15M+
License: MIT
Native Dependencies: None
Size: 2KB (tiny!)
```

**Quick Start:**
```javascript
const dayjs = require('dayjs');

const date = dayjs().add(7, 'day').format('YYYY-MM-DD');
```

---

## Scheduling

### node-cron
```
Package: node-cron
Version: 3.0.0+
Weekly Downloads: 500K+
License: ISC
Native Dependencies: None
```

**Quick Start:**
```javascript
const cron = require('node-cron');

// Run every day at 9am
cron.schedule('0 9 * * *', () => {
  console.log('Running daily task');
});
```

---

## Logging

### winston
```
Package: winston
Version: 3.11.0+
Weekly Downloads: 8M+
License: MIT
Native Dependencies: None
```

**Quick Start:**
```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

logger.info('Process started');
logger.error('Something went wrong', { error: err.message });
```

---

## Configuration

### dotenv
```
Package: dotenv
Version: 16.3.0+
Weekly Downloads: 30M+
License: BSD-2-Clause
Native Dependencies: None
```

**Quick Start:**
```javascript
require('dotenv').config();

const apiKey = process.env.API_KEY;
const dbHost = process.env.DB_HOST;
```

---

## Portable Bundling Tools

### esbuild
```
Package: esbuild
Version: 0.19.0+
Weekly Downloads: 15M+
License: MIT
Native Dependencies: Yes (but has wasm fallback)
```

**Bundle for offline use:**
```bash
npx esbuild src/index.js --bundle --platform=node --outfile=dist/bundle.js
```

---

### pkg (Create Executables)
```
Package: pkg
Version: 5.8.0+
License: MIT
Purpose: Bundle Node.js into single executable
```

**Create standalone executable:**
```bash
npx pkg src/index.js --targets node18-win-x64
# Outputs: index.exe (no Node.js installation needed!)
```

---

## Package Selection Matrix

| Use Case | Recommended Package | Alternative |
|----------|---------------------|-------------|
| Read/Write Excel | exceljs | xlsx |
| Excel with templates | xlsx-populate | exceljs |
| Send Email (SMTP) | nodemailer | - |
| Send Email (M365) | @microsoft/graph | nodemailer + oauth |
| Read Email (IMAP) | imapflow | imap-simple |
| Create PDF | pdfkit | pdf-lib |
| Modify PDF | pdf-lib | pdfkit |
| Parse CSV | csv-parser | papaparse |
| Write CSV | fast-csv | csv-writer |
| HTTP Requests | axios | node-fetch |
| Create ZIP | archiver | adm-zip |
| Read ZIP | adm-zip | unzipper |
| Date manipulation | date-fns | dayjs |
| Scheduling | node-cron | later |
| Logging | winston | pino |
| Config management | dotenv | conf |
| Bundle for offline | esbuild | webpack |
| Create executable | pkg | nexe |

---

## Security Checklist

Before using any package:

- [ ] Check npm audit: `npm audit`
- [ ] Check last update date (avoid abandoned packages)
- [ ] Check GitHub issues for security reports
- [ ] Verify package authenticity (check publisher)
- [ ] Review dependencies: `npm ls`
- [ ] Consider using `npm ci` for reproducible installs
