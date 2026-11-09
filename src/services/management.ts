import type { ClassItem, InvoiceRecord, StudentProfile } from '../types';

export function localDate(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function monthKey(value: string): string {
  const iso = value.match(/^(\d{4})-(\d{2})(?:$|-)/);
  if (iso) return `${iso[1]}-${iso[2]}`;
  const months = ['january','february','march','april','may','june','july','august','september','october','november','december'];
  const year = value.match(/\b(20\d{2})\b/);
  const index = months.findIndex(month => value.toLowerCase().includes(month));
  return year && index >= 0 ? `${year[1]}-${String(index + 1).padStart(2, '0')}` : '';
}
export function monthLabel(value: string, locale = 'en-MY'): string {
  const key = monthKey(value);
  return key ? new Date(`${key}-01T12:00:00`).toLocaleDateString(locale, {month:'long',year:'numeric'}) : value;
}
export const money = (value: number) => new Intl.NumberFormat('en-MY', {style:'currency',currency:'MYR'}).format(value);
export const studentName = (student: StudentProfile) => `${student.user.firstName} ${student.user.lastName}`.trim();
export function invoiceStatus(invoice: InvoiceRecord, today = localDate()): InvoiceRecord['status'] {
  return ['PENDING','ISSUED'].includes(invoice.status) && invoice.dueDate && invoice.dueDate < today ? 'OVERDUE' : invoice.status;
}
export function classOccursOn(item: ClassItem, date: string): boolean {
  if (item.specificDate) return item.specificDate === date;
  const weekday = new Date(`${date}T12:00:00`).getDay() || 7;
  return item.dayOfWeek === weekday;
}
export function classConflicts(a: ClassItem, b: ClassItem, students: StudentProfile[] = []): string[] {
  if (a.id === b.id) return [];
  if (a.specificDate && b.specificDate && a.specificDate !== b.specificDate) return [];
  if (a.specificDate ? !classOccursOn(b,a.specificDate) : b.specificDate ? !classOccursOn(a,b.specificDate) : a.dayOfWeek !== b.dayOfWeek) return [];
  if (!(a.startTime < b.endTime && b.startTime < a.endTime)) return [];
  const reasons: string[] = [];
  if (a.tutorId && a.tutorId === b.tutorId) reasons.push('Teacher');
  const room = (value: string) => value.trim().toLowerCase();
  if (room(a.classroom) && room(a.classroom) === room(b.classroom)) reasons.push('Room');
  const enrolled = (item: ClassItem) => new Set([...(item.enrolledStudentIds || []), ...students.filter(student => student.enrolledClasses.includes(item.id)).map(student => student.id)]);
  const first = enrolled(a), second = enrolled(b);
  if ([...first].some(id => second.has(id))) reasons.push('Student');
  return reasons;
}
export function conflictsIn(classes: ClassItem[], students: StudentProfile[] = []) {
  return classes.flatMap((a, index) => classes.slice(index + 1).flatMap(b => {
    const reasons = classConflicts(a,b,students);
    return reasons.length ? [{a,b,reasons}] : [];
  }));
}
export function enrollmentConflicts(classes: ClassItem[]) {
  return conflictsIn(classes.map(item => ({...item,enrolledStudentIds:['__enrollment_check__']})));
}
export function classStudentIds(item: ClassItem, students: StudentProfile[]) {
  return [...new Set([...(item.enrolledStudentIds || []),...students.filter(student => student.enrolledClasses.includes(item.id)).map(student => student.id)])];
}
export function validatedClass(item: ClassItem, classes: ClassItem[], students: StudentProfile[]) {
  if (!item.name.trim() || !item.tutorId || !item.subject.trim() || !item.classroom.trim()) throw new Error('Enter a class name, teacher, subject and room.');
  if (item.endTime <= item.startTime) throw new Error('End time must be after start time.');
  if (!Number.isFinite(item.monthlyFeeMYR) || item.monthlyFeeMYR < 0 || !Number.isInteger(item.maxCapacity) || item.maxCapacity < 1) throw new Error('Enter a valid fee and capacity.');
  if (classStudentIds(item,students).length > item.maxCapacity) throw new Error('Capacity cannot be lower than the enrolled student count.');
  const conflict = classes.map(other => ({other,reasons:classConflicts(item,other,students)})).find(item => item.reasons.length);
  if (conflict) throw new Error(`${conflict.reasons.join(', ')} conflict with ${conflict.other.name} (${conflict.other.startTime}–${conflict.other.endTime}).`);
}
