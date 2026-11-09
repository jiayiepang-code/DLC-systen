import { supabase, isSupabaseConfigured } from './supabaseClient';
import type {
  StudentProfile,
  ClassItem,
  InvoiceRecord,
  AttendanceEntry,
  MaterialItem,
  AssignmentItem,
  HomeworkSubmissionItem,
} from '../types';

export const dbSync = {
  async deleteRecord(table: 'students' | 'classes' | 'invoices', id: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return false;
    const { error } = await supabase.from(table).delete().eq('id', id);
    return !error;
  },
  // -------------------------------------------------------------
  // STUDENTS SYNC
  // -------------------------------------------------------------
  async fetchStudents(): Promise<StudentProfile[] | null> {
    if (!isSupabaseConfigured()) return null;
    try {
      const { data, error } = await supabase.from('students').select('*');
      if (error || !data) return null;

      return data.map((row: any) => ({
        ...row.details,
        id: row.id,
        userId: row.user_id,
        user: {
          id: row.user_id,
          email: row.email || '',
          role: 'STUDENT',
          firstName: row.first_name || '',
          lastName: row.last_name || '',
          phoneNumber: row.phone_number || '',
          preferredLang: 'zh-CN',
        },
        studentCode: row.student_code || '',
        icOrPassport: row.ic_number || '',
        gender: row.gender || 'FEMALE',
        schoolName: row.school_name || '',
        level: row.level || 'PRIMARY_6',
        syllabus: row.syllabus || 'SJKC',
        parentName: row.parent_name || '',
        parentPhone: row.parent_phone || '',
        enrolledClasses: Array.isArray(row.enrolled_classes) ? row.enrolled_classes : [],
        enrolledSubjects: Array.isArray(row.enrolled_subjects) ? row.enrolled_subjects : [],
        attendanceRate: Number(row.attendance_rate ?? 100),
        monthlyFee: Number(row.monthly_fee) || 0,
        status: row.status || 'Active',
        preferredTimeSlot: row.preferred_time_slot,
        packageId: row.package_id,
        joinDate: row.join_date,
        addressLine1: row.address_line1,
        city: row.city,
        area: row.area,
        postcode: row.postcode,
      }));
    } catch (e) {
      console.warn('Supabase fetchStudents skipped:', e);
      return null;
    }
  },

  async saveStudents(students: StudentProfile[]): Promise<boolean> {
    if (!isSupabaseConfigured() || students.length === 0) return false;
    try {
      const records = students.map((s) => ({
        details: s,
        id: s.id,
        user_id: s.userId || s.user.id,
        first_name: s.user.firstName,
        last_name: s.user.lastName,
        email: s.user.email,
        phone_number: s.user.phoneNumber,
        student_code: s.studentCode,
        ic_number: s.icOrPassport,
        gender: s.gender,
        school_name: s.schoolName,
        level: s.level,
        syllabus: s.syllabus,
        parent_name: s.parentName,
        parent_phone: s.parentPhone,
        enrolled_classes: s.enrolledClasses,
        enrolled_subjects: s.enrolledSubjects || [],
        attendance_rate: s.attendanceRate,
        monthly_fee: s.monthlyFee,
        status: s.status || 'Active',
        preferred_time_slot: s.preferredTimeSlot || null,
        package_id: s.packageId || null,
        join_date: s.joinDate || null,
        address_line1: s.addressLine1 || null,
        city: s.city || null,
        area: s.area || null,
        postcode: s.postcode || null,
        updated_at: new Date().toISOString(),
      }));

      const { error } = await supabase.from('students').upsert(records, { onConflict: 'id' });
      if (error) {
        console.warn('Supabase students upsert notice:', error.message);
        return false;
      }
      return true;
    } catch (e) {
      console.warn('Supabase saveStudents error:', e);
      return false;
    }
  },

  // -------------------------------------------------------------
  // CLASSES SYNC
  // -------------------------------------------------------------
  async fetchClasses(): Promise<ClassItem[] | null> {
    if (!isSupabaseConfigured()) return null;
    try {
      const { data, error } = await supabase.from('classes').select('*');
      if (error || !data) return null;

      return data.map((row: any) => ({
        id: row.id,
        code: row.code || `CLS-${row.id.slice(-4).toUpperCase()}`,
        name: row.name,
        subject: row.subject,
        syllabus: row.syllabus,
        level: row.level,
        tutorId: row.tutor_id || 'usr-teacher-cindy',
        tutorName: row.tutor_name || 'Teacher Cindy Wong',
        classroom: row.classroom || row.room || 'Room A-101',
        dayOfWeek: Number(row.day_of_week ?? 1),
        dayName: row.day_name || 'Monday',
        startTime: row.start_time || '15:00',
        endTime: row.end_time || '16:30',
        monthlyFeeMYR: Number(row.monthly_fee_myr ?? 160),
        maxCapacity: Number(row.max_capacity) || 30,
        enrolledCount: Number(row.enrolled_count) || 0,
        colorCode: row.color_code || '#3B82F6',
      }));
    } catch {
      return null;
    }
  },

  async saveClasses(classes: ClassItem[]): Promise<boolean> {
    if (!isSupabaseConfigured() || classes.length === 0) return false;
    try {
      const records = classes.map((c) => ({
        details: c,
        id: c.id,
        code: c.code,
        name: c.name,
        subject: c.subject,
        syllabus: c.syllabus,
        level: c.level,
        tutor_id: c.tutorId,
        tutor_name: c.tutorName,
        classroom: c.classroom,
        day_of_week: c.dayOfWeek,
        day_name: c.dayName,
        start_time: c.startTime,
        end_time: c.endTime,
        monthly_fee_myr: c.monthlyFeeMYR,
        max_capacity: c.maxCapacity,
        enrolled_count: c.enrolledCount,
        color_code: c.colorCode,
        updated_at: new Date().toISOString(),
      }));

      const { error } = await supabase.from('classes').upsert(records, { onConflict: 'id' });
      return !error;
    } catch {
      return false;
    }
  },

  // -------------------------------------------------------------
  // INVOICES SYNC
  // -------------------------------------------------------------
  async fetchInvoices(): Promise<InvoiceRecord[] | null> {
    if (!isSupabaseConfigured()) return null;
    try {
      const { data, error } = await supabase.from('invoices').select('*');
      if (error || !data) return null;

      return data.map((row: any) => ({
        id: row.id,
        invoiceNumber: row.invoice_number,
        studentId: row.student_id,
        studentName: row.student_name,
        parentName: row.parent_name || '',
        parentPhone: row.parent_phone || '',
        billingMonth: row.billing_month,
        subtotalAmount: Number(row.subtotal_amount ?? row.total_amount ?? row.total_amount_myr ?? 0),
        discountAmount: Number(row.discount_amount || 0),
        taxAmount: Number(row.tax_amount || 0),
        totalAmount: Number(row.total_amount ?? row.total_amount_myr ?? 0),
        status: row.status || 'PENDING',
        issueDate: row.issue_date || '',
        dueDate: row.due_date || '',
        isMonthly: row.is_monthly ?? row.details?.isMonthly ?? false,
        paidAt: row.paid_at,
        paymentMethod: row.payment_method,
        receiptNumber: row.receipt_number,
        items: Array.isArray(row.items) ? row.items : [],
      }));
    } catch {
      return null;
    }
  },

  async saveInvoices(invoices: InvoiceRecord[]): Promise<boolean> {
    if (!isSupabaseConfigured() || invoices.length === 0) return false;
    try {
      const records = invoices.map((inv) => ({
        details: inv,
        id: inv.id,
        invoice_number: inv.invoiceNumber,
        billing_period: /^\d{4}-\d{2}$/.test(inv.billingMonth) ? inv.billingMonth : null,
        is_monthly: inv.isMonthly || false,
        student_id: inv.studentId,
        student_name: inv.studentName,
        parent_name: inv.parentName,
        parent_phone: inv.parentPhone,
        billing_month: inv.billingMonth,
        subtotal_amount: inv.subtotalAmount,
        discount_amount: inv.discountAmount,
        tax_amount: inv.taxAmount,
        total_amount: inv.totalAmount,
        status: inv.status,
        issue_date: inv.issueDate,
        due_date: inv.dueDate,
        paid_at: inv.paidAt || null,
        payment_method: inv.paymentMethod || null,
        receipt_number: inv.receiptNumber || null,
        items: inv.items,
        updated_at: new Date().toISOString(),
      }));

      const { error } = await supabase.from('invoices').upsert(records, { onConflict: 'id' });
      return !error;
    } catch {
      return false;
    }
  },
};
