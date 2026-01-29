import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Log, Patient, PatientSettings, DashboardStats, IntakeLog, OutputLog, VitalsLog, MedicationLog, SleepLog } from '../types';

interface PDFReportData {
  patient: Patient;
  settings: PatientSettings;
  stats: DashboardStats;
  logs: Log[];
  startDate: Date;
  endDate: Date;
}

// Format date for display
function formatDateTime(date: Date): string {
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

// Format time only
function formatTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

// Get log type display name
function getLogTypeDisplay(log: Log): string {
  switch (log.type) {
    case 'intake': return 'INTAKE';
    case 'output': return 'OUTPUT';
    case 'vitals': return 'VITAL';
    case 'medication': return 'MED';
    case 'sleep': return 'SLEEP';
  }
}

// Get log description
function getLogDescription(log: Log): string {
  switch (log.type) {
    case 'intake':
      return (log as IntakeLog).itemName;
    case 'output':
      const outputLog = log as OutputLog;
      const outputTypes: Record<string, string> = {
        urine: 'Urine',
        bowel: 'Bowel Movement',
        emesis: 'Emesis',
        sweat: 'Sweat',
        other: 'Other'
      };
      return outputTypes[outputLog.outputType] || outputLog.outputType;
    case 'vitals':
      const vitalsLog = log as VitalsLog;
      const parts: string[] = [];
      if (vitalsLog.weightKg) parts.push(`Weight: ${vitalsLog.weightKg}kg`);
      if (vitalsLog.bloodPressureSystolic && vitalsLog.bloodPressureDiastolic) {
        parts.push(`BP: ${vitalsLog.bloodPressureSystolic}/${vitalsLog.bloodPressureDiastolic}`);
      }
      return parts.join(', ') || 'Vitals recorded';
    case 'medication':
      return (log as MedicationLog).medicationName;
    case 'sleep':
      const sleepLog = log as SleepLog;
      return `${sleepLog.durationHours}h${sleepLog.quality ? ` (${sleepLog.quality})` : ''}`;
    default:
      return '';
  }
}

// Get volume for log
function getLogVolume(log: Log): string {
  switch (log.type) {
    case 'intake':
      return (log as IntakeLog).fluidMl > 0 ? `${(log as IntakeLog).fluidMl}` : '-';
    case 'output':
      return `${(log as OutputLog).volumeMl}`;
    default:
      return '-';
  }
}

// Get nutrition info
function getLogNutrition(log: Log): string {
  if (log.type !== 'intake') return '-';
  const intake = log as IntakeLog;
  const parts: string[] = [];
  if (intake.sodiumMg > 0) parts.push(`Na:${intake.sodiumMg}`);
  if (intake.proteinG > 0) parts.push(`P:${intake.proteinG}g`);
  if (intake.fatG > 0) parts.push(`F:${intake.fatG}g`);
  if (intake.calories > 0) parts.push(`${intake.calories}cal`);
  return parts.length > 0 ? parts.join(', ') : '-';
}

// Get vitals info
function getLogVitals(log: Log): string {
  if (log.type !== 'vitals') return '-';
  const vitals = log as VitalsLog;
  const parts: string[] = [];
  if (vitals.bloodPressureSystolic && vitals.bloodPressureDiastolic) {
    parts.push(`BP:${vitals.bloodPressureSystolic}/${vitals.bloodPressureDiastolic}`);
  }
  if (vitals.heartRate) parts.push(`HR:${vitals.heartRate}`);
  if (vitals.o2Saturation) parts.push(`O2:${vitals.o2Saturation}%`);
  return parts.length > 0 ? parts.join(', ') : '-';
}

// Get dosage info
function getLogDosage(log: Log): string {
  if (log.type !== 'medication') return '-';
  return (log as MedicationLog).dosage || '-';
}

// Get notes
function getLogNotes(log: Log): string {
  switch (log.type) {
    case 'output':
      return (log as OutputLog).notes || '-';
    case 'medication':
      return (log as MedicationLog).notes || '-';
    case 'sleep':
      return (log as SleepLog).notes || '-';
    default:
      return '-';
  }
}

export function generatePDFReport(data: PDFReportData): jsPDF {
  const { patient, settings, stats, logs, startDate, endDate } = data;

  // Create PDF document
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;

  // Header
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(`VitaFlow Log: ${formatDateTime(startDate)} - ${formatDateTime(endDate)}`, margin, 20);

  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`Patient: ${patient.name}`, margin, 28);

  // Summary Table
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Summary', margin, 40);

  const summaryData = [
    ['Total Fluid In', 'Total Fluid Out', 'Net Balance', 'Total Sodium', 'Total Protein', 'Total Fat', 'Weight (Last)', 'Target Weight'],
    [
      `${stats.intakeMl} ml`,
      `${stats.outputMl} ml`,
      `${stats.netFluidMl} ml`,
      `${stats.sodiumMg} mg`,
      `${stats.proteinG} g`,
      `${stats.fatG} g`,
      stats.currentWeightKg ? `${stats.currentWeightKg} kg` : 'N/A',
      `${settings.targetDryWeightKg} kg`
    ]
  ];

  autoTable(doc, {
    startY: 44,
    head: [summaryData[0]],
    body: [summaryData[1]],
    theme: 'grid',
    headStyles: {
      fillColor: [59, 130, 246], // Blue
      textColor: 255,
      fontSize: 8,
      fontStyle: 'bold',
      halign: 'center'
    },
    bodyStyles: {
      fontSize: 9,
      halign: 'center'
    },
    margin: { left: margin, right: margin }
  });

  // Detailed Log Table
  const tableStartY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Detailed Log', margin, tableStartY);

  // Sort logs by time (newest first)
  const sortedLogs = [...logs].sort((a, b) =>
    new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime()
  );

  const logTableData = sortedLogs.map(log => [
    formatTime(log.loggedAt),
    getLogTypeDisplay(log),
    getLogDescription(log),
    getLogVolume(log),
    getLogNutrition(log),
    getLogVitals(log),
    getLogDosage(log),
    getLogNotes(log)
  ]);

  autoTable(doc, {
    startY: tableStartY + 4,
    head: [['Time', 'Type', 'Description', 'Vol (ml)', 'Nutrition', 'Vitals', 'Dosage', 'Notes']],
    body: logTableData.length > 0 ? logTableData : [['No entries', '-', '-', '-', '-', '-', '-', '-']],
    theme: 'striped',
    headStyles: {
      fillColor: [51, 65, 85], // Slate
      textColor: 255,
      fontSize: 8,
      fontStyle: 'bold'
    },
    bodyStyles: {
      fontSize: 8
    },
    columnStyles: {
      0: { cellWidth: 22 },  // Time
      1: { cellWidth: 18 },  // Type
      2: { cellWidth: 45 },  // Description
      3: { cellWidth: 18 },  // Volume
      4: { cellWidth: 45 },  // Nutrition
      5: { cellWidth: 40 },  // Vitals
      6: { cellWidth: 25 },  // Dosage
      7: { cellWidth: 'auto' }   // Notes
    },
    margin: { left: margin, right: margin },
    didDrawPage: () => {
      // Footer on each page
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text(
        `Generated by VitaFlow Monitor`,
        pageWidth / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
    }
  });

  return doc;
}

export function downloadPDFReport(data: PDFReportData): void {
  const doc = generatePDFReport(data);

  // Generate filename
  const startStr = data.startDate.toISOString().split('T')[0];
  const endStr = data.endDate.toISOString().split('T')[0];
  const filename = `VitaFlow_Log_${data.patient.name}_${startStr}_to_${endStr}.pdf`;

  // Download the PDF
  doc.save(filename);
}

export function generateEmailContent(data: PDFReportData): { subject: string; body: string } {
  const { patient, stats, startDate, endDate } = data;

  const startStr = startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const endStr = endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const subject = `VitaFlow Log: ${startStr} - ${endStr} - ${patient.name}`;

  const body = `Attached is the daily health log.

Summary:
- Fluid Balance: ${stats.netFluidMl} ml (In: ${stats.intakeMl} ml, Out: ${stats.outputMl} ml)
- Latest Weight: ${stats.currentWeightKg ? `${stats.currentWeightKg} kg` : 'Not recorded'}
- Sodium: ${stats.sodiumMg} mg
- Protein: ${stats.proteinG} g
- Fat: ${stats.fatG} g
- Calories: ${stats.calories}

Please find the detailed PDF report attached.

---
Generated by VitaFlow Monitor`;

  return { subject, body };
}

export function openEmailClient(data: PDFReportData): void {
  const { subject, body } = generateEmailContent(data);

  const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  window.open(mailtoUrl, '_blank');
}
