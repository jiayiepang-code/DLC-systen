export type UserRole = 'SUPER_ADMIN' | 'TUTOR' | 'STUDENT' | 'PARENT';

export type SyllabusType = 'TADIKA' | 'SJKC' | 'SK' | 'SMK' | 'IGCSE' | 'UEC';
export type EducationLevel =
  | 'TADIKA_4YO'
  | 'TADIKA_5YO'
  | 'TADIKA_6YO'
  | 'PRIMARY_1'
  | 'PRIMARY_2'
  | 'PRIMARY_3'
  | 'PRIMARY_4'
  | 'PRIMARY_5'
  | 'PRIMARY_6'
  | 'FORM_1'
  | 'FORM_2'
  | 'FORM_3'
  | 'FORM_4'
  | 'FORM_5';
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
export type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'OVERDUE' | 'CANCELLED' | 'PENDING';
export type PaymentMethod = 'FPX_ONLINE_BANKING' | 'CREDIT_CARD' | 'DUITNOW_QR' | 'BANK_TRANSFER_MANUAL' | 'CASH';
export type SubmissionStatus = 'PENDING' | 'SUBMITTED' | 'LATE' | 'GRADING_IN_PROGRESS' | 'GRADED' | 'RETURNED_FOR_REVISION';
export type MaterialType = 'SLIDES_PPT' | 'PDF_WORKSHEET' | 'VIDEO_RECORDING' | 'EXTERNAL_LINK';

export type Language = 'en' | 'zh-CN' | 'ms';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  avatarUrl?: string;
  preferredLang: Language;
}

export interface ScheduledDateSession {
  id: string;
  studentId: string;
  studentName?: string;
  packageId?: string;
  subjectId: string;
  subjectName: string;
  specificDate: string; // "YYYY-MM-DD" e.g. "2026-10-12"
  dayOfWeek: number;    // 1-7 (1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat, 7=Sun)
  dayName: string;      // "Monday"
  timeSlot: string;     // "09:00 - 11:00"
  startTime: string;    // "09:00"
  endTime: string;      // "11:00"
  classroom: string;
  tutorName: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED';
  classId?: string;
  notes?: string;
}

export interface StudentProfile {
  id: string;
  userId: string;
  user: User;
  studentCode: string;
  icOrPassport: string;
  gender: 'MALE' | 'FEMALE';
  schoolName: string;
  level: EducationLevel;
  syllabus: SyllabusType;
  parentId?: string;
  parentName?: string;
  parentPhone?: string;
  enrolledClasses: string[]; // class IDs
  packageId?: string; // e.g. 'pkg-single' | 'pkg-sk-full' | 'pkg-sjkc-full'
  enrolledSubjects?: string[]; // e.g. ['bc', 'bm', 'bi', 'math', 'sci']
  preferredTimeSlot?: string; // e.g. '09:00 - 11:00'
  startDate?: string; // e.g. '2026-10-12'
  scheduledDateSessions?: ScheduledDateSession[];
  attendanceRate: number; // e.g. 96 (%)
  monthlyFee: number;
  tuitionMode?: 'PHYSICAL' | 'ONLINE'; // Physical Tuition (实体班) vs Online Tuition (网课班)
  // SimTrain Student Record Fields
  alternateName?: string;
  dob?: string;
  race?: string;
  religion?: string;
  joinDate?: string;
  leaveDate?: string;
  studentGroup?: string;
  idCardNo?: string;
  agent?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  postcode?: string;
  country?: string;
  area?: string;
  relationship?: string;
  status?: 'Active' | 'Inactive' | 'Graduated';
  unpaidTuition?: number;
  avatarUrl?: string;
}

export interface ClassItem {
  id: string;
  code: string;
  name: string;
  subject: string;
  syllabus: SyllabusType;
  level: EducationLevel;
  tutorId: string;
  tutorName: string;
  classroom: string;
  dayOfWeek: number; // 1-7
  dayName: string;
  startTime: string; // "15:00"
  endTime: string;   // "16:30"
  maxCapacity: number;
  enrolledCount: number;
  enrolledStudentIds?: string[];
  monthlyFeeMYR: number;
  colorCode: string;
  specificDate?: string; // "YYYY-MM-DD"
  meetingUrl?: string; // e.g. "https://voovmeeting.com/p/4540994938"
  meetingId?: string; // e.g. "454-099-4938"
  meetingPassword?: string; // e.g. "816933"
  meetingPlatform?: string; // e.g. "VooV Meeting (腾讯会议)"
}

export interface AttendanceEntry {
  id: string;
  classId: string;
  studentId: string;
  studentName: string;
  studentCode: string;
  lessonDate: string; // "2026-10-08"
  status: AttendanceStatus;
  remarks?: string;
}

export interface InvoiceItem {
  id: string;
  title: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface InvoiceRecord {
  isMonthly?: boolean;
  id: string;
  invoiceNumber: string;
  studentId: string;
  studentName: string;
  parentName: string;
  parentPhone: string;
  billingMonth: string; // "October 2026"
  issueDate: string;
  dueDate: string;
  subtotalAmount: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  status: InvoiceStatus;
  paymentMethod?: PaymentMethod;
  paidAt?: string;
  receiptNumber?: string;
  referenceId?: string;
  payerName?: string;
  recipientAccount?: string;
  recipientBank?: string;
  notes?: string;
  items: InvoiceItem[];
}

export interface MaterialItem {
  id: string;
  classId: string;
  className: string;
  subject: string;
  grade?: string;
  title: string;
  chapter: string;
  weekNumber: number;
  type: MaterialType;
  fileSize: string;
  downloadUrl: string;
  fileName?: string;
  fileMimeType?: string;
  releaseDate: string;
  isLocked: boolean;
}

export interface AssignmentItem {
  id: string;
  classId: string;
  className: string;
  subject?: string;
  tutorName: string;
  title: string;
  instructions: string;
  description?: string;
  dueDate: string;
  maxScore: number;
  worksheetUrl?: string;
  submissionsCount: number;
  totalStudents: number;
}

export interface SubmissionPageFile {
  id: string;
  pageIndex: number;
  originalName: string;
  originalUrl: string;
  compressedSizeKb: number;
  originalSizeKb: number;
  annotatedUrl?: string;
  annotationData?: any; // Fabric.js JSON object
  pageScore?: number;
}

export interface HomeworkSubmissionItem {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  studentId: string;
  studentName: string;
  studentCode: string;
  submittedAt: string;
  status: SubmissionStatus;
  score?: number;
  gradedScore?: number;
  maxScore: number;
  tutorFeedback?: string;
  studentNotes?: string;
  pages: SubmissionPageFile[];
}

export interface DiscussionReply {
  id: string;
  authorName: string;
  authorRole: 'STUDENT' | 'TUTOR' | 'ADMIN';
  avatar?: string;
  content: string;
  createdAt: string;
  helpfulCount: number;
}

export interface DiscussionTopic {
  id: string;
  title: string;
  classroomName: string;
  centerName: string;
  category: string;
  authorName: string;
  unreadCount?: number;
  repliesCount: number;
  lastReplyText?: string;
  createdAt: string;
  lastReplyAt?: string;
  helpfulCount: number;
  isOpen: boolean;
  isBookmarked: boolean;
  replies: DiscussionReply[];
}

export interface ChatMessageItem {
  id: string;
  sender: 'STUDENT' | 'TEACHER';
  senderName: string;
  senderAvatar?: string;
  text: string;
  timestamp: string;
  read?: boolean;
}

export interface PrivateConversation {
  id: string;
  teacherName: string;
  teacherAvatar: string;
  teacherRole: string;
  subjectClass: string;
  centerName: string;
  topicTitle: string;
  messages: ChatMessageItem[];
}
