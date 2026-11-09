import React, { useState, useEffect } from 'react';
import {
  FileText,
  Printer,
  CreditCard,
  QrCode,
  CheckCircle,
  Clock,
  AlertCircle,
  Download,
  Building,
  GraduationCap,
  ShieldCheck,
  X,
  Plus,
  Trash2,
  Edit3,
  Zap,
  Calendar,
  ChevronDown,
  Search,
  Filter,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  RefreshCw,
  Eye,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import type { InvoiceRecord, UserRole, StudentProfile, PaymentMethod, InvoiceStatus } from '../../types';

import jsPDF from 'jspdf';
import { LOGO_BASE64 } from '../../assets/logoBase64';
import { OFFICIAL_COURSE_PACKAGES } from '../../data/mockData';

interface BillingModuleProps {
  currentRole: UserRole;
  studentId?: string;
  invoices: InvoiceRecord[];
  students?: StudentProfile[];
  onAddInvoice?: (newInvoice: InvoiceRecord) => void;
  onBatchAddInvoices?: (newInvoices: InvoiceRecord[]) => void;
  onUpdateInvoice?: (updatedInvoice: InvoiceRecord) => void;
  onDeleteInvoice?: (invoiceId: string) => void;
  onMarkPaid: (invoiceId: string) => void;
}

export const BillingModule: React.FC<BillingModuleProps> = ({
  currentRole,
  studentId,
  invoices,
  students = [],
  onAddInvoice,
  onBatchAddInvoices,
  onUpdateInvoice,
  onDeleteInvoice,
  onMarkPaid,
}) => {
  const { t } = useI18n();

  const [activeReceiptInvoice, setActiveReceiptInvoice] = useState<InvoiceRecord | null>(null);
  const [onlinePayModalInvoice, setOnlinePayModalInvoice] = useState<InvoiceRecord | null>(null);
  const [isCreateReceiptOpen, setIsCreateReceiptOpen] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfToast, setPdfToast] = useState<string | null>(null);

  // Helper: Strip Chinese characters and brackets for clean ASCII rendering in PDF
  const cleanText = (str?: string): string => {
    if (!str) return '';
    return str
      .replace(/\s*[\(（][^\x00-\x7F]+[\)）]/g, '')
      .replace(/[^\x00-\x7F]+/g, '')
      .trim();
  };

  // Helper: Format receipt number strictly according to invoice number
  const formatReceiptNo = (inv?: InvoiceRecord | null): string => {
    if (!inv) return 'DLC-INV-2026-0801';
    if (inv.invoiceNumber && inv.invoiceNumber.trim()) {
      return inv.invoiceNumber.trim();
    }
    if (inv.receiptNumber && inv.receiptNumber.trim()) {
      return inv.receiptNumber.trim();
    }
    return 'DLC-INV-2026-0801';
  };

  // Helper: Get strictly accurate date based on actual payment date or billing month
  const getInvoiceDateForDisplay = (inv?: InvoiceRecord | null): string => {
    if (!inv) return '2026-11-05';

    // 1. If paidAt is set (e.g. from payment date in edit modal or payment record), prioritize actual payment date!
    if (inv.paidAt && inv.paidAt.trim()) {
      const pDate = inv.paidAt.trim().split(' ')[0];
      if (/^\d{4}-\d{2}-\d{2}$/.test(pDate)) {
        return pDate;
      }
    }

    // 2. If issueDate is provided, use issueDate
    if (inv.issueDate && inv.issueDate.trim()) {
      const iDate = inv.issueDate.trim().split(' ')[0];
      if (/^\d{4}-\d{2}-\d{2}$/.test(iDate)) {
        return iDate;
      }
    }

    // 3. Fallback to billing month
    const bMonth = (inv.billingMonth || '').toUpperCase();
    const monthsMap: Record<string, string> = {
      JANUARY: '01', FEBRUARY: '02', MARCH: '03', APRIL: '04',
      MAY: '05', JUNE: '06', JULY: '07', AUGUST: '08',
      SEPTEMBER: '09', OCTOBER: '10', NOVEMBER: '11', DECEMBER: '12',
    };
    let y = '2026';
    const yrMatch = bMonth.match(/\b(20\d\d)\b/);
    if (yrMatch) y = yrMatch[1];
    let m = '11';
    for (const [mName, mNum] of Object.entries(monthsMap)) {
      if (bMonth.includes(mName)) {
        m = mNum;
        break;
      }
    }
    return `${y}-${m}-05`;
  };

  // Helper: Format invoice number as DLC-INV-YYYY-MMNN e.g. DLC-INV-2026-0801, DLC-INV-2026-1101
  const formatDlcInvoiceNumber = (billingMonthStr: string, index1Based: number): string => {
    const monthsMap: Record<string, string> = {
      JANUARY: '01', FEBRUARY: '02', MARCH: '03', APRIL: '04',
      MAY: '05', JUNE: '06', JULY: '07', AUGUST: '08',
      SEPTEMBER: '09', OCTOBER: '10', NOVEMBER: '11', DECEMBER: '12',
    };
    const upper = (billingMonthStr || '').toUpperCase().trim();
    let monthCode = '11';
    for (const [mName, mNum] of Object.entries(monthsMap)) {
      if (upper.includes(mName)) {
        monthCode = mNum;
        break;
      }
    }
    let yearNum = '2026';
    const yrMatch = upper.match(/\b(20\d\d)\b/);
    if (yrMatch) {
      yearNum = yrMatch[1];
    } else {
      yearNum = String(new Date().getFullYear());
    }
    const seqStr = String(index1Based).padStart(2, '0');
    return `DLC-INV-${yearNum}-${monthCode}${seqStr}`;
  };

  // Helper: Format amount in words
  const formatAmountInWords = (amount: number): string => {
    const rounded = Math.round(amount);
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    if (rounded === 0) return 'Ringgit Malaysia Zero Only';
    let words = '';
    let n = rounded;
    if (Math.floor(n / 100) > 0) {
      words += ones[Math.floor(n / 100)] + ' Hundred ';
      n %= 100;
    }
    if (n > 0) {
      if (n < 20) {
        words += ones[n] + ' ';
      } else {
        words += tens[Math.floor(n / 10)] + ' ';
        const rem = n % 10;
        if (rem > 0) words += ones[rem] + ' ';
      }
    }
    return `Ringgit Malaysia ${words.trim()} Only`;
  };

  // Helper: Dynamic Notes e.g. "AUGUST TUITION FEE 2026", "OCTOBER TUITION FEE 2026"
  const getDefaultTuitionNotes = (billingMonthStr?: string): string => {
    if (billingMonthStr && billingMonthStr.trim()) {
      const cleaned = billingMonthStr.toUpperCase().trim();
      if (cleaned.includes('TUITION FEE')) return cleaned;
      const parts = cleaned.split(/\s+/);
      if (parts.length >= 2 && !isNaN(Number(parts[parts.length - 1]))) {
        const yr = parts[parts.length - 1];
        const m = parts.slice(0, parts.length - 1).join(' ');
        return `${m} TUITION FEE ${yr}`;
      }
      return `${cleaned} TUITION FEE`;
    }
    const now = new Date();
    const monthNames = [
      'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
      'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
    ];
    return `${monthNames[now.getMonth()]} TUITION FEE ${now.getFullYear()}`;
  };

  // Helper: PDF filename strictly according to month and student name e.g. "DLC-OCT 2026 Receipt (Khayla).pdf"
  const getReceiptPdfFilename = (invoice: InvoiceRecord): string => {
    const fullMonths = [
      { name: 'JANUARY', abbr: 'JAN' }, { name: 'FEBRUARY', abbr: 'FEB' }, { name: 'MARCH', abbr: 'MAR' },
      { name: 'APRIL', abbr: 'APR' }, { name: 'MAY', abbr: 'MAY' }, { name: 'JUNE', abbr: 'JUN' },
      { name: 'JULY', abbr: 'JUL' }, { name: 'AUGUST', abbr: 'AUG' }, { name: 'SEPTEMBER', abbr: 'SEP' },
      { name: 'OCTOBER', abbr: 'OCT' }, { name: 'NOVEMBER', abbr: 'NOV' }, { name: 'DECEMBER', abbr: 'DEC' },
    ];

    let monthAbbr = 'OCT';
    let yearStr = '2026';

    const billingMonthStr = (invoice.billingMonth || '').toUpperCase();
    const dateStr = invoice.paidAt || invoice.issueDate || invoice.dueDate || '';

    let matched = false;
    for (const m of fullMonths) {
      if (billingMonthStr.includes(m.name) || billingMonthStr.includes(m.abbr)) {
        monthAbbr = m.abbr;
        matched = true;
        break;
      }
    }

    const yearMatch = billingMonthStr.match(/\b(20\d{2})\b/) || dateStr.match(/\b(20\d{2})\b/);
    if (yearMatch) {
      yearStr = yearMatch[1];
    } else {
      yearStr = String(new Date().getFullYear());
    }

    if (!matched && dateStr) {
      try {
        const d = new Date(dateStr.replace(/-/g, '/'));
        if (!isNaN(d.getTime())) {
          const monthNamesAbbr = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
          monthAbbr = monthNamesAbbr[d.getMonth()] || 'OCT';
          yearStr = String(d.getFullYear());
        }
      } catch { }
    }

    let studentFirstName = 'Student';
    if (invoice.studentName && invoice.studentName.trim()) {
      const rawFirst = invoice.studentName.trim().split(/\s+/)[0];
      if (rawFirst.toUpperCase() === rawFirst && rawFirst.length > 2) {
        studentFirstName = rawFirst.charAt(0).toUpperCase() + rawFirst.slice(1).toLowerCase();
      } else {
        studentFirstName = rawFirst.charAt(0).toUpperCase() + rawFirst.slice(1);
      }
    }

    return `DLC-${monthAbbr} ${yearStr} Receipt (${studentFirstName}).pdf`;
  };

  // New Receipt Form State
  const currentYearNow = new Date().getFullYear();
  const currentMonthNow = String(new Date().getMonth() + 1).padStart(2, '0');
  const [formStudentId, setFormStudentId] = useState('');
  const [formStudentName, setFormStudentName] = useState('LOGAN');
  const [formParentName, setFormParentName] = useState('ADELIA GEORGE GELIM');
  const [formParentPhone, setFormParentPhone] = useState('+60 19-860 8412');
  const [formPayerName, setFormPayerName] = useState('ADELIA GEORGE GELIM');
  const [formReceiptNumber, setFormReceiptNumber] = useState(`DLC-${currentYearNow}-01`);
  const [formReferenceId, setFormReferenceId] = useState('');
  const [formBillingDate, setFormBillingDate] = useState(new Date().toISOString().split('T')[0]);
  const [formBillingMonth, setFormBillingMonth] = useState(`${currentYearNow}-${currentMonthNow}`);
  const [formPaymentMethod, setFormPaymentMethod] = useState<PaymentMethod>('FPX_ONLINE_BANKING');
  const [formRecipientBank, setFormRecipientBank] = useState('CIMB');
  const [formPaidAt, setFormPaidAt] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formItems, setFormItems] = useState([
    { id: '1', title: 'ONLINE TUITION 1 TO 1 BC (PRIMARY 2)', quantity: 1, unitPrice: 200, totalPrice: 200 },
  ]);

  // Checkbox Selection State
  const [selectedInvoiceIds, setSelectedInvoiceIds] = useState<string[]>([]);

  // Month & Cycle Calculations
  const now = new Date();
  const currentMonthName = now.toLocaleString('en-US', { month: 'long', year: 'numeric' }).toUpperCase();
  const nextMonthDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const nextMonthName = nextMonthDate.toLocaleString('en-US', { month: 'long', year: 'numeric' }).toUpperCase();
  const nextMonthYearMonth = `${nextMonthDate.getFullYear()}-${String(nextMonthDate.getMonth() + 1).padStart(2, '0')}`;
  const currentMonthYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  // Batch Monthly Billing State
  const [isBatchBillingModalOpen, setIsBatchBillingModalOpen] = useState(false);
  const [batchTargetMonth, setBatchTargetMonth] = useState(nextMonthName);
  const [batchDueDate, setBatchDueDate] = useState(`${nextMonthYearMonth}-07`);

  // Filtering & Search State
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'PAID' | 'OVERDUE'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState('ALL');

  // Edit Invoice State
  const [editingInvoice, setEditingInvoice] = useState<InvoiceRecord | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const formatBillingMonthDisplay = (monthVal: string): string => {
    if (!monthVal) return `OCTOBER ${new Date().getFullYear()}`;
    const mMatch = monthVal.match(/^(\d{4})-(\d{2})$/);
    if (mMatch) {
      const d = new Date(parseInt(mMatch[1], 10), parseInt(mMatch[2], 10) - 1, 1);
      return d.toLocaleString('en-US', { month: 'long', year: 'numeric' }).toUpperCase();
    }
    return monthVal.toUpperCase().trim();
  };

  // Quick In-Row Status Changer (Allows user to toggle Paid / Pending / Overdue manually)
  const handleQuickStatusChange = (invoice: InvoiceRecord, newStatus: InvoiceStatus) => {
    const isPaid = newStatus === 'PAID';
    const updated: InvoiceRecord = {
      ...invoice,
      status: newStatus,
      paidAt: isPaid
        ? (invoice.paidAt || new Date().toISOString().replace('T', ' ').substring(0, 19))
        : undefined,
      receiptNumber: isPaid
        ? (invoice.receiptNumber || formatReceiptNo(invoice))
        : invoice.receiptNumber,
    };
    onUpdateInvoice?.(updated);
    setPdfToast(`Updated ${invoice.studentName}'s invoice status to ${newStatus}!`);
    setTimeout(() => setPdfToast(null), 3000);
  };

  // Bulk Status Changer (for selected checkboxes)
  const handleBatchSetStatus = (newStatus: InvoiceStatus) => {
    const isPaid = newStatus === 'PAID';
    selectedInvoiceIds.forEach((id) => {
      const inv = invoices.find((i) => i.id === id);
      if (inv) {
        const updated: InvoiceRecord = {
          ...inv,
          status: newStatus,
          paidAt: isPaid
            ? (inv.paidAt || new Date().toISOString().replace('T', ' ').substring(0, 19))
            : undefined,
          receiptNumber: isPaid
            ? (inv.receiptNumber || formatReceiptNo(inv))
            : inv.receiptNumber,
        };
        onUpdateInvoice?.(updated);
      }
    });
    setPdfToast(`Updated ${selectedInvoiceIds.length} invoice(s) to ${newStatus}!`);
    setSelectedInvoiceIds([]);
    setTimeout(() => setPdfToast(null), 3500);
  };

  // Automated Monthly Billing Generator for all students
  const handleConductBatchBilling = (targetMonth: string, dueDateStr: string, isSilent = false) => {
    const activeStudents = students.filter((s) => s.status !== 'Inactive');
    if (activeStudents.length === 0) {
      if (!isSilent) {
        setPdfToast('No active students found in CRM to bill.');
        setTimeout(() => setPdfToast(null), 3000);
      }
      return;
    }

    // Filter students who don't already have an invoice for this targetMonth
    const missingStudents = activeStudents.filter((std) => {
      const hasInvoice = invoices.some(
        (inv) =>
          (inv.studentId === std.id ||
            inv.studentName.toLowerCase().trim() === std.user.firstName.toLowerCase().trim()) &&
          inv.billingMonth.toLowerCase().trim() === targetMonth.toLowerCase().trim()
      );
      return !hasInvoice;
    });

    if (missingStudents.length === 0) {
      if (!isSilent) {
        setPdfToast(`All active students already have invoices conducted for ${targetMonth}!`);
        setTimeout(() => setPdfToast(null), 4000);
      }
      setIsBatchBillingModalOpen(false);
      return;
    }

    const newInvoices: InvoiceRecord[] = missingStudents.map((std, idx) => {
      const invNumber = formatDlcInvoiceNumber(targetMonth, idx + 1);
      const cleanParentName = std.parentName || 'Parent / Guardian';
      const fee = std.monthlyFee || 100;
      const studentFullName = `${std.user.firstName} ${std.user.lastName || ''}`.trim();

      const monthsMap: Record<string, string> = {
        JANUARY: '01', FEBRUARY: '02', MARCH: '03', APRIL: '04',
        MAY: '05', JUNE: '06', JULY: '07', AUGUST: '08',
        SEPTEMBER: '09', OCTOBER: '10', NOVEMBER: '11', DECEMBER: '12',
      };
      const upper = (targetMonth || '').toUpperCase().trim();
      let mCode = '11';
      for (const [mName, mNum] of Object.entries(monthsMap)) {
        if (upper.includes(mName)) {
          mCode = mNum;
          break;
        }
      }
      let yCode = '2026';
      const yrMatch = upper.match(/\b(20\d\d)\b/);
      if (yrMatch) yCode = yrMatch[1];

      const issueDate = `${yCode}-${mCode}-01`;
      const dueDate = dueDateStr || `${yCode}-${mCode}-07`;
      const paidDate = `${yCode}-${mCode}-05 10:00:00`;

      // Generate standard item title: e.g. PRIMARY SINGLE SUBJECT - BC & MATHS (2 SUBJECTS)
      // or ONLINE 1 TO 1 (RM70/HOUR) - BC & MATHS (2 SUBJECTS)
      const subjList: string[] = (std.enrolledSubjects && std.enrolledSubjects.length > 0)
        ? std.enrolledSubjects.map((s) => {
          const up = s.toUpperCase().trim();
          if (up === 'MATH' || up === 'MATHS' || up === 'MATHEMATICS') return 'MATHS';
          if (up === 'BC' || up === 'CHINESE') return 'BC';
          if (up === 'BM' || up === 'MALAY') return 'BM';
          if (up === 'BI' || up === 'ENGLISH') return 'BI';
          if (up === 'SC' || up === 'SCIENCE') return 'SC';
          return up;
        })
        : [];
      const subjStr = subjList.length > 0 ? subjList.join(' & ') : '';
      const subjCountStr = subjList.length > 0 ? ` (${subjList.length} SUBJECT${subjList.length > 1 ? 'S' : ''})` : '';

      const isOnline = std.tuitionMode === 'ONLINE' || (std.id && std.id.startsWith('std-onl-'));
      let itemTitle = std.packageId || 'MONTHLY TUITION PACKAGE';
      let itemQty = 1;
      let itemUnit = fee;

      if (isOnline) {
        if (std.id === 'std-onl-ara' || studentFullName.includes('ARA MARJORIE')) {
          itemTitle = 'ONLINE 1 TO 1 (RM70/HOUR) - BC & MATHS (2 SUBJECTS)';
          itemQty = 2;
          itemUnit = 70;
        } else if (std.id === 'std-onl-maryam' || studentFullName.includes('MARYAM MEDINA')) {
          itemTitle = 'ONLINE 1 TO 1 (RM70/HOUR) - BC & BI (2 SUBJECTS)';
          itemQty = 2;
          itemUnit = 70;
        } else if (std.id === 'std-onl-logan' || studentFullName.includes('LOGAN DAVID')) {
          itemTitle = 'ONLINE 1 TO 1 (RM50/HOUR) - BC (1 SUBJECT)';
          itemQty = 1;
          itemUnit = 200;
        } else if (subjStr) {
          itemTitle = `ONLINE 1 TO 1 - ${subjStr}${subjCountStr}`;
        }
      } else {
        const pkgLow = (std.packageId || '').toLowerCase();
        let base = 'PRIMARY SINGLE SUBJECT';
        if (pkgLow.includes('sjkc-full') || (pkgLow.includes('full') && std.syllabus === 'SJKC')) {
          base = 'SJKC FULL SUBJECT';
        } else if (pkgLow.includes('sk-full') || pkgLow.includes('full')) {
          base = 'SK FULL SUBJECT';
        } else if (std.level && std.level.startsWith('FORM')) {
          base = 'SECONDARY SINGLE SUBJECT';
        }

        if (subjStr) {
          itemTitle = `${base} - ${subjStr}${subjCountStr}`;
          itemQty = subjList.length || 1;
          itemUnit = Math.round(fee / (subjList.length || 1));
        } else if (std.packageId) {
          itemTitle = std.packageId.toUpperCase();
        }
      }

      return {
        id: `inv-auto-${Date.now()}-${idx}-${std.id}`,
        invoiceNumber: invNumber,
        receiptNumber: invNumber,
        referenceId: invNumber,
        payerName: cleanParentName,
        studentId: std.id,
        studentName: studentFullName,
        parentName: cleanParentName,
        parentPhone: std.parentPhone || std.user.phoneNumber || '+60 11-6861 9946',
        billingMonth: targetMonth,
        issueDate,
        dueDate,
        paidAt: paidDate,
        subtotalAmount: fee,
        discountAmount: 0,
        taxAmount: 0,
        totalAmount: fee,
        status: 'PENDING', // Conducted as PENDING! NOT marked as paid.
        paymentMethod: 'FPX_ONLINE_BANKING',
        recipientBank: 'CIMB',
        notes: getDefaultTuitionNotes(targetMonth),
        items: [
          {
            id: '1',
            title: itemTitle,
            quantity: itemQty,
            unitPrice: itemUnit,
            totalPrice: fee,
          },
        ],
      };
    });

    if (onBatchAddInvoices) {
      onBatchAddInvoices(newInvoices);
    } else {
      newInvoices.forEach((inv) => onAddInvoice?.(inv));
    }

    setIsBatchBillingModalOpen(false);
    setPdfToast(
      `🎉 Successfully conducted ${newInvoices.length} billing invoices for ${targetMonth} as PENDING! You can set status (Paid/Pending/Overdue) by yourself.`
    );
    setTimeout(() => setPdfToast(null), 5000);
  };

  // Automated check on the 1st of the month: conducts billing automatically if due
  useEffect(() => {
    const today = new Date();
    const currentMonthLabel = today.toLocaleString('en-US', { month: 'long', year: 'numeric' });
    const lastAutoMonth = localStorage.getItem('dlc_last_auto_billed_month');

    if (currentRole === 'SUPER_ADMIN' && today.getDate() === 1 && lastAutoMonth !== currentMonthLabel && students.length > 0) {
      const yearMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
      handleConductBatchBilling(currentMonthLabel, `${yearMonth}-07`, true);
      localStorage.setItem('dlc_last_auto_billed_month', currentMonthLabel);
    }
  }, [students.length]);

  const handleOpenCreateReceipt = () => {
    const year = new Date().getFullYear();
    const nextSeq = String(invoices.length + 1).padStart(2, '0');
    setFormReceiptNumber(`DLC-${year}-${nextSeq}`);
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    setFormPaidAt(todayStr);
    const mStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    setFormBillingMonth(mStr);
    setFormBillingDate(now.toISOString().split('T')[0]);
    setFormReferenceId(''); // Entered by user according to bank receipt
    setFormNotes(getDefaultTuitionNotes(mStr));
    setIsCreateReceiptOpen(true);
  };

  const handleOpenEdit = (inv: InvoiceRecord) => {
    const defaultNotes = getDefaultTuitionNotes(inv.billingMonth || inv.paidAt || inv.issueDate);
    const notes = (!inv.notes || inv.notes.startsWith('PAID IN FULL') || inv.notes.startsWith('PACKAGE FEE') || inv.notes.includes('Monthly tuition fee for'))
      ? defaultNotes
      : inv.notes;
    setEditingInvoice({
      ...inv,
      notes,
    });
    setIsEditModalOpen(true);
  };

  const handleSaveEditInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInvoice) return;
    const toSave: InvoiceRecord = {
      ...editingInvoice,
      paidAt: editingInvoice.paidAt ? editingInvoice.paidAt.trim() : editingInvoice.paidAt,
    };
    onUpdateInvoice?.(toSave);
    if (activeReceiptInvoice && activeReceiptInvoice.id === toSave.id) {
      setActiveReceiptInvoice(toSave);
    }
    setIsEditModalOpen(false);
    setPdfToast(`Updated Receipt & Reference ID for ${toSave.invoiceNumber} successfully!`);
    setTimeout(() => setPdfToast(null), 3000);
  };

  const handleSelectStudent = (stdId: string) => {
    setFormStudentId(stdId);
    const found = students.find((s) => s.id === stdId);
    if (found) {
      const sName = cleanText(`${found.user.firstName} ${found.user.lastName}`);
      const pName = cleanText(found.parentName) || 'Parent / Guardian';
      setFormStudentName(sName);
      setFormParentName(pName);
      setFormPayerName(pName);
      setFormParentPhone(found.parentPhone || '+60 19-860 8412');
    }
  };

  const handleAddItemRow = () => {
    setFormItems((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        title: 'Form 5 SPM Chemistry Mastery',
        quantity: 1,
        unitPrice: 160,
        totalPrice: 160,
      },
    ]);
  };

  const handleRemoveItemRow = (id: string) => {
    setFormItems((prev) => (prev.length > 1 ? prev.filter((i) => i.id !== id) : prev));
  };

  const handleItemChange = (id: string, field: 'title' | 'unitPrice', val: string | number) => {
    setFormItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (field === 'title') {
          return { ...item, title: String(val) };
        }
        if (field === 'unitPrice') {
          const u = Number(val) || 0;
          return { ...item, unitPrice: u, totalPrice: u, quantity: 1 };
        }
        return item;
      })
    );
  };

  const formSubtotal = formItems.reduce((acc, item) => acc + item.totalPrice, 0);
  const formTotalDue = formSubtotal;

  // Helper to get sort key for month like "AUGUST 2026" -> 202608
  const getMonthSortKey = (mStr: string): number => {
    const monthsMap: Record<string, number> = {
      JANUARY: 1, FEBRUARY: 2, MARCH: 3, APRIL: 4,
      MAY: 5, JUNE: 6, JULY: 7, AUGUST: 8,
      SEPTEMBER: 9, OCTOBER: 10, NOVEMBER: 11, DECEMBER: 12,
    };
    const upper = (mStr || '').toUpperCase().trim();
    let m = 1;
    for (const [k, v] of Object.entries(monthsMap)) {
      if (upper.includes(k)) {
        m = v;
        break;
      }
    }
    const yrMatch = upper.match(/\b(20\d\d)\b/);
    const yr = yrMatch ? parseInt(yrMatch[1], 10) : 2026;
    return yr * 100 + m;
  };

  // Unique billing months from all invoices, strictly normalized to UPPERCASE
  const rawMonthSet = new Set<string>();
  invoices.forEach((inv) => {
    if (inv.billingMonth && inv.billingMonth.trim()) {
      rawMonthSet.add(inv.billingMonth.trim().toUpperCase());
    }
  });
  if (currentMonthName) rawMonthSet.add(currentMonthName.toUpperCase().trim());
  if (nextMonthName) rawMonthSet.add(nextMonthName.toUpperCase().trim());

  const availableBillingMonths = Array.from(rawMonthSet).sort(
    (a, b) => getMonthSortKey(a) - getMonthSortKey(b)
  );

  // Student role only sees their own tuition invoice (std-1)
  const baseInvoices =
    currentRole === 'STUDENT'
      ? invoices.filter((inv) => Boolean(studentId) && inv.studentId === studentId)
      : invoices;

  // Filtered invoices
  const visibleInvoices = baseInvoices.filter((inv) => {
    if (statusFilter === 'PAID' && inv.status !== 'PAID') return false;
    if (statusFilter === 'PENDING' && inv.status !== 'PENDING' && inv.status !== 'ISSUED') return false;
    if (statusFilter === 'OVERDUE' && inv.status !== 'OVERDUE') return false;
    if (monthFilter !== 'ALL' && (inv.billingMonth || '').toUpperCase().trim() !== monthFilter.toUpperCase().trim()) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const match =
        inv.studentName.toLowerCase().includes(q) ||
        inv.parentName.toLowerCase().includes(q) ||
        inv.invoiceNumber.toLowerCase().includes(q) ||
        (inv.receiptNumber && inv.receiptNumber.toLowerCase().includes(q)) ||
        (inv.referenceId && inv.referenceId.toLowerCase().includes(q));
      if (!match) return false;
    }

    return true;
  });

  // Financial Stats
  const totalInvoicedAmount = baseInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const paidInvoices = baseInvoices.filter((inv) => inv.status === 'PAID');
  const paidAmount = paidInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const pendingInvoices = baseInvoices.filter((inv) => inv.status === 'PENDING' || inv.status === 'ISSUED');
  const pendingAmount = pendingInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const overdueInvoices = baseInvoices.filter((inv) => inv.status === 'OVERDUE');
  const overdueAmount = overdueInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);

  const downloadPdfFile = (pdf: jsPDF, filename: string) => {
    try {
      // 1. Direct Blob URL download link (most reliable across all modern browsers)
      const blob = pdf.output('blob');
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        try {
          document.body.removeChild(link);
          window.URL.revokeObjectURL(blobUrl);
        } catch { }
      }, 1500);
      return;
    } catch (blobErr) {
      console.warn('Blob URL download failed, trying pdf.save:', blobErr);
    }

    try {
      // 2. jsPDF built-in save
      pdf.save(filename);
      return;
    } catch (saveErr) {
      console.warn('pdf.save failed, trying data URI:', saveErr);
    }

    try {
      // 3. Data URI fallback
      const dataUri = pdf.output('datauristring');
      const link = document.createElement('a');
      link.href = dataUri;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        try {
          document.body.removeChild(link);
        } catch { }
      }, 1500);
    } catch (uriErr) {
      console.error('All PDF download triggers failed:', uriErr);
    }
  };

  const generateDirectVectorPdf = (invoice: InvoiceRecord): jsPDF => {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const receiptNo = formatReceiptNo(invoice);

    // Header Logo
    try {
      pdf.addImage(LOGO_BASE64, 'JPEG', 15, 14, 20, 20);
    } catch { }

    // Center Name & Details
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(16);
    pdf.setTextColor(15, 23, 42);
    pdf.text('DREAM LEARNING CENTER', 38, 20);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(100, 116, 139);
    pdf.text('17, Lorong Anggur, 1, Jln Kolombong, 1st Floor,', 38, 25.5);
    pdf.text('88450 Kota Kinabalu, Sabah', 38, 29.5);
    pdf.text('Tel: +60 11-6861 9946', 38, 33.5);

    // Official Receipt Title & Receipt No (No green box, No status)
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(13);
    pdf.setTextColor(15, 23, 42);
    pdf.text('OFFICIAL RECEIPT', 195, 20, { align: 'right' });

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(71, 85, 105);
    pdf.text(`Receipt No: ${receiptNo}`, 195, 27, { align: 'right' });

    // Divider
    pdf.setDrawColor(203, 213, 225);
    pdf.setLineWidth(0.4);
    pdf.line(15, 38, 195, 38);

    // 1. BILL Section (Clean, no border boxes)
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(100, 116, 139);
    pdf.text('BILL', 15, 46);

    pdf.setFontSize(9.5);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(15, 23, 42);
    pdf.text(cleanText(invoice.studentName), 15, 52);

    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(71, 85, 105);
    const parentLabel = "Parent's Name: ";
    pdf.text(parentLabel, 15, 57.5);
    const parentLabelW = pdf.getTextWidth(parentLabel);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(15, 23, 42);
    pdf.text(cleanText(invoice.parentName) || 'Parent / Guardian', 15 + parentLabelW, 57.5);

    const rightColX = 125;

    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(71, 85, 105);
    const contactLabel = "Parent's Contact Number: ";
    pdf.text(contactLabel, rightColX, 57.5);
    const contactLabelW = pdf.getTextWidth(contactLabel);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(15, 23, 42);
    pdf.text(invoice.parentPhone || '+60 11-6861 9946', rightColX + contactLabelW, 57.5);

    // 2. PAYMENT DETAILS Section (directly below BILL, clean, no border boxes)
    // Only 4 fields: Reference ID, Name (Person who paid), Payment Method (NO account number), Date
    const payerDisplayName = cleanText(invoice.payerName || invoice.parentName || invoice.studentName).toUpperCase();
    const bankName = (invoice.recipientBank || '').toUpperCase();
    const paymentMethodDisplay = invoice.paymentMethod === 'CASH'
      ? 'CASH PAYMENT'
      : (bankName ? `FPX ONLINE BANKING (${bankName})` : 'FPX ONLINE BANKING');
    const cleanDateDisplay = getInvoiceDateForDisplay(invoice);

    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(100, 116, 139);
    pdf.text('PAYMENT DETAILS', 15, 67);

    pdf.setFontSize(8);
    // Col 1: Reference ID & Name (Paid by that person)
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(71, 85, 105);
    pdf.text('Reference ID: ', 15, 73);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(15, 23, 42);
    const refIdDisplay = (invoice.referenceId && invoice.referenceId !== 'PENDING')
      ? invoice.referenceId
      : invoice.invoiceNumber;
    pdf.text(refIdDisplay, 38, 73);

    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(71, 85, 105);
    pdf.text('Name: ', 15, 78.5);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(15, 23, 42);
    pdf.text(payerDisplayName, 26, 78.5);

    // Col 2: Payment Method (NO account number) & Date (moved to the right)
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(71, 85, 105);
    const payMethodLabel = 'Payment Method: ';
    pdf.text(payMethodLabel, rightColX, 73);
    const payMethodLabelW = pdf.getTextWidth(payMethodLabel);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(15, 23, 42);
    pdf.text(paymentMethodDisplay, rightColX + payMethodLabelW, 73);

    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(71, 85, 105);
    const dateLabel = 'Date: ';
    pdf.text(dateLabel, rightColX, 78.5);
    const dateLabelW = pdf.getTextWidth(dateLabel);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(15, 23, 42);
    pdf.text(cleanDateDisplay, rightColX + dateLabelW, 78.5);

    // Items Table Header (Package, No Sessions)
    let y = 87;
    pdf.setFillColor(241, 245, 249);
    pdf.rect(15, y, 180, 7.5, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(51, 65, 85);
    pdf.text('No.', 20, y + 5);
    pdf.text('Package', 35, y + 5);
    pdf.text('Fee (MYR)', 175, y + 5);

    y += 7.5;
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(15, 23, 42);

    invoice.items.forEach((item, idx) => {
      pdf.setDrawColor(241, 245, 249);
      pdf.line(15, y + 9, 195, y + 9);
      pdf.text(String(idx + 1), 20, y + 5.5);
      pdf.text(cleanText(item.title).substring(0, 70), 35, y + 5.5);
      pdf.text(item.totalPrice.toFixed(2), 175, y + 5.5);
      y += 9;
    });

    // Totals (No discount)
    const totalsY = y + 8;
    pdf.setDrawColor(203, 213, 225);
    pdf.line(125, totalsY, 195, totalsY);

    // Notes under the table (left side)
    let notesOffset = 0;
    if (invoice.notes && invoice.notes.trim()) {
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(100, 116, 139);
      pdf.text('Notes:', 15, totalsY + 6);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(51, 65, 85);
      const splitNotes = pdf.splitTextToSize(cleanText(invoice.notes), 105);
      pdf.text(splitNotes, 15, totalsY + 11);
      notesOffset = Math.max(0, (splitNotes.length - 1) * 4);
    }

    pdf.setFontSize(8.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text('Subtotal:', 130, totalsY + 6);
    pdf.setTextColor(15, 23, 42);
    pdf.text(`RM ${invoice.subtotalAmount.toFixed(2)}`, 175, totalsY + 6);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10.5);
    pdf.setTextColor(15, 23, 42);
    pdf.text('Total Due (MYR):', 130, totalsY + 13);
    pdf.setTextColor(37, 99, 235);
    pdf.text(`RM ${invoice.totalAmount.toFixed(2)}`, 175, totalsY + 13);

    // Amount in Words
    const wordsY = Math.max(totalsY + 22, totalsY + 13 + notesOffset + 7);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(100, 116, 139);
    pdf.text('Amount in Words:', 15, wordsY);
    pdf.setFont('helvetica', 'italic');
    pdf.setTextColor(51, 65, 85);
    pdf.text(formatAmountInWords(invoice.totalAmount), 42, wordsY);

    return pdf;
  };

  const handleSaveReceiptPdf = (invoice: InvoiceRecord) => {
    setIsGeneratingPdf(true);
    const receiptNo = formatReceiptNo(invoice);
    const filename = getReceiptPdfFilename(invoice);

    try {
      const vectorPdf = generateDirectVectorPdf(invoice);
      downloadPdfFile(vectorPdf, filename);
      setPdfToast(`Receipt saved as PDF successfully! Downloaded: ${filename}`);
      setTimeout(() => setPdfToast(null), 4000);
    } catch (err) {
      console.error('Error generating PDF receipt:', err);
      // Absolute minimal fallback
      try {
        const fallbackPdf = new jsPDF('p', 'mm', 'a4');
        fallbackPdf.setFont('helvetica', 'bold');
        fallbackPdf.setFontSize(16);
        fallbackPdf.text('DREAM LEARNING CENTER', 20, 25);
        fallbackPdf.setFontSize(10);
        fallbackPdf.text(`Receipt: ${receiptNo}`, 20, 35);
        fallbackPdf.text(`Student: ${cleanText(invoice.studentName)}`, 20, 42);
        fallbackPdf.text(`Total: RM ${invoice.totalAmount.toFixed(2)}`, 20, 49);
        downloadPdfFile(fallbackPdf, filename);
      } catch (fErr) {
        console.error('Fallback PDF failed:', fErr);
      }
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleTableSavePdf = (inv: InvoiceRecord) => {
    setActiveReceiptInvoice(inv);
    handleSaveReceiptPdf(inv);
  };

  const handleConfirmGenerateReceipt = (andDownloadPdf: boolean) => {
    const targetMonthStr = formatBillingMonthDisplay(formBillingMonth);
    const existingInMonth = invoices.filter((i) => (i.billingMonth || '').toUpperCase() === targetMonthStr.toUpperCase()).length;
    const assignedInvNo = formatDlcInvoiceNumber(targetMonthStr, existingInMonth + 1);
    const assignedReceiptNo = formReceiptNumber.trim() || assignedInvNo;
    const assignedRefId = formReferenceId.trim() || assignedInvNo;
    const assignedPayerName = formPayerName.trim() || formParentName.trim() || formStudentName.trim();

    const newInvoice: InvoiceRecord = {
      id: `inv-${Date.now()}`,
      invoiceNumber: assignedInvNo,
      receiptNumber: assignedReceiptNo,
      referenceId: assignedRefId,
      payerName: assignedPayerName,
      studentId: formStudentId || 'std-1',
      studentName: formStudentName.trim() || 'LOGAN',
      parentName: formParentName.trim() || 'ADELIA GEORGE GELIM',
      parentPhone: formParentPhone.trim() || '+60 19-860 8412',
      billingMonth: targetMonthStr,
      issueDate: formBillingDate || getInvoiceDateForDisplay({ billingMonth: targetMonthStr } as InvoiceRecord),
      dueDate: formBillingDate || getInvoiceDateForDisplay({ billingMonth: targetMonthStr } as InvoiceRecord),
      subtotalAmount: formSubtotal,
      discountAmount: 0,
      taxAmount: 0,
      totalAmount: formSubtotal,
      status: 'PAID',
      paidAt: formPaidAt || `${getInvoiceDateForDisplay({ billingMonth: targetMonthStr } as InvoiceRecord)} 10:00:00`,
      paymentMethod: formPaymentMethod,
      recipientBank: formPaymentMethod === 'CASH' ? '' : (formRecipientBank.trim() || 'CIMB'),
      notes: formNotes.trim(),
      items: formItems.map((item, idx) => ({
        id: item.id || String(idx + 1),
        title: item.title,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
      })),
    };

    onAddInvoice?.(newInvoice);
    setIsCreateReceiptOpen(false);

    if (andDownloadPdf) {
      handleSaveReceiptPdf(newInvoice);
      setActiveReceiptInvoice(newInvoice);
    } else {
      setPdfToast(`Official Receipt ${newInvoice.receiptNumber} recorded successfully!`);
      setTimeout(() => setPdfToast(null), 4000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
              <CreditCard className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Tuition & Financial Management
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            {t.billing.title}
          </h1>
          <p className="text-slate-500 text-sm mt-1 max-w-2xl">
            {t.billing.subtitle}
          </p>
        </div>

        {currentRole === 'SUPER_ADMIN' && (
          <div className="flex flex-wrap items-center gap-2.5">
            {/* 1-Click Conduct Monthly Invoices */}
            <button
              onClick={() => setIsBatchBillingModalOpen(true)}
              className="px-4 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 active:scale-95 cursor-pointer"
              title="Automatically conduct billing invoices for all students for the month as PENDING"
            >
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Conduct Monthly Invoices</span>
            </button>

            {/* Custom Individual Receipt Modal */}
            <button
              onClick={handleOpenCreateReceipt}
              className="px-4 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Custom Receipt</span>
            </button>
          </div>
        )}
      </div>

      {/* Batch Monthly Billing Modal */}
      {isBatchBillingModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto flex items-center justify-center">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="bg-white text-slate-900 px-6 py-4 flex items-center justify-between border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="p-2 bg-blue-100 text-blue-700 rounded-lg">
                  <Zap className="w-4 h-4 text-amber-500" />
                </span>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Conduct Monthly Invoices</h3>
                  <p className="text-[11px] text-slate-500">
                    Automatically conducts invoices for all active CRM students as PENDING.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsBatchBillingModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4 text-xs">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-1.5 text-amber-900">
                <div className="font-bold flex items-center gap-1.5 text-xs text-amber-950">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span>Important Note on Billing Status (账单状态说明):</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  All newly generated invoices will be set to <strong>PENDING (待付款)</strong> with invoice receipt numbers. <strong>None will be marked as Paid</strong>. You have complete manual control to mark each student as <strong>Paid</strong>, <strong>Pending</strong>, or <strong>Overdue</strong> from the table.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Target Billing Month (账单月份):
                </label>
                <select
                  value={batchTargetMonth}
                  onChange={(e) => {
                    const m = e.target.value;
                    setBatchTargetMonth(m);
                    const mMatch = m.match(/(\w+)\s+(\d{4})/);
                    if (mMatch) {
                      const d = new Date(`${mMatch[1]} 1, ${mMatch[2]}`);
                      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                      setBatchDueDate(`${ym}-07`);
                    }
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 font-bold focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
                >
                  <option value={nextMonthName}>Next Month: {nextMonthName} (下个月 - 推荐)</option>
                  <option value={currentMonthName}>Current Month: {currentMonthName} (当月)</option>
                  {availableBillingMonths
                    .filter((m) => m !== nextMonthName && m !== currentMonthName)
                    .map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Payment Due Date (付款截止日期):
                </label>
                <input
                  type="date"
                  value={batchDueDate}
                  onChange={(e) => setBatchDueDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 font-medium focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
                />
              </div>

              {/* Summary calculation */}
              {(() => {
                const activeStds = students.filter((s) => s.status !== 'Inactive');
                const alreadyBilled = activeStds.filter((s) =>
                  invoices.some(
                    (inv) =>
                      (inv.studentId === s.id ||
                        inv.studentName.toLowerCase().trim() === s.user.firstName.toLowerCase().trim()) &&
                      inv.billingMonth.toLowerCase().trim() === batchTargetMonth.toLowerCase().trim()
                  )
                );
                const toBillCount = activeStds.length - alreadyBilled.length;
                return (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                    <div className="flex justify-between text-slate-600">
                      <span>Total Active Students in CRM:</span>
                      <strong className="text-slate-900">{activeStds.length} students</strong>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Already Billed for {batchTargetMonth}:</span>
                      <strong className="text-emerald-700">{alreadyBilled.length} students</strong>
                    </div>
                    <div className="border-t border-slate-200 pt-1.5 flex justify-between font-bold text-slate-900">
                      <span>New Invoices to Conduct (as PENDING):</span>
                      <span className="text-blue-700 font-mono text-sm">{toBillCount} Invoices</span>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Actions */}
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setIsBatchBillingModalOpen(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl font-bold text-xs transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleConductBatchBilling(batchTargetMonth, batchDueDate, false)}
                className="px-5 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-2 active:scale-95 cursor-pointer"
              >
                <Zap className="w-4 h-4 text-amber-300" />
                <span>Confirm & Conduct Invoices</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Financial Overview Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Invoiced */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total Invoiced (学费总开单)</span>
            <FileText className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-lg sm:text-2xl font-black text-slate-900 font-mono">
            RM {totalInvoicedAmount.toFixed(2)}
          </div>
          <div className="text-[11px] text-slate-400">
            {baseInvoices.length} total invoice records
          </div>
        </div>

        {/* Pending / Unpaid */}
        <div
          onClick={() => setStatusFilter(statusFilter === 'PENDING' ? 'ALL' : 'PENDING')}
          className={`bg-white p-4 sm:p-5 rounded-2xl border transition shadow-2xs space-y-1 cursor-pointer ${statusFilter === 'PENDING'
              ? 'border-amber-400 ring-2 ring-amber-400/20 bg-amber-50/20'
              : 'border-slate-200/80 hover:border-amber-300'
            }`}
        >
          <div className="flex items-center justify-between text-amber-800 text-xs font-semibold">
            <span>Pending (待付款)</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-lg sm:text-2xl font-black text-amber-700 font-mono">
            RM {pendingAmount.toFixed(2)}
          </div>
          <div className="text-[11px] text-amber-600 font-medium">
            {pendingInvoices.length} unpaid invoices
          </div>
        </div>

        {/* Paid / Collected */}
        <div
          onClick={() => setStatusFilter(statusFilter === 'PAID' ? 'ALL' : 'PAID')}
          className={`bg-white p-4 sm:p-5 rounded-2xl border transition shadow-2xs space-y-1 cursor-pointer ${statusFilter === 'PAID'
              ? 'border-emerald-400 ring-2 ring-emerald-400/20 bg-emerald-50/20'
              : 'border-slate-200/80 hover:border-emerald-300'
            }`}
        >
          <div className="flex items-center justify-between text-emerald-800 text-xs font-semibold">
            <span>Paid / Collected (已收款)</span>
            <CheckCircle className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-lg sm:text-2xl font-black text-emerald-700 font-mono">
            RM {paidAmount.toFixed(2)}
          </div>
          <div className="text-[11px] text-emerald-600 font-medium">
            {paidInvoices.length} paid receipts
          </div>
        </div>

        {/* Overdue */}
        <div
          onClick={() => setStatusFilter(statusFilter === 'OVERDUE' ? 'ALL' : 'OVERDUE')}
          className={`bg-white p-4 sm:p-5 rounded-2xl border transition shadow-2xs space-y-1 cursor-pointer ${statusFilter === 'OVERDUE'
              ? 'border-rose-400 ring-2 ring-rose-400/20 bg-rose-50/20'
              : 'border-slate-200/80 hover:border-rose-300'
            }`}
        >
          <div className="flex items-center justify-between text-rose-800 text-xs font-semibold">
            <span>Overdue (已逾期)</span>
            <AlertCircle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-lg sm:text-2xl font-black text-rose-700 font-mono">
            RM {overdueAmount.toFixed(2)}
          </div>
          <div className="text-[11px] text-rose-600 font-medium">
            {overdueInvoices.length} overdue invoices
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Controls */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${statusFilter === 'ALL'
                ? 'bg-[#0f2b5c] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
          >
            All Invoices ({baseInvoices.length})
          </button>
          <button
            onClick={() => setStatusFilter('PENDING')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${statusFilter === 'PENDING'
                ? 'bg-[#0f2b5c] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Pending ({pendingInvoices.length})</span>
          </button>
          <button
            onClick={() => setStatusFilter('PAID')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${statusFilter === 'PAID'
                ? 'bg-[#0f2b5c] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
          >
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Paid ({paidInvoices.length})</span>
          </button>
          <button
            onClick={() => setStatusFilter('OVERDUE')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${statusFilter === 'OVERDUE'
                ? 'bg-[#0f2b5c] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Overdue ({overdueInvoices.length})</span>
          </button>
        </div>

        {/* Month Selector & Search Bar */}
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          {/* Month Filter */}
          <div className="relative">
            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 pr-7 text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer appearance-none"
            >
              <option value="ALL">All Months (全部月份)</option>
              {availableBillingMonths.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Search Box */}
          <div className="relative flex-1 sm:w-60">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student, parent, receipt..."
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Generate Official Receipt Modal */}
      {isCreateReceiptOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto flex items-center justify-center">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
                  <FileText className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-bold text-sm">Generate Official Receipt (开具正式收据)</h3>
                  <p className="text-[11px] text-slate-400">
                    Create paid tuition receipts with Sabah letterhead and instant direct PDF export.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateReceiptOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto text-xs">
              {/* Student Quick Pick */}
              {students.length > 0 && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Quick-Select Enrolled Student (快速选择在籍学员):
                  </label>
                  <select
                    value={formStudentId}
                    onChange={(e) => handleSelectStudent(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    <option value="">-- Choose Existing Student or Enter Below --</option>
                    {students.map((std) => (
                      <option key={std.id} value={std.id}>
                        {std.user.firstName} {std.user.lastName} ({std.studentCode}) • Parent: {std.parentName || 'N/A'}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Part 1: Student & Parent Info */}
              <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2 pb-2.5 border-b border-slate-200">
                  <div className="w-5 h-5 rounded-md bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">1</div>
                  <h4 className="text-xs font-bold text-slate-800">Student & Parent Info (学员与家长信息)</h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Student Full Name (学员姓名) *
                    </label>
                    <input
                      type="text"
                      value={formStudentName}
                      onChange={(e) => setFormStudentName(e.target.value)}
                      placeholder="e.g. Tan Wei Lun (陈伟伦)"
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 font-semibold focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Parent's Name (家长姓名) *
                    </label>
                    <input
                      type="text"
                      value={formParentName}
                      onChange={(e) => {
                        setFormParentName(e.target.value);
                        if (!formPayerName || formPayerName === formParentName) {
                          setFormPayerName(e.target.value);
                        }
                      }}
                      placeholder="e.g. ADELIA GEORGE GELIM"
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Parent's Contact (联系电话) *
                    </label>
                    <input
                      type="text"
                      value={formParentPhone}
                      onChange={(e) => setFormParentPhone(e.target.value)}
                      placeholder="+60 19-860 8412"
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none font-mono bg-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Receipt Number (收据编号) *
                    </label>
                    <div className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-100 text-slate-800 font-mono font-bold text-xs flex items-center justify-between">
                      <span>{formReceiptNumber}</span>
                      <span className="text-[10px] text-emerald-700 bg-emerald-100/90 px-1.5 py-0.5 rounded font-sans font-semibold">
                        Auto Generated
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Billing Date (账单日期) *
                    </label>
                    <input
                      type="date"
                      value={formBillingDate}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormBillingDate(val);
                        if (val) {
                          const mMatch = val.match(/^(\d{4})-(\d{2})/);
                          if (mMatch) setFormBillingMonth(`${mMatch[1]}-${mMatch[2]}`);
                        }
                      }}
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none font-medium cursor-pointer bg-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Billing Month (账单月份) *
                    </label>
                    <input
                      type="text"
                      value={formBillingMonth}
                      onChange={(e) => setFormBillingMonth(e.target.value)}
                      placeholder="e.g. 2026-10"
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 font-mono text-xs focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Part 2: Payment Details */}
              <div className="bg-emerald-50/50 border border-emerald-200/80 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2 pb-2.5 border-b border-emerald-200/60">
                  <div className="w-5 h-5 rounded-md bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">2</div>
                  <h4 className="text-xs font-bold text-slate-800">Payment Details (付款信息)</h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Reference ID (转账参考编号) *
                    </label>
                    <input
                      type="text"
                      required
                      value={formReferenceId}
                      onChange={(e) => setFormReferenceId(e.target.value)}
                      placeholder="e.g. REF-20260804-5854"
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 font-mono text-xs focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Payer Name (付款人姓名) *
                    </label>
                    <input
                      type="text"
                      required
                      value={formPayerName}
                      onChange={(e) => setFormPayerName(e.target.value)}
                      placeholder="e.g. ADELIA GEORGE GELIM"
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 font-semibold focus:ring-2 focus:ring-emerald-500 outline-none text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Payment Date (付款日期) *
                    </label>
                    <input
                      type="date"
                      required
                      value={formPaidAt}
                      onChange={(e) => setFormPaidAt(e.target.value)}
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 text-xs focus:ring-2 focus:ring-emerald-500 outline-none bg-white cursor-pointer font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Payment Method (支付方式)
                    </label>
                    <select
                      value={formPaymentMethod === 'CASH' ? 'CASH' : 'FPX_ONLINE_BANKING'}
                      onChange={(e) => setFormPaymentMethod(e.target.value as PaymentMethod)}
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none font-medium bg-white cursor-pointer text-xs"
                    >
                      <option value="CASH">Cash Payment (现金付款)</option>
                      <option value="FPX_ONLINE_BANKING">FPX Online Banking (网银支付)</option>
                    </select>
                  </div>

                  {formPaymentMethod !== 'CASH' && (
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                        Bank Name (银行名称)
                      </label>
                      <input
                        type="text"
                        value={formRecipientBank}
                        onChange={(e) => setFormRecipientBank(e.target.value)}
                        placeholder="e.g. MAYBANK / CIMB / PUBLIC BANK"
                        className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none text-xs font-semibold bg-white"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Package & Tuition Items (No Sessions) */}
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                    Package Items (学费科目与配套清单):
                  </span>
                  <button
                    type="button"
                    onClick={handleAddItemRow}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-100/70 hover:bg-emerald-100 px-2.5 py-1 rounded-lg transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Package</span>
                  </button>
                </div>

                {/* Quick Select Official Packages */}
                <div className="flex flex-wrap items-center gap-1.5 p-2 bg-emerald-50/50 rounded-xl border border-emerald-100">
                  <span className="text-[10px] font-bold text-emerald-900 uppercase tracking-wider">Quick Fill Package:</span>
                  {OFFICIAL_COURSE_PACKAGES.map((pkg) => (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => {
                        setFormItems([
                          {
                            id: String(Date.now()),
                            title: pkg.name,
                            quantity: 1,
                            unitPrice: pkg.monthlyFeeMYR,
                            totalPrice: pkg.monthlyFeeMYR,
                          },
                        ]);
                      }}
                      className="text-[10px] font-bold px-2 py-1 rounded-lg bg-white hover:bg-emerald-100/80 text-emerald-800 border border-emerald-200 transition shadow-2xs flex items-center gap-1 active:scale-95"
                      title={pkg.description}
                    >
                      <span>{pkg.name}</span>
                      <span className="font-mono bg-emerald-100 text-emerald-950 px-1 py-0.2 rounded">RM {pkg.monthlyFeeMYR}</span>
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  {formItems.map((item, idx) => (
                    <div key={item.id} className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-slate-200">
                      <div className="w-6 text-center text-slate-400 font-bold">{idx + 1}.</div>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => handleItemChange(item.id, 'title', e.target.value)}
                        placeholder="Package name e.g. Form 5 SPM Physics"
                        className="flex-1 p-1.5 border border-slate-200 rounded-lg text-slate-900 font-medium outline-none focus:border-emerald-500"
                      />
                      <div className="w-28">
                        <input
                          type="number"
                          value={item.unitPrice}
                          min={0}
                          onChange={(e) => handleItemChange(item.id, 'unitPrice', e.target.value)}
                          placeholder="Fee (MYR)"
                          className="w-full p-1.5 border border-slate-200 rounded-lg text-slate-900 text-right outline-none focus:border-emerald-500 font-mono"
                          title="Package Fee (MYR)"
                        />
                      </div>
                      <div className="w-24 text-right font-mono font-bold text-slate-900 pr-2">
                        RM {item.totalPrice.toFixed(2)}
                      </div>
                      {formItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItemRow(item.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 transition"
                          title="Delete Row"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Subtotal & Total Due (No discount) */}
                <div className="flex flex-wrap items-center justify-between border-t border-slate-200 pt-3 gap-3">
                  <div className="text-xs text-slate-500 font-medium">
                    Total Tuition Payable (学费总计):
                  </div>

                  <div className="text-right">
                    <div className="text-base font-extrabold text-slate-900">
                      Total Due: <span className="text-blue-700 font-mono">RM {formTotalDue.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Part 3: Receipt Notes */}
              <div className="bg-amber-50/40 border border-amber-200/80 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-2 pb-1.5 border-b border-amber-200/60">
                  <div className="w-5 h-5 rounded-md bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs">3</div>
                  <h4 className="text-xs font-bold text-slate-800">Receipt Notes (收据备注)</h4>
                </div>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="e.g. AUGUST TUITION FEE 2026"
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-900 text-xs focus:ring-2 focus:ring-amber-500 outline-none bg-white resize-none"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setIsCreateReceiptOpen(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl font-bold text-xs transition"
              >
                Cancel
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleConfirmGenerateReceipt(false)}
                  className="px-4 py-2 border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 rounded-xl font-bold text-xs transition shadow-2xs"
                >
                  Save Record Only
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmGenerateReceipt(true)}
                  className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-2 active:scale-95"
                >
                  <Download className="w-4 h-4" />
                  <span>Generate & Save as PDF (生成并保存PDF)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {pdfToast && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-5 py-3 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-sm animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{pdfToast}</span>
          </div>
          <button onClick={() => setPdfToast(null)} className="text-slate-400 hover:text-slate-700">
            ✕
          </button>
        </div>
      )}

      {/* Official Branded PDF / Print Receipt Modal */}
      {activeReceiptInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm p-2 sm:p-6 overflow-y-auto flex items-center justify-center">
          <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95">
            {/* Top Toolbar (On-Screen Only - Hidden during print) */}
            <div className="no-print bg-white text-slate-900 px-6 py-3.5 flex items-center justify-between border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
                  <FileText className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-900 block">
                    Official Receipt Preview
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Review receipt details and save directly to your device as a PDF file
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  id="save-receipt-pdf-btn"
                  onClick={() => handleSaveReceiptPdf(activeReceiptInvoice)}
                  disabled={isGeneratingPdf}
                  className="px-4 py-2 bg-[#0f2b5c] hover:bg-[#163b7c] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md active:scale-95 disabled:opacity-60 cursor-pointer"
                  title="Directly save official receipt as a PDF document on your device"
                >
                  <Download className={`w-3.5 h-3.5 text-amber-400 ${isGeneratingPdf ? 'animate-bounce' : ''}`} />
                  <span>{isGeneratingPdf ? 'Generating PDF...' : 'Save PDF'}</span>
                </button>
                <button
                  onClick={() => setActiveReceiptInvoice(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                  title="Close Preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Printable Document Sheet (Standard Professional Layout) */}
            <div id="receipt-printable-document" className="p-8 sm:p-10 bg-white text-slate-900 space-y-6">
              {/* Official Center Header */}
              <div className="border-b-2 border-slate-800 pb-5 flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-amber-400/80 shadow-xs bg-white flex items-center justify-center flex-shrink-0 ring-2 ring-blue-600/10">
                    <img
                      src={LOGO_BASE64}
                      alt="Dream Learning Centre Logo"
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none">
                      DREAM LEARNING CENTER
                    </h2>
                    <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">
                      17, Lorong Anggur, 1, Jln Kolombong, 1st Floor, 88450 Kota Kinabalu, Sabah<br />
                      Tel: +60 11-6861 9946
                    </p>
                  </div>
                </div>

                {/* Receipt Title & Number (No green box, No status) */}
                <div className="text-left sm:text-right">
                  <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-wider">
                    OFFICIAL RECEIPT
                  </h3>
                  <div className="text-xs font-bold text-slate-700 mt-1 font-mono">
                    Receipt No: {formatReceiptNo(activeReceiptInvoice)}
                  </div>
                </div>
              </div>

              {/* Stacked Details (No border boxes) */}
              <div className="space-y-4 pt-1">
                {/* 1. BILL Section (Clean, no border box) */}
                <div className="text-xs space-y-1">
                  <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block">
                    BILL
                  </span>
                  <div className="font-extrabold text-slate-900 text-sm">
                    {cleanText(activeReceiptInvoice.studentName)}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-x-8 text-slate-600 pt-0.5">
                    <div>
                      <strong className="font-bold text-slate-700">Parent's Name: </strong>
                      <span className="text-slate-900 font-semibold">{cleanText(activeReceiptInvoice.parentName) || 'Parent / Guardian'}</span>
                    </div>
                    <div className="text-right">
                      <strong className="font-bold text-slate-700">Parent's Contact Number: </strong>
                      <span className="text-slate-900 font-semibold">{activeReceiptInvoice.parentPhone || '+60 11-6861 9946'}</span>
                    </div>
                  </div>
                </div>

                {/* 2. PAYMENT DETAILS Section (directly below BILL, clean, no border box) */}
                <div className="text-xs space-y-1.5">
                  <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block">
                    PAYMENT DETAILS
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 gap-x-6 text-slate-600">
                    <div>
                      <strong className="font-bold text-slate-700">Reference ID: </strong>
                      <span className="font-mono text-slate-900">
                        {activeReceiptInvoice.referenceId && activeReceiptInvoice.referenceId !== 'PENDING'
                          ? activeReceiptInvoice.referenceId
                          : activeReceiptInvoice.invoiceNumber}
                      </span>
                    </div>
                    <div className="sm:text-right">
                      <strong className="font-bold text-slate-700">Payment Method: </strong>
                      <span className="text-slate-900 font-bold uppercase">
                        {activeReceiptInvoice.paymentMethod === 'CASH'
                          ? 'CASH PAYMENT'
                          : (activeReceiptInvoice.recipientBank
                            ? `FPX ONLINE BANKING (${activeReceiptInvoice.recipientBank})`
                            : 'FPX ONLINE BANKING')}
                      </span>
                    </div>
                    <div>
                      <strong className="font-bold text-slate-700">Name: </strong>
                      <span className="text-slate-900 font-bold uppercase">{cleanText(activeReceiptInvoice.payerName || activeReceiptInvoice.parentName || activeReceiptInvoice.studentName)}</span>
                    </div>
                    <div className="sm:text-right">
                      <strong className="font-bold text-slate-700">Date: </strong>
                      <span className="text-slate-900 font-semibold font-mono">{getInvoiceDateForDisplay(activeReceiptInvoice)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Itemized Table (Package, No Sessions) */}
              <div className="border border-slate-300 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                    <tr>
                      <th className="py-2.5 px-4 w-12 text-center">No.</th>
                      <th className="py-2.5 px-4 uppercase">Package</th>
                      <th className="py-2.5 px-4 text-right w-32 uppercase">Fee (MYR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-800">
                    {activeReceiptInvoice.items.map((item, idx) => (
                      <tr key={item.id} className="hover:bg-slate-50/50">
                        <td className="py-3 px-4 text-center font-medium text-slate-500">{idx + 1}</td>
                        <td className="py-3 px-4 font-bold uppercase text-slate-900">{cleanText(item.title)}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold">
                          {item.totalPrice.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Editable Tuition Fee & Package Section Under Table */}
              <div className="no-print bg-blue-50/70 border border-blue-200/90 rounded-xl p-3 text-xs space-y-2">
                <div className="flex items-center justify-between text-blue-900">
                  <span className="font-bold uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-blue-600" />
                    <span>Fee & Package Details (学费金额与项目 - 点击直接修改):</span>
                  </span>
                  <span className="text-[10px] text-blue-600 font-semibold">Immediate live update on receipt & PDF</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="sm:col-span-2">
                    <label className="text-[10px] text-slate-500 font-bold block mb-1">Package (课程项目)</label>
                    <input
                      type="text"
                      value={activeReceiptInvoice.items[0]?.title || ''}
                      onChange={(e) => {
                        const newTitle = e.target.value.toUpperCase();
                        const updatedItems = activeReceiptInvoice.items.length > 0
                          ? activeReceiptInvoice.items.map((it, idx) => (idx === 0 ? { ...it, title: newTitle } : it))
                          : [{ id: '1', title: newTitle, quantity: 1, unitPrice: activeReceiptInvoice.totalAmount, totalPrice: activeReceiptInvoice.totalAmount }];
                        const updated = { ...activeReceiptInvoice, items: updatedItems };
                        setActiveReceiptInvoice(updated);
                        onUpdateInvoice?.(updated);
                      }}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 font-bold uppercase text-xs outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1">Fee & Total Fee (学费及总额 RM)</label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={activeReceiptInvoice.totalAmount}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        const updatedItems = activeReceiptInvoice.items.length > 0
                          ? activeReceiptInvoice.items.map((it, idx) => (idx === 0 ? { ...it, unitPrice: val, totalPrice: val } : it))
                          : [{ id: '1', title: '1-TO-1 ONLINE TUITION (RM50/HOUR)', quantity: 1, unitPrice: val, totalPrice: val }];
                        const updated = {
                          ...activeReceiptInvoice,
                          items: updatedItems,
                          subtotalAmount: val,
                          totalAmount: val,
                        };
                        setActiveReceiptInvoice(updated);
                        onUpdateInvoice?.(updated);
                      }}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 font-mono font-bold text-xs outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Editable Bank Details Section Under Table (Only for non-cash payments) */}
              {activeReceiptInvoice.paymentMethod !== 'CASH' && (
                <div className="no-print bg-emerald-50/70 border border-emerald-200/90 rounded-xl p-3 text-xs space-y-2">
                  <div className="flex items-center justify-between text-emerald-800">
                    <span className="font-bold uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Bank Details (收据银行 - 点击直接修改):</span>
                    </span>
                    <span className="text-[10px] text-emerald-600 font-semibold">Immediate live update on receipt & PDF</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] text-slate-500 font-bold block mb-1">Bank Name (银行名称)</label>
                      <input
                        type="text"
                        value={activeReceiptInvoice.recipientBank || ''}
                        onChange={(e) => {
                          const updated = { ...activeReceiptInvoice, recipientBank: e.target.value.toUpperCase() };
                          setActiveReceiptInvoice(updated);
                          onUpdateInvoice?.(updated);
                        }}
                        placeholder="e.g. MAYBANK / PUBLIC BANK / CIMB"
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 font-bold uppercase text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Editable Notes Section Under Table */}
              <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-3 text-xs space-y-1">
                <div className="flex items-center justify-between text-slate-600">
                  <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                    <span>Notes (收据备注):</span>
                  </span>
                  <span className="text-[10px] text-slate-400 no-print">Click to edit notes directly on receipt</span>
                </div>
                <textarea
                  value={activeReceiptInvoice.notes || ''}
                  onChange={(e) => {
                    const newNotes = e.target.value;
                    const updated = { ...activeReceiptInvoice, notes: newNotes };
                    setActiveReceiptInvoice(updated);
                    onUpdateInvoice?.(updated);
                  }}
                  placeholder="Enter remarks or notes here (e.g. Paid via Instant Transfer / 2 months bundle / Cheque #...)..."
                  rows={2}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-emerald-500 resize-none text-xs"
                />
              </div>

              {/* Financial Summary & Amount in Words */}
              <div className="flex flex-wrap items-start justify-between gap-4 pt-1">
                <div className="text-xs text-slate-600 max-w-sm">
                  <span className="font-bold text-slate-500 uppercase text-[10px] block">Amount in Words:</span>
                  <span className="font-semibold text-slate-800 italic">
                    {formatAmountInWords(activeReceiptInvoice.totalAmount)}
                  </span>
                </div>

                <div className="w-64 space-y-1.5 text-xs text-right">
                  <div className="flex justify-between text-slate-600">
                    <span>{t.billing.subtotal}:</span>
                    <span className="font-mono">RM {activeReceiptInvoice.subtotalAmount.toFixed(2)}</span>
                  </div>
                  <div className="border-t-2 border-slate-800 pt-2 flex justify-between text-base font-black text-slate-900">
                    <span>{t.billing.total}:</span>
                    <span className="font-mono text-blue-700">
                      RM {activeReceiptInvoice.totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* Bottom Modal Actions (On-Screen Only - Hidden during PDF generation) */}
            <div className="no-print bg-slate-50 px-6 py-3.5 border-t border-slate-200 flex items-center justify-end">
              <button
                onClick={() => setActiveReceiptInvoice(null)}
                className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-semibold transition"
              >
                {t.common.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Online Tuition Payment Modal (Bank Transfer / Cash) */}
      {onlinePayModalInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto flex items-center justify-center">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 border border-slate-200">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-blue-600" />
                Online Tuition Payment
              </h3>
              <button
                onClick={() => setOnlinePayModalInvoice(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="bg-blue-50/70 p-4 rounded-xl border border-blue-100 text-xs space-y-1">
              <div className="text-slate-500">Invoice: {onlinePayModalInvoice.invoiceNumber}</div>
              <div className="text-slate-900 font-bold text-base">
                Total Due: RM {onlinePayModalInvoice.totalAmount.toFixed(2)}
              </div>
              <div className="text-slate-600">Student: {onlinePayModalInvoice.studentName}</div>
            </div>

            {/* Channels */}
            <div className="space-y-2 text-xs">
              <div className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                Select Payment Channel:
              </div>

              {/* Online Bank Transfer */}
              <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/40 text-left space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                    <Building className="w-4 h-4 text-blue-600" />
                    <span>Online Bank Transfer (线上银行转账)</span>
                  </div>
                  <span className="font-bold text-blue-700 font-mono text-xs">
                    RM {onlinePayModalInvoice.totalAmount.toFixed(2)}
                  </span>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-blue-100 text-[11px] space-y-0.5">
                  <div className="text-slate-500">
                    Bank: <strong className="text-slate-900 font-bold uppercase">{onlinePayModalInvoice.recipientBank || 'MAYBANK'}</strong>
                  </div>
                  <div className="text-slate-500">
                    Account No: <strong className="text-slate-900 font-mono font-bold">{onlinePayModalInvoice.recipientAccount || '5141 2345 6789'}</strong>
                  </div>
                  <div className="text-slate-500">
                    Account Name: <strong className="text-slate-900 font-bold uppercase">DREAM LEARNING CENTER</strong>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onMarkPaid(onlinePayModalInvoice.id);
                    setOnlinePayModalInvoice(null);
                  }}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs transition shadow-xs cursor-pointer"
                >
                  I Have Completed Online Transfer (已完成转账)
                </button>
              </div>

              {/* Cash Payment */}
              <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/40 text-left space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span>Cash Payment (现金付款)</span>
                  </div>
                  <span className="font-bold text-emerald-700 font-mono text-xs">
                    RM {onlinePayModalInvoice.totalAmount.toFixed(2)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Pay cash directly at the Dream Learning Center front desk or reception counter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onMarkPaid(onlinePayModalInvoice.id);
                    setOnlinePayModalInvoice(null);
                  }}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs transition shadow-xs cursor-pointer"
                >
                  Pay via Cash at Counter (中心现金付款)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invoices List Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        {/* Bulk Action Bar when checkboxes are selected */}
        {selectedInvoiceIds.length > 0 && (
          <div className="p-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 px-6 border-b border-slate-800 animate-in fade-in">
            <div className="flex items-center gap-3">
              <span className="font-extrabold text-xs sm:text-sm text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-emerald-800">
                {selectedInvoiceIds.length} {selectedInvoiceIds.length === 1 ? 'Invoice' : 'Invoices'} Selected
              </span>
              <span className="text-xs text-slate-300 hidden sm:inline">
                (已选 {selectedInvoiceIds.length} 项收据)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={async () => {
                  const selectedInvs = invoices.filter((inv) => selectedInvoiceIds.includes(inv.id));
                  for (let i = 0; i < selectedInvs.length; i++) {
                    const inv = selectedInvs[i];
                    handleSaveReceiptPdf(inv);
                    await new Promise((r) => setTimeout(r, 600));
                  }
                  setPdfToast(`Saved ${selectedInvs.length} receipt PDF(s) to device!`);
                  setTimeout(() => setPdfToast(null), 3500);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save PDFs (批量下载)</span>
              </button>

              <button
                onClick={() => handleBatchSetStatus('PAID')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Mark Paid (批量设为已付)</span>
              </button>

              <button
                onClick={() => handleBatchSetStatus('PENDING')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Mark Pending (批量设为待付)</span>
              </button>

              <button
                onClick={() => handleBatchSetStatus('OVERDUE')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer"
              >
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Mark Overdue (批量设为逾期)</span>
              </button>

              <button
                onClick={() => {
                  if (confirm(`Are you sure you want to delete ${selectedInvoiceIds.length} selected invoice(s)?`)) {
                    selectedInvoiceIds.forEach((id) => onDeleteInvoice?.(id));
                    setSelectedInvoiceIds([]);
                    setPdfToast('Selected invoices deleted.');
                    setTimeout(() => setPdfToast(null), 3000);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete (删除)</span>
              </button>

              <button
                onClick={() => setSelectedInvoiceIds([])}
                className="px-2.5 py-1.5 text-xs text-slate-300 hover:text-white transition cursor-pointer"
              >
                Clear (取消)
              </button>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-semibold border-b border-slate-200/60">
              <tr>
                <th className="py-3.5 px-4 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={visibleInvoices.length > 0 && selectedInvoiceIds.length === visibleInvoices.length}
                    onChange={() => {
                      if (selectedInvoiceIds.length === visibleInvoices.length) {
                        setSelectedInvoiceIds([]);
                      } else {
                        setSelectedInvoiceIds(visibleInvoices.map((inv) => inv.id));
                      }
                    }}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    title="Select All Invoices (全选/全不选)"
                  />
                </th>
                <th className="py-3.5 px-4">{t.billing.invoiceNo}</th>
                <th className="py-3.5 px-4">{t.billing.student}</th>
                <th className="py-3.5 px-4">{t.billing.amount}</th>
                <th className="py-3.5 px-4">{t.billing.dueDate}</th>
                <th className="py-3.5 px-4">{t.billing.status}</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {visibleInvoices.map((inv) => {
                const isSelected = selectedInvoiceIds.includes(inv.id);
                const isPending = inv.status === 'PENDING' || inv.status === 'ISSUED';
                const isOverdue = inv.status === 'OVERDUE';

                // Highlight pending/overdue in color; paid rows have no color (clean white)
                const rowBgClass = isSelected
                  ? 'bg-blue-50/70 hover:bg-blue-100/60'
                  : isOverdue
                    ? 'bg-rose-50/75 hover:bg-rose-100/70'
                    : isPending
                      ? 'bg-amber-50/75 hover:bg-amber-100/70'
                      : 'bg-white hover:bg-slate-50/70';

                return (
                  <tr
                    key={inv.id}
                    className={`${rowBgClass} transition`}
                  >
                    <td className="py-4 px-4 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {
                          setSelectedInvoiceIds((prev) =>
                            prev.includes(inv.id) ? prev.filter((i) => i !== inv.id) : [...prev, inv.id]
                          );
                        }}
                        className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                      />
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-slate-900">
                      <div>{inv.invoiceNumber}</div>
                      {inv.receiptNumber && inv.receiptNumber !== inv.invoiceNumber && (
                        <div className="text-[10px] text-slate-400 font-sans">{inv.receiptNumber}</div>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-bold text-slate-900">{inv.studentName}</div>
                      <div className="text-[11px] text-slate-500">{inv.parentName}</div>
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-slate-900 text-sm">
                      RM {inv.totalAmount.toFixed(2)}
                    </td>
                    <td className="py-4 px-4 text-slate-600 font-medium">{inv.dueDate}</td>
                    <td className="py-4 px-4">
                      {currentRole === 'SUPER_ADMIN' ? (
                        <div className="relative inline-block">
                          <select
                            value={inv.status === 'ISSUED' ? 'PENDING' : inv.status}
                            onChange={(e) => handleQuickStatusChange(inv, e.target.value as InvoiceStatus)}
                            className={`font-extrabold text-[11px] rounded-lg pl-2.5 pr-6 py-1.5 border appearance-none cursor-pointer outline-none transition shadow-2xs font-sans ${inv.status === 'PAID'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                                : inv.status === 'OVERDUE'
                                  ? 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
                                  : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                              }`}
                            title="Click to toggle / set status: Paid, Pending, or Overdue"
                          >
                            <option value="PENDING">PENDING (待付款)</option>
                            <option value="PAID">PAID (已付)</option>
                            <option value="OVERDUE">OVERDUE (逾期)</option>
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-1.5 text-slate-500">
                            <ChevronDown className="w-3 h-3" />
                          </div>
                        </div>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold text-[11px] ${inv.status === 'PAID'
                              ? 'bg-emerald-100 text-emerald-800'
                              : inv.status === 'OVERDUE'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                        >
                          {inv.status === 'PAID' ? (
                            <>
                              <CheckCircle className="w-3.5 h-3.5" />
                              {t.billing.paid}
                            </>
                          ) : inv.status === 'OVERDUE' ? (
                            <>
                              <AlertCircle className="w-3.5 h-3.5" />
                              {t.billing.overdue}
                            </>
                          ) : (
                            <>
                              <Clock className="w-3.5 h-3.5" />
                              PENDING
                            </>
                          )}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right space-x-1.5 whitespace-nowrap">
                      {/* Edit Button */}
                      <button
                        onClick={() => handleOpenEdit(inv)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-bold rounded-xl transition cursor-pointer border border-slate-200"
                        title="Edit Invoice, Reference ID & Details"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                        <span>Edit</span>
                      </button>

                      {/* View PDF Button (Opens receipt preview where user can inspect & click Save PDF) */}
                      <button
                        onClick={() => setActiveReceiptInvoice(inv)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80 text-xs font-bold rounded-xl transition shadow-2xs cursor-pointer"
                        title="View Official Receipt & Save as PDF"
                      >
                        <Eye className="w-3.5 h-3.5 text-blue-600" />
                        <span>View PDF</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Invoice Modal */}
      {isEditModalOpen && editingInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto flex items-center justify-center">
          <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95">
            {/* Header */}
            <div className="bg-[#0f2b5c] text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className="p-2 bg-white/10 text-blue-300 rounded-lg">
                  <Edit3 className="w-4 h-4" />
                </span>
                <h3 className="font-bold text-sm">Edit Invoice & Reference ID (编辑收据及参考编号)</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveEditInvoice} className="p-6 space-y-4 text-xs max-h-[75vh] overflow-y-auto">
              {/* Part 1: Student & Parent Info */}
              <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2 pb-2.5 border-b border-slate-200">
                  <div className="w-5 h-5 rounded-md bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">1</div>
                  <h4 className="text-xs font-bold text-slate-800">Student & Parent Info (学员与家长信息)</h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Student Full Name (学员姓名) *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingInvoice.studentName}
                      onChange={(e) => setEditingInvoice({ ...editingInvoice, studentName: e.target.value })}
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 font-semibold focus:ring-2 focus:ring-blue-500 outline-none bg-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Parent's Name (家长姓名) *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingInvoice.parentName}
                      onChange={(e) => setEditingInvoice({ ...editingInvoice, parentName: e.target.value })}
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none bg-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Parent's Contact (联系电话) *
                    </label>
                    <input
                      type="text"
                      value={editingInvoice.parentPhone}
                      onChange={(e) => setEditingInvoice({ ...editingInvoice, parentPhone: e.target.value })}
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 font-mono focus:ring-2 focus:ring-blue-500 outline-none bg-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Receipt Number (收据编号) *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingInvoice.receiptNumber || editingInvoice.invoiceNumber}
                      onChange={(e) => setEditingInvoice({ ...editingInvoice, receiptNumber: e.target.value })}
                      placeholder="DLC-2026-01"
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 font-mono text-xs focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Billing Date (账单日期) *
                    </label>
                    <input
                      type="date"
                      value={editingInvoice.issueDate || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        let newMonth = editingInvoice.billingMonth;
                        if (val) {
                          const parts = val.split('-');
                          if (parts.length === 3) {
                            const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
                            newMonth = d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
                          }
                        }
                        setEditingInvoice({
                          ...editingInvoice,
                          issueDate: val,
                          billingMonth: newMonth,
                        });
                      }}
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none bg-white cursor-pointer text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Due Date (截止日期) *
                    </label>
                    <input
                      type="date"
                      value={editingInvoice.dueDate || ''}
                      onChange={(e) => setEditingInvoice({ ...editingInvoice, dueDate: e.target.value })}
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none bg-white cursor-pointer text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Fee & Total Fee (学费及总额 RM) *
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      required
                      value={editingInvoice.totalAmount}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        const newItems = (editingInvoice.items && editingInvoice.items.length > 0)
                          ? editingInvoice.items.map((it, idx) => (idx === 0 ? { ...it, unitPrice: val, totalPrice: val } : it))
                          : [{ id: '1', title: '1-TO-1 ONLINE TUITION (RM50/HOUR)', quantity: 1, unitPrice: val, totalPrice: val }];
                        setEditingInvoice({
                          ...editingInvoice,
                          subtotalAmount: val,
                          totalAmount: val,
                          items: newItems,
                        });
                      }}
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 font-mono font-bold text-xs focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Part 2: Payment Details */}
              <div className="bg-emerald-50/50 border border-emerald-200/80 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2 pb-2.5 border-b border-emerald-200/60">
                  <div className="w-5 h-5 rounded-md bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">2</div>
                  <h4 className="text-xs font-bold text-slate-800">Payment Details (付款信息)</h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Reference ID (转账参考编号) *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingInvoice.referenceId || ''}
                      onChange={(e) => setEditingInvoice({ ...editingInvoice, referenceId: e.target.value })}
                      placeholder="e.g. REF-20260804-5854"
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 font-mono text-xs focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Payer Name (付款人姓名) *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingInvoice.payerName || editingInvoice.parentName || editingInvoice.studentName}
                      onChange={(e) => setEditingInvoice({ ...editingInvoice, payerName: e.target.value })}
                      placeholder="e.g. SURI"
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 font-semibold focus:ring-2 focus:ring-emerald-500 outline-none text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Payment Date (付款日期) *
                    </label>
                    <input
                      type="date"
                      required
                      value={(editingInvoice.paidAt || editingInvoice.issueDate || getInvoiceDateForDisplay(editingInvoice)).split(' ')[0]}
                      onChange={(e) => setEditingInvoice({ ...editingInvoice, paidAt: e.target.value })}
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 text-xs focus:ring-2 focus:ring-emerald-500 outline-none bg-white cursor-pointer font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Payment Status (付款状态)
                    </label>
                    <select
                      value={editingInvoice.status}
                      onChange={(e) => setEditingInvoice({ ...editingInvoice, status: e.target.value as any })}
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 font-semibold focus:ring-2 focus:ring-emerald-500 outline-none bg-white cursor-pointer text-xs"
                    >
                      <option value="PAID">PAID (已结清)</option>
                      <option value="ISSUED">ISSUED / PENDING (待付款)</option>
                      <option value="OVERDUE">OVERDUE (逾期)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                      Payment Method (支付方式)
                    </label>
                    <select
                      value={editingInvoice.paymentMethod === 'CASH' ? 'CASH' : 'FPX_ONLINE_BANKING'}
                      onChange={(e) => {
                        const newMethod = e.target.value as any;
                        setEditingInvoice({
                          ...editingInvoice,
                          paymentMethod: newMethod,
                          recipientBank: newMethod === 'CASH' ? '' : (editingInvoice.recipientBank || 'MAYBANK'),
                        });
                      }}
                      className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none bg-white cursor-pointer text-xs"
                    >
                      <option value="CASH">Cash Payment</option>
                      <option value="FPX_ONLINE_BANKING">FPX Online Banking</option>
                    </select>
                  </div>

                  {editingInvoice.paymentMethod !== 'CASH' && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1.5 h-4 leading-4 truncate">
                        Bank Name (银行名称)
                      </label>
                      <input
                        type="text"
                        value={editingInvoice.recipientBank || ''}
                        onChange={(e) => setEditingInvoice({ ...editingInvoice, recipientBank: e.target.value.toUpperCase() })}
                        placeholder="e.g. MAYBANK / CIMB / PUBLIC BANK"
                        className="h-10 w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 font-bold uppercase focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-xs"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Part 3: Receipt Notes */}
              <div className="bg-amber-50/40 border border-amber-200/80 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-2 pb-1.5 border-b border-amber-200/60">
                  <div className="w-5 h-5 rounded-md bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs">3</div>
                  <h4 className="text-xs font-bold text-slate-800">Receipt Notes (收据备注)</h4>
                </div>
                <textarea
                  rows={2}
                  value={editingInvoice.notes || ''}
                  onChange={(e) => setEditingInvoice({ ...editingInvoice, notes: e.target.value })}
                  placeholder="e.g. AUGUST TUITION FEE 2026"
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-900 text-xs focus:ring-2 focus:ring-amber-500 outline-none bg-white resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl transition cursor-pointer text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold rounded-xl shadow-md transition cursor-pointer text-xs"
                >
                  Save Changes (保存修改)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
