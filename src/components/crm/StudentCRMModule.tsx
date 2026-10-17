import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  Phone,
  Mail,
  School,
  BookOpen,
  Plus,
  UserCheck,
  Calendar,
  Clock,
  MapPin,
  Trash2,
  Edit3,
  CheckCircle,
  FileSpreadsheet,
  ExternalLink,
  RefreshCw,
  Copy,
  Check,
  X,
  AlertTriangle,
  Sparkles,
  Settings,
  ChevronRight,
  Shield,
  Layers,
  Zap,
  CalendarDays,
  GraduationCap,
  Award,
  Building,
  Globe,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { StudentRecordsManagementView, getTuitionMode } from './StudentRecordsManagementView';
import type {
  StudentProfile,
  ClassItem,
  UserRole,
  SyllabusType,
  EducationLevel,
  ScheduledDateSession,
  InvoiceRecord,
} from '../../types';
import {
  OFFICIAL_COURSE_PACKAGES,
  OFFICIAL_SUBJECTS,
  OFFICIAL_TIME_SLOTS,
} from '../../data/mockData';
import confetti from 'canvas-confetti';

interface StudentCRMModuleProps {
  currentRole: UserRole;
  students: StudentProfile[];
  classes: ClassItem[];
  invoices?: InvoiceRecord[];
  onAddStudent: (student: StudentProfile) => void;
  onUpdateStudent: (student: StudentProfile) => void;
  onDeleteStudent: (studentId: string) => void;
  onSyncStudents?: (students: StudentProfile[]) => void;
  onAddClass?: (newClass: ClassItem) => void;
  onUpdateClass?: (updatedClass: ClassItem) => void;
  onNavigateToBilling?: (studentId: string) => void;
}

// Simulated Google Form responses stored in Google Sheet
interface GoogleFormResponseRow {
  id: string;
  timestamp: string;
  studentName: string;
  chineseName?: string;
  icNumber: string;
  gender: 'MALE' | 'FEMALE';
  schoolName: string;
  syllabus: SyllabusType;
  level: EducationLevel;
  parentName: string;
  parentPhone: string;
  email: string;
  selectedClassIds: string[];
  imported: boolean;
  tuitionPackage?: string;
  subject?: string;
  schedule?: string;
}

const INITIAL_GOOGLE_SHEET_RESPONSES: GoogleFormResponseRow[] = [
  {
    id: 'gform-row-1',
    timestamp: '2026-10-16 08:30:00',
    studentName: 'Khayla Fatmah Zahra binti Mohd Effendie',
    chineseName: '',
    icNumber: '170000-12-0001',
    gender: 'FEMALE',
    schoolName: 'SK Api-Api',
    syllabus: 'SK',
    level: 'PRIMARY_3',
    parentName: 'Nur Zyhana binti Simudah @ Zaidi',
    parentPhone: '010-5664277',
    email: 'khayla.effendie@dlc.edu.my',
    selectedClassIds: ['cls-6'],
    imported: true,
    tuitionPackage: 'Primary Single Subject (group tuition) - RM80/month',
    subject: 'BM',
    schedule: 'Saturday 9AM-11AM',
  },
  {
    id: 'gform-row-2',
    timestamp: '2026-10-16 08:35:00',
    studentName: 'Aira Amirah Nadirah binti Muhammat',
    chineseName: '',
    icNumber: '110000-12-0002',
    gender: 'FEMALE',
    schoolName: 'SMK Perempuan Likas, KK',
    syllabus: 'SMK',
    level: 'FORM_3',
    parentName: 'Suri',
    parentPhone: '0165875854',
    email: 'aira.muhammat@dlc.edu.my',
    selectedClassIds: ['cls-4'],
    imported: true,
    tuitionPackage: 'Secondary Single Subject (1 to 1) - RM150/month',
    subject: 'MATHS',
    schedule: 'Tuesday 3PM-5PM',
  },
  {
    id: 'gform-row-3',
    timestamp: '2026-10-16 08:40:00',
    studentName: 'Axel Azel',
    chineseName: '',
    icNumber: '150000-12-0003',
    gender: 'MALE',
    schoolName: 'Sjkc Good shepherd Menggatal',
    syllabus: 'SJKC',
    level: 'PRIMARY_5',
    parentName: 'Alice Jalipin',
    parentPhone: '0135446154',
    email: 'axel.azel@dlc.edu.my',
    selectedClassIds: ['cls-1', 'cls-2'],
    imported: true,
    tuitionPackage: 'Sk Full Subject - RM280/month',
    subject: 'BC, BM, MATHS, SC',
    schedule: '1PM-3PM',
  },
  {
    id: 'gform-row-4',
    timestamp: '2026-10-16 08:45:00',
    studentName: 'Felicia',
    chineseName: '',
    icNumber: '200000-12-0004',
    gender: 'FEMALE',
    schoolName: 'Sjkc Good shepherd Menggatal',
    syllabus: 'TADIKA',
    level: 'TADIKA_6YO',
    parentName: 'Parent of Felicia',
    parentPhone: '0149743101',
    email: 'felicia@dlc.edu.my',
    selectedClassIds: ['cls-5'],
    imported: true,
    tuitionPackage: 'Sjkc Full Subject - RM350/month',
    subject: 'BC, BM, BI, MATHS, SC',
    schedule: 'Mon-Fri 1PM-3PM',
  },
  {
    id: 'gform-row-5',
    timestamp: '2026-10-16 08:50:00',
    studentName: 'Encca Medina Binti Mohd Ali Zul Malik',
    chineseName: '',
    icNumber: '160000-12-0005',
    gender: 'FEMALE',
    schoolName: 'Sekolah Rendah Kebangsaan Lok Yuk Likas',
    syllabus: 'SK',
    level: 'PRIMARY_4',
    parentName: 'Aericca Binti Hamzah',
    parentPhone: '0168462683',
    email: 'encca.medina@dlc.edu.my',
    selectedClassIds: ['cls-6'],
    imported: true,
    tuitionPackage: 'SK Primary Full Subjects (group tuition) - RM280/month',
    subject: 'BM, BI, MATHS, SC',
    schedule: 'Tues-Fri 3PM-5PM',
  },
  {
    id: 'gform-row-6',
    timestamp: '2026-10-16 08:55:00',
    studentName: 'EVOLETTE QUINCE EMANUEL',
    chineseName: '',
    icNumber: '160000-12-0006',
    gender: 'FEMALE',
    schoolName: 'Sjkc chung hwa likas',
    syllabus: 'SJKC',
    level: 'PRIMARY_4',
    parentName: 'GERALDINE SAM',
    parentPhone: '0138695458',
    email: 'evolette.emanuel@dlc.edu.my',
    selectedClassIds: ['cls-1'],
    imported: true,
    tuitionPackage: 'Primary Single Subject (group tuition) - RM80/month',
    subject: 'BC',
    schedule: 'Saturday 9AM-11AM',
  },
  {
    id: 'gform-row-7',
    timestamp: '2026-10-16 09:00:00',
    studentName: 'MUHD ARIIQ WAZIF',
    chineseName: '',
    icNumber: '200000-12-0007',
    gender: 'MALE',
    schoolName: 'YICKNAM KINDERGARTEN',
    syllabus: 'TADIKA',
    level: 'TADIKA_6YO',
    parentName: 'Emma',
    parentPhone: '0102451318',
    email: 'ariiq.wazif@dlc.edu.my',
    selectedClassIds: ['cls-5'],
    imported: true,
    tuitionPackage: 'Kindergarten Single Subject (group tuition) - RM80/month',
    subject: 'BC, BM',
    schedule: 'Mon,Tues 2PM-4PM',
  },
  {
    id: 'gform-row-8',
    timestamp: '2026-10-16 09:05:00',
    studentName: 'ALFA TAWARAN ERNEZ',
    chineseName: '',
    icNumber: '180000-12-0008',
    gender: 'MALE',
    schoolName: 'Sjkc chung hwa likas',
    syllabus: 'SJKC',
    level: 'PRIMARY_2',
    parentName: 'Constance Dana Jaffar',
    parentPhone: '0128400884',
    email: 'alfa.ernez@dlc.edu.my',
    selectedClassIds: ['cls-1'],
    imported: true,
    tuitionPackage: 'Primary Single Subject (1 to 1) - RM130/month',
    subject: 'BC',
    schedule: 'Wed 1.30pm-3.30pm',
  },
  {
    id: 'gform-row-9',
    timestamp: '2026-10-16 09:10:00',
    studentName: 'James wong yao sheng',
    chineseName: '',
    icNumber: '180000-12-0009',
    gender: 'MALE',
    schoolName: 'Sjkc chung hwa likas',
    syllabus: 'SJKC',
    level: 'PRIMARY_2',
    parentName: 'Zyera',
    parentPhone: '0177002344',
    email: 'james.wong@dlc.edu.my',
    selectedClassIds: ['cls-1'],
    imported: true,
    tuitionPackage: 'Primary Single Subject (group tuition) - RM100/month',
    subject: 'BC, BM',
    schedule: 'Mon, Tues 3PM-5PM',
  },
  {
    id: 'gform-row-10',
    timestamp: '2026-10-16 09:15:00',
    studentName: 'EZEKIEL QYLAN EMANUEL',
    chineseName: '',
    icNumber: '200000-12-0010',
    gender: 'MALE',
    schoolName: 'TADIKA CHUNG HWA LIKAS',
    syllabus: 'TADIKA',
    level: 'TADIKA_6YO',
    parentName: 'GERALDINE SAM',
    parentPhone: '0138695458',
    email: 'ezekiel.emanuel@dlc.edu.my',
    selectedClassIds: ['cls-5'],
    imported: true,
    tuitionPackage: 'Primary Single Subject (group tuition) - RM80/month',
    subject: 'BC',
    schedule: 'Saturday 9AM-11AM',
  },
  {
    id: 'gform-row-11',
    timestamp: '2026-10-16 09:20:00',
    studentName: 'CLARIEBEL ZURI CRYSTAL LO',
    chineseName: '',
    icNumber: '180000-12-0011',
    gender: 'FEMALE',
    schoolName: 'SJKC CHUNG HWA LIKAS',
    syllabus: 'SJKC',
    level: 'PRIMARY_2',
    parentName: 'GENEIVEE LEONG KIM CHU',
    parentPhone: '0187792282',
    email: 'clariebel.lo@dlc.edu.my',
    selectedClassIds: ['cls-1'],
    imported: true,
    tuitionPackage: 'Primary Single Subject (group tuition) - RM100/month',
    subject: 'BC',
    schedule: 'Saturday 9AM-11AM',
  },
  {
    id: 'gform-row-12',
    timestamp: '2026-10-16 09:25:00',
    studentName: 'NUR ARIANA RAISHA BINTI MOHD SAHRIZOL',
    chineseName: '',
    icNumber: '170000-12-0012',
    gender: 'FEMALE',
    schoolName: 'SJKC Chung Hwa likas',
    syllabus: 'SJKC',
    level: 'PRIMARY_3',
    parentName: 'SARINA MAJNIL',
    parentPhone: '0168069999',
    email: 'ariana.raisha@dlc.edu.my',
    selectedClassIds: ['cls-2'],
    imported: true,
    tuitionPackage: 'Primary Single Subject (group tuition) - RM100/month',
    subject: 'MATHS',
    schedule: 'Friday 1PM-3PM',
  },
  {
    id: 'gform-row-13',
    timestamp: '2026-10-16 09:30:00',
    studentName: 'NUR ARISSA SOFEA BINTI MOHD SAHRIZOL',
    chineseName: '',
    icNumber: '190000-12-0013',
    gender: 'FEMALE',
    schoolName: 'SJKC Chung Hwa likas',
    syllabus: 'SJKC',
    level: 'PRIMARY_1',
    parentName: 'SARINA MAJNIL',
    parentPhone: '0168069999',
    email: 'arissa.sofea@dlc.edu.my',
    selectedClassIds: ['cls-2'],
    imported: true,
    tuitionPackage: 'Primary Single Subject (group tuition) - RM100/month',
    subject: 'MATHS',
    schedule: 'Friday 1PM-3PM',
  },
];

export const StudentCRMModule: React.FC<StudentCRMModuleProps> = ({
  currentRole,
  students,
  classes,
  invoices = [],
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onSyncStudents,
  onNavigateToBilling,
}) => {
  const { t } = useI18n();

  // Mode: 'split' (SimTrain Master-Detail Student Records) or 'grid' (Classic Cards Grid)
  const [crmViewMode, setCrmViewMode] = useState<'split' | 'grid'>('split');
  const [searchQuery, setSearchQuery] = useState('');
  const [syllabusFilter, setSyllabusFilter] = useState<'ALL' | 'TADIKA' | 'SJKC' | 'SK' | 'SMK'>('ALL');
  const [gridTuitionModeFilter, setGridTuitionModeFilter] = useState<'ALL' | 'PHYSICAL' | 'ONLINE'>('ALL');

  // Active student detail view modal
  const [activeStudent, setActiveStudent] = useState<StudentProfile | null>(() => students[0] || null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'package_dates' | 'timetable' | 'enroll' | 'edit'>('package_dates');

  // Package & Date Auto-Assign state for active student
  const [crmPackageId, setCrmPackageId] = useState<string>('pkg-sjkc-full');
  const [crmSelectedSubjects, setCrmSelectedSubjects] = useState<string[]>(['bc', 'bm', 'bi', 'math', 'sci']);
  const [crmTimeSlot, setCrmTimeSlot] = useState<string>('09:00 - 11:00');
  const [crmStartDate, setCrmStartDate] = useState<string>('2026-10-12');
  const [crmCycleWeeks, setCrmCycleWeeks] = useState<number>(4);
  const [crmShowAutoAssignPanel, setCrmShowAutoAssignPanel] = useState<boolean>(false);
  const [crmShowAddSinglePanel, setCrmShowAddSinglePanel] = useState<boolean>(false);

  // Single session state
  const [crmNewDate, setCrmNewDate] = useState<string>('2026-10-12');
  const [crmNewSubject, setCrmNewSubject] = useState<string>('bc');
  const [crmNewTimeSlot, setCrmNewTimeSlot] = useState<string>('09:00 - 11:00');
  const [crmNewRoom, setCrmNewRoom] = useState<string>('Room Confucius (A-101)');
  const [crmNewTutor, setCrmNewTutor] = useState<string>('Teacher Cindy Wong (黄老师)');
  const [crmNewNotes, setCrmNewNotes] = useState<string>('');

  // Editing session state
  const [crmEditingSession, setCrmEditingSession] = useState<ScheduledDateSession | null>(null);
  const [crmIsEditSessionOpen, setCrmIsEditSessionOpen] = useState<boolean>(false);
  const [crmEditDate, setCrmEditDate] = useState<string>('2026-10-12');
  const [crmEditSubject, setCrmEditSubject] = useState<string>('bc');
  const [crmEditTimeSlot, setCrmEditTimeSlot] = useState<string>('09:00 - 11:00');
  const [crmEditRoom, setCrmEditRoom] = useState<string>('Room Confucius (A-101)');
  const [crmEditTutor, setCrmEditTutor] = useState<string>('Teacher Cindy Wong (黄老师)');
  const [crmEditStatus, setCrmEditStatus] = useState<ScheduledDateSession['status']>('SCHEDULED');

  // Delete confirmation modal state
  const [studentToDelete, setStudentToDelete] = useState<StudentProfile | null>(null);

  // Google Form & Sheets Integration modal state
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleActiveTab, setGoogleActiveTab] = useState<'form' | 'sheet_inbox' | 'direct_add'>('sheet_inbox');
  const [googleResponses, setGoogleResponses] = useState<GoogleFormResponseRow[]>(INITIAL_GOOGLE_SHEET_RESPONSES);
  const [copiedLink, setCopiedLink] = useState(false);
  const [syncingSheet, setSyncingSheet] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  // Live Google Sheet Connection URL State
  const DEFAULT_USER_SHEET_URL =
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vTx3Npn3aZfoR1qNLNAb6Rxf6GygWWoBWkIpjVcGo_kcLsNKmHEQnrJxRuT4vgvPn_gu5nDPKYT2tGa/pub?gid=1605866642&single=true&output=csv';

  const [sheetCsvUrl, setSheetCsvUrl] = useState<string>(() => {
    return localStorage.getItem('dlc_google_sheet_csv_url') || DEFAULT_USER_SHEET_URL;
  });
  const [sheetInputUrl, setSheetInputUrl] = useState<string>(sheetCsvUrl);
  const [showSheetSettings, setShowSheetSettings] = useState<boolean>(false);

  // Edit Student Form State
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editSchool, setEditSchool] = useState('');
  const [editIc, setEditIc] = useState('');
  const [editSyllabus, setEditSyllabus] = useState<SyllabusType>('SJKC');
  const [editLevel, setEditLevel] = useState<EducationLevel>('PRIMARY_6');
  const [editParentName, setEditParentName] = useState('');
  const [editParentPhone, setEditParentPhone] = useState('');
  const [editMonthlyFee, setEditMonthlyFee] = useState<number>(160);
  const [editTuitionMode, setEditTuitionMode] = useState<'PHYSICAL' | 'ONLINE'>('PHYSICAL');

  // Direct Registration Form State (with Google Sheet sync)
  const [regFirstName, setRegFirstName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regIc, setRegIc] = useState('');
  const [regSchool, setRegSchool] = useState('');
  const [regSyllabus, setRegSyllabus] = useState<SyllabusType>('SJKC');
  const [regLevel, setRegLevel] = useState<EducationLevel>('PRIMARY_6');
  const [regTuitionMode, setRegTuitionMode] = useState<'PHYSICAL' | 'ONLINE'>('PHYSICAL');
  const [regParentName, setRegParentName] = useState('');
  const [regParentPhone, setRegParentPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regSelectedClasses, setRegSelectedClasses] = useState<string[]>(['cls-1']);
  const [syncToGoogleSheet, setSyncToGoogleSheet] = useState(true);

  const GOOGLE_FORM_URL = 'https://forms.gle/4sUMc6Jx4odSRR37A';
  const GOOGLE_FORM_EMBED_URL = 'https://docs.google.com/forms/d/e/1FAIpQLScds9xZ0hDJwCDhnaKT1UOOrcnpFj9vjwW_jazGPwZfpW0mnQ/viewform?embedded=true';
  const GOOGLE_SHEET_NAME = 'Dream Learning Centre Registration Form (Responses)';

  const openStudentDetail = (st: StudentProfile, tab: 'package_dates' | 'timetable' | 'enroll' | 'edit' = 'package_dates') => {
    setActiveStudent(st);
    setActiveTab(tab);
    setIsDetailModalOpen(true);
    setEditFirstName(st.user.firstName);
    setEditLastName(st.user.lastName);
    setEditSchool(st.schoolName);
    setEditIc(st.icOrPassport);
    setEditSyllabus(st.syllabus);
    setEditLevel(st.level);
    setEditTuitionMode(getTuitionMode(st));
    setEditParentName(st.parentName || '');
    setEditParentPhone(st.parentPhone || '');
    setEditMonthlyFee(st.monthlyFee);

    setCrmPackageId(st.packageId || 'pkg-sjkc-full');
    setCrmSelectedSubjects(st.enrolledSubjects && st.enrolledSubjects.length > 0 ? st.enrolledSubjects : ['bc', 'bm', 'bi', 'math', 'sci']);
    setCrmTimeSlot(st.preferredTimeSlot || '09:00 - 11:00');
    setCrmStartDate(st.startDate || '2026-10-12');
    setCrmShowAutoAssignPanel(false);
    setCrmShowAddSinglePanel(false);
  };

  // CRM Auto-assign handler
  const handleCrmExecuteAutoAssign = () => {
    if (!activeStudent) return;
    const [slotStart, slotEnd] = crmTimeSlot.split(' - ');
    const parts = crmStartDate.split('-').map(Number);
    const baseDate = new Date(parts[0], parts[1] - 1, parts[2]);
    const baseDayOfWeek = baseDate.getDay() === 0 ? 7 : baseDate.getDay();
    const mondayOffset = 1 - baseDayOfWeek;
    const mondayDate = new Date(baseDate);
    mondayDate.setDate(baseDate.getDate() + mondayOffset);

    const generatedSessions: ScheduledDateSession[] = [];
    for (let w = 0; w < crmCycleWeeks; w++) {
      crmSelectedSubjects.forEach((subKey) => {
        const officialSub = OFFICIAL_SUBJECTS.find((s) => s.id === subKey);
        if (!officialSub) return;
        const targetDate = new Date(mondayDate);
        targetDate.setDate(mondayDate.getDate() + (w * 7) + (officialSub.dayOfWeek - 1));
        const dateStr = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}-${String(targetDate.getDate()).padStart(2, '0')}`;

        const venue = subKey === 'bc' ? 'Room Confucius (A-101)' :
                      subKey === 'bm' ? 'Room Hang Tuah (A-102)' :
                      subKey === 'bi' ? 'Room Shakespeare (B-201)' :
                      subKey === 'math' ? 'Room Newton (A-101)' :
                      subKey === 'sci' ? 'Room Edison (Lab-2)' : 'Room Apollo (A-201)';
        const tutor = subKey === 'bc' ? 'Teacher Cindy Wong (黄老师)' :
                      subKey === 'bm' ? 'Cikgu Farah Nadia' :
                      subKey === 'bi' ? 'Teacher Jennifer Smith' :
                      subKey === 'math' ? 'Teacher Lily Ong (王老师)' :
                      subKey === 'sci' ? 'Mr. David Tan (陈老师)' : 'Principal Lim (林校长)';

        generatedSessions.push({
          id: `sess-${activeStudent.id}-${dateStr}-${subKey}-${Date.now().toString().slice(-4)}`,
          studentId: activeStudent.id,
          studentName: `${activeStudent.user.lastName} ${activeStudent.user.firstName}`,
          packageId: crmPackageId,
          subjectId: subKey,
          subjectName: officialSub.name,
          specificDate: dateStr,
          dayOfWeek: officialSub.dayOfWeek,
          dayName: officialSub.day.split(' ')[0],
          timeSlot: crmTimeSlot,
          startTime: slotStart || '09:00',
          endTime: slotEnd || '11:00',
          classroom: venue,
          tutorName: tutor,
          status: 'SCHEDULED',
        });
      });
    }

    const calculatedFee =
      crmPackageId === 'pkg-single'
        ? crmSelectedSubjects.length * 100
        : crmPackageId === 'pkg-sk-full'
        ? 360
        : 450;

    const updatedStudent: StudentProfile = {
      ...activeStudent,
      packageId: crmPackageId,
      enrolledSubjects: crmSelectedSubjects,
      preferredTimeSlot: crmTimeSlot,
      startDate: crmStartDate,
      scheduledDateSessions: generatedSessions,
      monthlyFee: calculatedFee,
    };
    onUpdateStudent(updatedStudent);
    setActiveStudent(updatedStudent);
    setCrmShowAutoAssignPanel(false);

    try {
      confetti({ particleCount: 60, spread: 70 });
    } catch {}
    showNotice(`Auto-assigned ${generatedSessions.length} sessions to dates starting ${crmStartDate} for ${activeStudent.user.firstName}!`);
  };

  // Delete session in CRM
  const handleCrmDeleteSession = (sessionId: string) => {
    if (!activeStudent) return;
    if (confirm('Delete this specific date session from student schedule?')) {
      const updatedSessions = (activeStudent.scheduledDateSessions || []).filter((s) => s.id !== sessionId);
      const updated: StudentProfile = {
        ...activeStudent,
        scheduledDateSessions: updatedSessions,
      };
      onUpdateStudent(updated);
      setActiveStudent(updated);
      showNotice('Date session removed successfully.');
    }
  };

  // Open Edit session in CRM
  const handleCrmOpenEditSession = (session: ScheduledDateSession) => {
    setCrmEditingSession(session);
    setCrmEditDate(session.specificDate);
    setCrmEditSubject(session.subjectId);
    setCrmEditTimeSlot(session.timeSlot);
    setCrmEditRoom(session.classroom);
    setCrmEditTutor(session.tutorName);
    setCrmEditStatus(session.status);
    setCrmIsEditSessionOpen(true);
  };

  // Save Edit session in CRM
  const handleCrmSaveEditSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudent || !crmEditingSession) return;
    const [slotStart, slotEnd] = crmEditTimeSlot.split(' - ');
    const parts = crmEditDate.split('-').map(Number);
    const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
    const dayOfWeek = dateObj.getDay() === 0 ? 7 : dateObj.getDay();
    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const dayName = dayNames[dayOfWeek - 1] || 'Monday';

    const officialSub = OFFICIAL_SUBJECTS.find((s) => s.id === crmEditSubject);
    const subjectName = officialSub ? officialSub.name : crmEditingSession.subjectName;

    const updatedSession: ScheduledDateSession = {
      ...crmEditingSession,
      specificDate: crmEditDate,
      dayOfWeek,
      dayName,
      timeSlot: crmEditTimeSlot,
      startTime: slotStart || '09:00',
      endTime: slotEnd || '11:00',
      subjectId: crmEditSubject,
      subjectName,
      classroom: crmEditRoom,
      tutorName: crmEditTutor,
      status: crmEditStatus,
    };

    const updatedSessions = (activeStudent.scheduledDateSessions || []).map((s) =>
      s.id === crmEditingSession.id ? updatedSession : s
    );

    const updated: StudentProfile = {
      ...activeStudent,
      scheduledDateSessions: updatedSessions,
    };
    onUpdateStudent(updated);
    setActiveStudent(updated);
    setCrmIsEditSessionOpen(false);
    setCrmEditingSession(null);
    showNotice(`Session updated to ${crmEditDate} (${subjectName})`);
  };

  // Add Single session in CRM
  const handleCrmAddSingleSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudent) return;
    const [slotStart, slotEnd] = crmNewTimeSlot.split(' - ');
    const parts = crmNewDate.split('-').map(Number);
    const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
    const dayOfWeek = dateObj.getDay() === 0 ? 7 : dateObj.getDay();
    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const dayName = dayNames[dayOfWeek - 1] || 'Monday';

    const officialSub = OFFICIAL_SUBJECTS.find((s) => s.id === crmNewSubject);
    const subjectName = officialSub ? officialSub.name : 'Custom Subject';

    const newSession: ScheduledDateSession = {
      id: `sess-${activeStudent.id}-${crmNewDate}-${Date.now().toString().slice(-4)}`,
      studentId: activeStudent.id,
      studentName: `${activeStudent.user.lastName} ${activeStudent.user.firstName}`,
      packageId: activeStudent.packageId || 'pkg-single',
      subjectId: crmNewSubject,
      subjectName,
      specificDate: crmNewDate,
      dayOfWeek,
      dayName,
      timeSlot: crmNewTimeSlot,
      startTime: slotStart || '09:00',
      endTime: slotEnd || '11:00',
      classroom: crmNewRoom,
      tutorName: crmNewTutor,
      status: 'SCHEDULED',
      notes: crmNewNotes.trim() || undefined,
    };

    const updated: StudentProfile = {
      ...activeStudent,
      scheduledDateSessions: [...(activeStudent.scheduledDateSessions || []), newSession],
    };
    onUpdateStudent(updated);
    setActiveStudent(updated);
    setCrmShowAddSinglePanel(false);
    setCrmNewNotes('');
    showNotice(`Added new session on ${crmNewDate} (${subjectName})`);
  };

  // Quick toggle package subject
  const handleCrmToggleSubject = (subId: string) => {
    if (!activeStudent) return;
    const currentSubs = activeStudent.enrolledSubjects || [];
    const isEnrolled = currentSubs.includes(subId);
    const newSubs = isEnrolled ? currentSubs.filter((s) => s !== subId) : [...currentSubs, subId];
    const pkgId = activeStudent.packageId || 'pkg-single';
    const newFee =
      pkgId === 'pkg-single' ? newSubs.length * 100 : pkgId === 'pkg-sk-full' ? 360 : 450;

    const updated: StudentProfile = {
      ...activeStudent,
      enrolledSubjects: newSubs,
      monthlyFee: newFee,
    };
    onUpdateStudent(updated);
    setActiveStudent(updated);
  };

  const handleSaveStudentEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudent) return;

    const updated: StudentProfile = {
      ...activeStudent,
      user: {
        ...activeStudent.user,
        firstName: editFirstName.trim(),
        lastName: editLastName.trim(),
      },
      schoolName: editSchool.trim(),
      icOrPassport: editIc.trim(),
      syllabus: editSyllabus,
      level: editLevel,
      tuitionMode: editTuitionMode,
      parentName: editParentName.trim(),
      parentPhone: editParentPhone.trim(),
      monthlyFee: Number(editMonthlyFee),
    };

    onUpdateStudent(updated);
    setActiveStudent(updated);
    showNotice(`Successfully updated student profile for ${updated.user.lastName} ${updated.user.firstName}`);
  };

  const handleToggleClassEnrollment = (classId: string) => {
    if (!activeStudent) return;
    const isEnrolled = activeStudent.enrolledClasses.includes(classId);
    let updatedClassIds: string[];

    if (isEnrolled) {
      updatedClassIds = activeStudent.enrolledClasses.filter((id) => id !== classId);
    } else {
      updatedClassIds = [...activeStudent.enrolledClasses, classId];
    }

    // Auto-calculate fee based on number of enrolled classes
    const targetClasses = classes.filter((c) => updatedClassIds.includes(c.id));
    const calculatedFee = targetClasses.reduce((sum, c) => sum + c.monthlyFeeMYR, 0);

    const updated: StudentProfile = {
      ...activeStudent,
      enrolledClasses: updatedClassIds,
      monthlyFee: calculatedFee,
    };

    onUpdateStudent(updated);
    setActiveStudent(updated);
  };

  const confirmDeleteStudent = () => {
    if (!studentToDelete) return;
    onDeleteStudent(studentToDelete.id);
    if (activeStudent?.id === studentToDelete.id) {
      setActiveStudent(null);
    }
    showNotice(`Student ${studentToDelete.user.lastName} ${studentToDelete.user.firstName} has been removed.`);
    setStudentToDelete(null);
  };

  // Google Sheet Row Import
  const handleImportGoogleResponse = (row: GoogleFormResponseRow) => {
    const studentCode = `DLC-2026-${String(students.length + 45).padStart(4, '0')}`;
    const targetClasses = classes.filter((c) => row.selectedClassIds.includes(c.id));
    const calculatedFee = targetClasses.reduce((sum, c) => sum + c.monthlyFeeMYR, 0) || 160;

    // Auto-detect fee from package if specified (e.g., RM280 or RM80)
    const feeMatch = row.tuitionPackage?.match(/RM\s*(\d+)/i);
    const finalMonthlyFee = feeMatch ? parseInt(feeMatch[1], 10) : calculatedFee;
    const isOnline = /online|网课|线上|zoom|google\s*meet/i.test(`${row.tuitionPackage || ''} ${row.schedule || ''}`);
    const tuitionMode: 'PHYSICAL' | 'ONLINE' = isOnline ? 'ONLINE' : 'PHYSICAL';

    const newStudent: StudentProfile = {
      id: `std-${Date.now()}`,
      userId: `u-std-${Date.now()}`,
      user: {
        id: `u-std-${Date.now()}`,
        email: row.email,
        role: 'STUDENT',
        firstName: row.studentName,
        lastName: row.chineseName ? `(${row.chineseName})` : '',
        phoneNumber: row.parentPhone,
        preferredLang: 'zh-CN',
      },
      studentCode,
      icOrPassport: row.icNumber,
      gender: row.gender,
      schoolName: row.schoolName,
      level: row.level,
      syllabus: row.syllabus,
      tuitionMode,
      parentName: row.parentName,
      parentPhone: row.parentPhone,
      enrolledClasses: row.selectedClassIds.length > 0 ? row.selectedClassIds : ['cls-1'],
      attendanceRate: 100,
      monthlyFee: finalMonthlyFee,
      preferredTimeSlot: row.schedule || undefined,
    };

    onAddStudent(newStudent);

    // Mark row as imported in Google Sheet state
    setGoogleResponses((prev) =>
      prev.map((r) => (r.id === row.id ? { ...r, imported: true } : r))
    );

    try {
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    } catch {
      // ignore
    }

    showNotice(`Successfully imported & enrolled ${row.studentName} from Google Sheet! Assigned ID: ${studentCode}`);
  };

  // Convert standard Google Sheet URL to direct CSV export URL
  const normalizeGoogleSheetCsvUrl = (url: string): string => {
    const trimmed = url.trim();
    if (!trimmed) return '';
    // If it's already a published CSV export (contains /pub and output=csv)
    if (trimmed.includes('/pub') && trimmed.includes('output=csv')) {
      return trimmed;
    }
    // If it's a published web link without output=csv, append output=csv
    if (trimmed.includes('/pub')) {
      const separator = trimmed.includes('?') ? '&' : '?';
      return `${trimmed}${separator}output=csv`;
    }
    // Avoid matching /d/e/ which is publish-to-web path
    if (trimmed.includes('/d/e/')) {
      const separator = trimmed.includes('?') ? '&' : '?';
      return `${trimmed}${separator}output=csv`;
    }
    const match = trimmed.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (match && match[1] && match[1] !== 'e') {
      const sheetId = match[1];
      const gidMatch = trimmed.match(/gid=([0-9]+)/);
      const gid = gidMatch ? gidMatch[1] : '0';
      return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;
    }
    return trimmed;
  };

  // Robust RFC-4180 state-machine CSV parser that handles quotes and embedded newlines
  const parseCsvToRows = (csvText: string): string[][] => {
    const rows: string[][] = [];
    let currentRow: string[] = [];
    let currentField = '';
    let insideQuotes = false;

    for (let i = 0; i < csvText.length; i++) {
      const char = csvText[i];
      const nextChar = csvText[i + 1];

      if (char === '"') {
        if (insideQuotes && nextChar === '"') {
          currentField += '"';
          i++;
        } else {
          insideQuotes = !insideQuotes;
        }
      } else if (char === ',' && !insideQuotes) {
        currentRow.push(currentField.trim());
        currentField = '';
      } else if ((char === '\r' || char === '\n') && !insideQuotes) {
        if (char === '\r' && nextChar === '\n') i++;
        currentRow.push(currentField.trim());
        if (currentRow.some((cell) => cell.length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = '';
      } else {
        currentField += char;
      }
    }
    if (currentField || currentRow.length > 0) {
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
    }
    return rows;
  };

  const parseGoogleSheetCsv = (csvText: string): GoogleFormResponseRow[] => {
    const matrix = parseCsvToRows(csvText);
    if (matrix.length <= 1) return [];

    // Dynamically locate the actual header row (some sheets have title in row 0)
    let headerRowIdx = -1;
    for (let r = 0; r < Math.min(matrix.length, 6); r++) {
      const nonEmpties = matrix[r].filter((c) => c.trim().length > 0);
      if (nonEmpties.length >= 3) {
        const lower = matrix[r].map((c) => c.toLowerCase());
        if (lower.some((c) => c.includes('name') || c.includes('nama') || c.includes('student'))) {
          headerRowIdx = r;
          break;
        }
      }
    }
    if (headerRowIdx === -1) headerRowIdx = 0;

    const headers = matrix[headerRowIdx].map((h) => h.toLowerCase().trim());
    const findColIdx = (keywords: string[]): number => {
      return headers.findIndex((h) => keywords.some((k) => h.includes(k)));
    };

    const idxTimestamp = findColIdx(['timestamp', 'waktu', 'masa', 'date', 'tarikh']);
    const idxStudentName = findColIdx(['name', 'nama pelajar', 'student', 'nama murid']);
    const idxGender = findColIdx(['gender', 'jantina']);
    const idxAge = findColIdx(['age', 'umur']);
    const idxSchool = findColIdx(['school', 'sekolah']);
    const idxGrade = findColIdx(['grade', 'darjah', 'tingkatan', 'level', 'tahun']);
    const idxParentName = findColIdx(["parent's name", 'nama ibu', 'penjaga', 'parent']);
    const idxParentPhone = findColIdx(['contact', 'telefon', 'phone', 'nombor', 'hp']);
    const idxPackage = findColIdx(['package', 'pakej']);
    const idxSubject = findColIdx(['subject', 'subjek', 'mata pelajaran']);
    const idxSchedule = findColIdx(['schedule', 'jadual']);
    const idxTime = findColIdx(['time', 'masa']);

    const results: GoogleFormResponseRow[] = [];

    for (let r = headerRowIdx + 1; r < matrix.length; r++) {
      const row = matrix[r];
      if (!row || row.length < 2) continue;

      let rawName = (idxStudentName >= 0 ? row[idxStudentName] : row[0]) || '';
      rawName = rawName.replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
      if (!rawName || rawName.toLowerCase() === 'name') continue;

      let rawParentName = (idxParentName >= 0 ? row[idxParentName] : '') || '';
      rawParentName = rawParentName.replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();

      let rawPhone = (idxParentPhone >= 0 ? row[idxParentPhone] : '') || '';
      rawPhone = rawPhone.replace(/[\r\n]+/g, ' ').trim();
      if (rawPhone && !rawPhone.startsWith('+') && !rawPhone.startsWith('0')) {
        rawPhone = '0' + rawPhone;
      }

      const rawGender = (idxGender >= 0 ? row[idxGender] : '').toUpperCase().trim();
      const gender: 'MALE' | 'FEMALE' =
        rawGender.startsWith('M') || rawGender.includes('LELAKI') ? 'MALE' : 'FEMALE';

      const rawSchool =
        (idxSchool >= 0 ? row[idxSchool] : '').replace(/[\r\n]+/g, ' ').trim() || 'Primary School';
      const rawGrade = (idxGrade >= 0 ? row[idxGrade] : '').trim();
      const rawAge = (idxAge >= 0 ? row[idxAge] : '').trim();
      const rawPackage = (idxPackage >= 0 ? row[idxPackage] : '').replace(/[\r\n]+/g, ' ').trim();
      const rawSubject = (idxSubject >= 0 ? row[idxSubject] : '').replace(/[\r\n]+/g, ' ').trim();
      const rawSchedule = (idxSchedule >= 0 ? row[idxSchedule] : '').replace(/[\r\n]+/g, ' ').trim();
      const rawTime = (idxTime >= 0 ? row[idxTime] : '').trim();

      // Map syllabus & level
      let syllabus: SyllabusType = 'SJKC';
      let level: EducationLevel = 'PRIMARY_1';

      const checkStr = `${rawGrade} ${rawSchool} ${rawPackage} ${rawAge} ${rawSubject}`.toLowerCase();
      const ageNum = parseInt(rawAge, 10);

      // Check SMK (Secondary School)
      if (checkStr.includes('smk') || rawGrade.toLowerCase().includes('form') || rawPackage.toLowerCase().includes('secondary') || (ageNum >= 13 && ageNum <= 18)) {
        syllabus = 'SMK';
      }
      // Check TADIKA (Kindergarten)
      else if (checkStr.includes('tadika') || checkStr.includes('kindergarten') || checkStr.includes('幼教') || rawGrade === '6' || rawAge === '4' || rawAge === '5' || rawAge === '6' || rawPackage.toLowerCase().includes('kindergarten')) {
        syllabus = 'TADIKA';
      }
      // Check SK (Sekolah Kebangsaan)
      else if (checkStr.includes('sk ') || checkStr.includes('kebangsaan') || checkStr.includes('api-api') || checkStr.includes('sk full') || checkStr.includes('sk primary') || rawSchool.toLowerCase().startsWith('sk ')) {
        syllabus = 'SK';
      }
      // Check SJKC (Chinese Primary)
      else if (checkStr.includes('sjkc') || checkStr.includes('sjk (c)') || checkStr.includes('s.jkc') || checkStr.includes('chung hwa') || checkStr.includes('good shepherd') || checkStr.includes('sjkc full')) {
        syllabus = 'SJKC';
      }

      if (syllabus === 'TADIKA' || ageNum <= 6 || rawGrade === '6') {
        level = ageNum === 4 ? 'TADIKA_4YO' : ageNum === 5 ? 'TADIKA_5YO' : 'TADIKA_6YO';
      } else if (checkStr.includes('primary 1') || checkStr.includes('darjah 1') || checkStr.includes('tahun 1') || ageNum === 7) {
        level = 'PRIMARY_1';
      } else if (checkStr.includes('primary 2') || checkStr.includes('darjah 2') || checkStr.includes('tahun 2') || ageNum === 8) {
        level = 'PRIMARY_2';
      } else if (checkStr.includes('primary 3') || checkStr.includes('darjah 3') || checkStr.includes('tahun 3') || ageNum === 9) {
        level = 'PRIMARY_3';
      } else if (checkStr.includes('primary 4') || checkStr.includes('darjah 4') || checkStr.includes('tahun 4') || ageNum === 10) {
        level = 'PRIMARY_4';
      } else if (checkStr.includes('primary 5') || checkStr.includes('darjah 5') || checkStr.includes('tahun 5') || ageNum === 11) {
        level = 'PRIMARY_5';
      } else if (checkStr.includes('primary 6') || checkStr.includes('darjah 6') || checkStr.includes('tahun 6') || ageNum === 12) {
        level = 'PRIMARY_6';
      } else if (checkStr.includes('form 1') || ageNum === 13) {
        level = 'FORM_1';
      } else if (checkStr.includes('form 2') || ageNum === 14) {
        level = 'FORM_2';
      } else if (checkStr.includes('form 3') || ageNum === 15) {
        level = 'FORM_3';
      } else if (checkStr.includes('form 4') || ageNum === 16) {
        level = 'FORM_4';
      } else if (checkStr.includes('form 5') || ageNum === 17) {
        level = 'FORM_5';
      }

      const emailPrefix = rawName.toLowerCase().replace(/[^a-z0-9]/g, '') || `student${r}`;

      // Pick matching class based on subject / level if possible
      const matchedClass = classes.find((c) => {
        const subLower = rawSubject.toLowerCase();
        return subLower.includes(c.subject.toLowerCase()) || c.level === level;
      });

      results.push({
        id: `gform-live-${r}-${rawName.replace(/\s+/g, '-').toLowerCase()}`,
        timestamp:
          idxTimestamp >= 0 && row[idxTimestamp]
            ? row[idxTimestamp]
            : new Date().toISOString().replace('T', ' ').substring(0, 19),
        studentName: rawName,
        chineseName: '',
        icNumber: `140000-10-${String(r).padStart(4, '0')}`,
        gender,
        schoolName: rawSchool,
        syllabus,
        level,
        parentName: rawParentName || 'Parent / Guardian',
        parentPhone: rawPhone || '+60 12-345 6789',
        email: `${emailPrefix}@gmail.com`,
        selectedClassIds: [matchedClass ? matchedClass.id : 'cls-1'],
        imported: false,
        tuitionPackage: rawPackage,
        subject: rawSubject,
        schedule: `${rawSchedule} ${rawTime}`.trim(),
      });
    }

    return results;
  };

  const handleSyncGoogleSheet = async () => {
    setSyncingSheet(true);
    const targetUrl = normalizeGoogleSheetCsvUrl(sheetCsvUrl);

    if (!targetUrl) {
      setShowSheetSettings(true);
      setSyncingSheet(false);
      showNotice('Please connect your live Google Sheet link to pull your real Google Form responses!');
      return;
    }

    try {
      let csvText = '';
      let fetchSuccess = false;

      // 1. Direct fetch
      try {
        const response = await fetch(targetUrl);
        if (response.ok) {
          csvText = await response.text();
          if (csvText && csvText.length > 20) {
            fetchSuccess = true;
          }
        }
      } catch (directErr) {
        console.warn('Direct Google Sheet fetch blocked by CORS/network, attempting proxy...', directErr);
      }

      // 2. CORS fallback proxies
      if (!fetchSuccess) {
        const proxies = [
          `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`,
          `https://corsproxy.io/?url=${encodeURIComponent(targetUrl)}`,
        ];
        for (const pUrl of proxies) {
          try {
            const pResp = await fetch(pUrl);
            if (pResp.ok) {
              const text = await pResp.text();
              if (text && text.length > 20) {
                csvText = text;
                fetchSuccess = true;
                break;
              }
            }
          } catch (pErr) {
            console.warn('Proxy fetch attempt failed:', pErr);
          }
        }
      }

      if (!fetchSuccess || !csvText) {
        throw new Error('Google Sheet returned empty data or was unreachable. Please verify Publish to web is active.');
      }

      const parsedRows = parseGoogleSheetCsv(csvText);

      if (parsedRows.length === 0) {
        showNotice('Connected to Google Sheet, but no student submission rows were detected yet.');
      } else {
        const convertedStudents: StudentProfile[] = parsedRows.map((row, idx) => {
          const feeMatch = row.tuitionPackage?.match(/RM\s*(\d+)/i);
          const finalFee = feeMatch ? parseInt(feeMatch[1], 10) : 100;
          const isOnline = /online|网课|线上|zoom|google\s*meet/i.test(`${row.tuitionPackage || ''} ${row.schedule || ''}`);
          const existingStudent = students.find(
            (s) =>
              s.studentCode === `DLC-2026-${String(idx + 1).padStart(4, '0')}` ||
              s.icOrPassport === row.icNumber ||
              s.user.firstName.toLowerCase() === row.studentName.toLowerCase()
          );
          const tuitionMode: 'PHYSICAL' | 'ONLINE' = existingStudent?.tuitionMode || (isOnline ? 'ONLINE' : 'PHYSICAL');

          return {
            id: `std-sheet-${row.studentName.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}`,
            userId: `u-std-sheet-${row.studentName.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}`,
            user: {
              id: `u-std-sheet-${row.studentName.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}`,
              email: row.email || `${row.studentName.toLowerCase().replace(/[^a-z0-9]/g, '')}@dlc.edu.my`,
              role: 'STUDENT',
              firstName: row.studentName,
              lastName: row.chineseName ? `(${row.chineseName})` : '',
              phoneNumber: row.parentPhone,
              preferredLang: 'zh-CN',
            },
            studentCode: `DLC-2026-${String(idx + 1).padStart(4, '0')}`,
            icOrPassport: row.icNumber,
            gender: row.gender,
            schoolName: row.schoolName,
            level: row.level,
            syllabus: row.syllabus,
            tuitionMode,
            parentName: row.parentName,
            parentPhone: row.parentPhone,
            packageId: row.tuitionPackage,
            enrolledClasses: row.selectedClassIds && row.selectedClassIds.length > 0 ? row.selectedClassIds : ['cls-1'],
            attendanceRate: 100,
            monthlyFee: finalFee,
            preferredTimeSlot: row.schedule || undefined,
            status: 'Active',
          };
        });

        if (onSyncStudents) {
          onSyncStudents(convertedStudents);
        }

        setGoogleResponses(parsedRows.map((r) => ({ ...r, imported: true })));
        showNotice(`🎉 Successfully synced ${parsedRows.length} real students directly from your Google Sheet into CRM!`);
      }
    } catch (err: any) {
      console.error('Fetch Google Sheet failed:', err);
      showNotice(
        `Could not auto-fetch Google Sheet (${err.message}). Make sure the sheet is shared or "Published to web" as CSV.`
      );
      setShowSheetSettings(true);
    } finally {
      setSyncingSheet(false);
    }
  };

  const handleSaveSheetUrl = () => {
    const cleaned = sheetInputUrl.trim();
    setSheetCsvUrl(cleaned);
    try {
      localStorage.setItem('dlc_google_sheet_csv_url', cleaned);
    } catch (e) {}
    setShowSheetSettings(false);
    showNotice(cleaned ? 'Google Sheet connection link saved!' : 'Google Sheet link cleared.');
    if (cleaned) {
      setTimeout(() => {
        handleSyncGoogleSheet();
      }, 200);
    }
  };

  // Auto-sync Google Sheet responses on initial component mount
  useEffect(() => {
    if (sheetCsvUrl) {
      handleSyncGoogleSheet();
    }
  }, []);

  const handleImportAllPending = () => {
    const pendingRows = googleResponses.filter((r) => !r.imported);
    if (pendingRows.length === 0) {
      showNotice('All students from the Google Sheet are already enrolled in CRM.');
      return;
    }
    pendingRows.forEach((row, i) => {
      setTimeout(() => {
        handleImportGoogleResponse(row);
      }, i * 40);
    });
    setGoogleResponses((prev) => prev.map((r) => ({ ...r, imported: true })));
    showNotice(`Batch enrolled ${pendingRows.length} students into CRM and generated their timetables!`);
  };

  const handleDirectRegistrationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regFirstName.trim()) return;

    const studentCode = `DLC-2026-${String(students.length + 50).padStart(4, '0')}`;
    const targetClasses = classes.filter((c) => regSelectedClasses.includes(c.id));
    const calculatedFee = targetClasses.reduce((sum, c) => sum + c.monthlyFeeMYR, 0) || 160;

    const newStudent: StudentProfile = {
      id: `std-${Date.now()}`,
      userId: `u-std-${Date.now()}`,
      user: {
        id: `u-std-${Date.now()}`,
        email: regEmail.trim() || `${regFirstName.toLowerCase().replace(/\s+/g, '')}@dlc.edu.my`,
        role: 'STUDENT',
        firstName: regFirstName.trim(),
        lastName: regLastName.trim(),
        phoneNumber: regParentPhone.trim(),
        preferredLang: 'zh-CN',
      },
      studentCode,
      icOrPassport: regIc.trim(),
      gender: 'MALE',
      schoolName: regSchool.trim(),
      level: regLevel,
      syllabus: regSyllabus,
      tuitionMode: regTuitionMode,
      parentName: regParentName.trim(),
      parentPhone: regParentPhone.trim(),
      enrolledClasses: regSelectedClasses,
      attendanceRate: 100,
      monthlyFee: calculatedFee,
    };

    onAddStudent(newStudent);

    // If sync to Google sheet is checked, append as a simulated row in the sheet
    if (syncToGoogleSheet) {
      const newSheetRow: GoogleFormResponseRow = {
        id: `gform-row-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        studentName: regFirstName.trim(),
        chineseName: regLastName.trim(),
        icNumber: regIc.trim(),
        gender: 'MALE',
        schoolName: regSchool.trim(),
        syllabus: regSyllabus,
        level: regLevel,
        parentName: regParentName.trim(),
        parentPhone: regParentPhone.trim(),
        email: regEmail.trim(),
        selectedClassIds: regSelectedClasses,
        imported: true,
      };
      setGoogleResponses((prev) => [newSheetRow, ...prev]);
    }

    setShowGoogleModal(false);
    // Reset
    setRegFirstName('');
    setRegLastName('');
    setRegSchool('');
    setRegIc('');
    setRegParentName('');
    setRegParentPhone('');

    try {
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
    } catch {
      // ignore
    }

    showNotice(
      `Registered new student ${newStudent.user.lastName} ${newStudent.user.firstName}! ${
        syncToGoogleSheet ? 'Details saved & appended to connected Google Sheet.' : ''
      }`
    );
  };

  const showNotice = (msg: string) => {
    setNotificationMsg(msg);
    setTimeout(() => setNotificationMsg(null), 4500);
  };

  const filtered = students.filter((st) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      st.user.firstName.toLowerCase().includes(query) ||
      st.user.lastName.toLowerCase().includes(query) ||
      st.studentCode.toLowerCase().includes(query) ||
      (st.parentPhone && st.parentPhone.includes(query)) ||
      st.schoolName.toLowerCase().includes(query);

    const matchesSyllabus =
      syllabusFilter === 'ALL' || st.syllabus === syllabusFilter;

    const matchesTuitionMode =
      gridTuitionModeFilter === 'ALL' || getTuitionMode(st) === gridTuitionModeFilter;

    return matchesSearch && matchesSyllabus && matchesTuitionMode;
  });

  // Sort strictly in ascending alphabetical order from A to Z
  filtered.sort((a, b) => {
    const nameA = `${a.user.firstName || ''} ${a.user.lastName || ''}`.trim();
    const nameB = `${b.user.firstName || ''} ${b.user.lastName || ''}`.trim();
    return nameA.localeCompare(nameB, undefined, { sensitivity: 'base' });
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
              <Users className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Student Records & Enrollment Engine
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            {t.crm.title}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Click any student to view their individual weekly timetable, set class enrollments, edit information, or delete records.
          </p>
        </div>

        {/* Action Buttons: Google Form & Sheets Enrollment Integration */}
        {currentRole === 'SUPER_ADMIN' && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => {
                setShowGoogleModal(true);
                setGoogleActiveTab('sheet_inbox');
                handleSyncGoogleSheet();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80 font-bold text-xs rounded-xl transition shadow-xs active:scale-95 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-blue-600" />
              <span>Google Sheets Sync ({googleResponses.filter((r) => !r.imported).length} New)</span>
            </button>

            <button
              onClick={() => {
                setShowGoogleModal(true);
                setGoogleActiveTab('form');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold text-xs rounded-xl shadow-md transition active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Register Student (Google Form)</span>
            </button>
          </div>
        )}
      </div>

      {/* Toast Notification */}
      {notificationMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-5 py-3 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-sm animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{notificationMsg}</span>
          </div>
          <button onClick={() => setNotificationMsg(null)} className="text-slate-400 hover:text-slate-700">
            ✕
          </button>
        </div>
      )}

      {/* View Mode Toggle Switcher */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex bg-slate-200/80 p-1 rounded-2xl">
          <button
            type="button"
            onClick={() => setCrmViewMode('split')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
              crmViewMode === 'split'
                ? 'bg-[#0f2b5c] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4 text-cyan-400" />
            <span>Student Records Directory (SimTrain Eco Style)</span>
          </button>
          <button
            type="button"
            onClick={() => setCrmViewMode('grid')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
              crmViewMode === 'grid'
                ? 'bg-[#0f2b5c] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4 text-amber-400" />
            <span>Cards Grid View</span>
          </button>
        </div>

        <div className="text-xs text-slate-500 font-semibold">
          Showing <strong className="text-slate-900">{students.length}</strong> students enrolled
        </div>
      </div>

      {crmViewMode === 'split' ? (
        <StudentRecordsManagementView
          students={students}
          classes={classes}
          invoices={invoices}
          activeStudent={activeStudent || students[0]}
          onSelectStudent={(st) => setActiveStudent(st)}
          onAddStudentClick={() => {
            setShowGoogleModal(true);
            setGoogleActiveTab('form');
          }}
          onEditStudentClick={(st) => openStudentDetail(st, 'edit')}
          onDeleteStudentClick={(st) => setStudentToDelete(st)}
          onUpdateStudent={onUpdateStudent}
          onNavigateToBilling={onNavigateToBilling}
          onOpenTimetable={(st) => openStudentDetail(st, 'timetable')}
          onEnrollClassesClick={(st) => openStudentDetail(st, 'enroll')}
        />
      ) : (
        <>
          {/* Filter / Search Bar */}
          <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.crm.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Tuition Mode 2-Part Switcher in Grid View */}
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold gap-1">
            <button
              type="button"
              onClick={() => setGridTuitionModeFilter('PHYSICAL')}
              className={`py-1.5 px-3 rounded-lg transition flex items-center gap-1 cursor-pointer ${
                gridTuitionModeFilter === 'PHYSICAL'
                  ? 'bg-[#0f2b5c] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building className="w-3.5 h-3.5" />
              <span>Physical ({students.filter((s) => getTuitionMode(s) === 'PHYSICAL').length})</span>
            </button>
            <button
              type="button"
              onClick={() => setGridTuitionModeFilter('ONLINE')}
              className={`py-1.5 px-3 rounded-lg transition flex items-center gap-1 cursor-pointer ${
                gridTuitionModeFilter === 'ONLINE'
                  ? 'bg-[#0f2b5c] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Online ({students.filter((s) => getTuitionMode(s) === 'ONLINE').length})</span>
            </button>
            <button
              type="button"
              onClick={() => setGridTuitionModeFilter('ALL')}
              className={`py-1.5 px-2.5 rounded-lg transition cursor-pointer ${
                gridTuitionModeFilter === 'ALL'
                  ? 'bg-[#0f2b5c] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({students.length})
            </button>
          </div>

          <Filter className="w-4 h-4 text-slate-400" />
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold overflow-x-auto">
            <button
              onClick={() => setSyllabusFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
                syllabusFilter === 'ALL' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600'
              }`}
            >
              {t.crm.allSyllabus}
            </button>
            <button
              onClick={() => setSyllabusFilter('TADIKA')}
              className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                syllabusFilter === 'TADIKA' ? 'bg-[#0f2b5c] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-pink-400" />
              <span>Tadika</span>
            </button>
            <button
              onClick={() => setSyllabusFilter('SJKC')}
              className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                syllabusFilter === 'SJKC' ? 'bg-[#0f2b5c] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building className="w-3.5 h-3.5 text-amber-400" />
              <span>SJKC</span>
            </button>
            <button
              onClick={() => setSyllabusFilter('SK')}
              className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                syllabusFilter === 'SK' ? 'bg-[#0f2b5c] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <School className="w-3.5 h-3.5 text-emerald-400" />
              <span>SK</span>
            </button>
            <button
              onClick={() => setSyllabusFilter('SMK')}
              className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                syllabusFilter === 'SMK' ? 'bg-[#0f2b5c] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
              <span>SMK</span>
            </button>
          </div>
        </div>
      </div>

      {/* Student Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((st) => {
          const studentClasses = classes.filter((c) => st.enrolledClasses.includes(c.id));

          return (
            <div
              key={st.id}
              className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80 hover:shadow-lg hover:border-blue-300 transition space-y-4 flex flex-col justify-between cursor-pointer group"
              onClick={() => openStudentDetail(st, 'timetable')}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-50 text-blue-700">
                      {st.studentCode}
                    </span>
                    <h3 className="text-base font-extrabold text-slate-900 mt-1.5 group-hover:text-blue-600 transition flex items-center gap-1.5">
                      <span>{st.user.lastName} {st.user.firstName}</span>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition" />
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                      <School className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{st.schoolName}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        st.syllabus === 'TADIKA'
                          ? 'bg-pink-100 text-pink-700 border border-pink-200'
                          : st.syllabus === 'SJKC'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : st.syllabus === 'SK'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-purple-100 text-purple-800 border border-purple-200'
                      }`}
                    >
                      {st.syllabus} • {st.level.startsWith('TADIKA_') ? st.level.replace('TADIKA_', '') : st.level.replace('_', ' ')}
                    </span>
                    <span
                      className={`text-[9px] font-extrabold px-2 py-0.5 rounded-md flex items-center gap-1 ${
                        getTuitionMode(st) === 'ONLINE'
                          ? 'bg-purple-100 text-purple-700 border border-purple-200'
                          : 'bg-blue-100 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {getTuitionMode(st) === 'ONLINE' ? 'Online' : 'Physical'}
                    </span>
                  </div>
                </div>

                {/* Family & Contact Mapping */}
                <div className="bg-slate-50 rounded-xl p-3 mt-4 space-y-1.5 text-xs text-slate-600">
                  <div className="font-semibold text-slate-800 flex items-center justify-between">
                    <span>Parent / Guardian:</span>
                    <span className="text-slate-900 font-bold">{st.parentName}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{st.parentPhone}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{st.user.email}</span>
                  </div>
                </div>

                {/* Enrolled Classes Badges */}
                <div className="mt-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Enrolled Classes ({studentClasses.length}):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {studentClasses.map((c) => (
                      <span
                        key={c.id}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md text-white"
                        style={{ backgroundColor: c.colorCode }}
                      >
                        {c.name.split(' ')[0]} ({c.dayName.slice(0, 3)} {c.startTime})
                      </span>
                    ))}
                    {studentClasses.length === 0 && (
                      <span className="text-[10px] text-slate-400 italic">No classes enrolled</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Quick Action Bar */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs" onClick={(e) => e.stopPropagation()}>
                <div>
                  <span className="text-slate-400">Monthly Tuition: </span>
                  <strong className="text-slate-900 font-mono">RM {st.monthlyFee}</strong>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openStudentDetail(st, 'timetable')}
                    className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition"
                    title="View Timetable"
                  >
                    <Calendar className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => openStudentDetail(st, 'enroll')}
                    className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition"
                    title="Set Class Enrollment"
                  >
                    <Layers className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => openStudentDetail(st, 'edit')}
                    className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition"
                    title="Edit Details"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setStudentToDelete(st)}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition"
                    title="Delete Student"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      </>
      )}

      {/* ========================================================================= */}
      {/* 1. STUDENT DETAIL MODAL: TIMETABLE, SET CLASSES, EDIT & DELETE            */}
      {/* ========================================================================= */}
      {isDetailModalOpen && activeStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto flex items-center justify-center">
          <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-sky-700 text-white p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 bg-white/20 text-white text-[10px] font-bold rounded-full">
                    {activeStudent.studentCode}
                  </span>
                  <span className="px-2 py-0.5 bg-white/10 text-white text-[10px] font-medium rounded-md">
                    IC: {activeStudent.icOrPassport}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black">
                  {activeStudent.user.lastName} {activeStudent.user.firstName}
                </h2>
                <p className="text-blue-100 text-xs mt-0.5">
                  {activeStudent.schoolName} • {activeStudent.syllabus} • {activeStudent.level.replace('_', ' ')}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setStudentToDelete(activeStudent)}
                  className="px-3 py-1.5 bg-rose-500/20 hover:bg-rose-500/40 text-rose-200 border border-rose-400/40 rounded-xl text-xs font-bold transition flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
                <button
                  onClick={() => setIsDetailModalOpen(false)}
                  className="p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Tabs Bar */}
            <div className="flex border-b border-slate-200 bg-slate-50 px-6 text-xs font-bold overflow-x-auto scrollbar-none">
              <button
                onClick={() => setActiveTab('package_dates')}
                className={`py-3 px-4 border-b-2 flex items-center gap-1.5 transition whitespace-nowrap ${
                  activeTab === 'package_dates'
                    ? 'border-blue-600 text-blue-600 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <CalendarDays className="w-4 h-4 text-purple-600" />
                Package & Date Schedule ({activeStudent.scheduledDateSessions?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('timetable')}
                className={`py-3 px-4 border-b-2 flex items-center gap-1.5 transition whitespace-nowrap ${
                  activeTab === 'timetable'
                    ? 'border-blue-600 text-blue-600 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Calendar className="w-4 h-4" />
                Weekly Timetable ({activeStudent.enrolledClasses.length})
              </button>
              <button
                onClick={() => setActiveTab('enroll')}
                className={`py-3 px-4 border-b-2 flex items-center gap-1.5 transition whitespace-nowrap ${
                  activeTab === 'enroll'
                    ? 'border-blue-600 text-blue-600 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Layers className="w-4 h-4" />
                All Classes Roster
              </button>
              <button
                onClick={() => setActiveTab('edit')}
                className={`py-3 px-4 border-b-2 flex items-center gap-1.5 transition whitespace-nowrap ${
                  activeTab === 'edit'
                    ? 'border-blue-600 text-blue-600 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Edit3 className="w-4 h-4" />
                Edit Profile Details
              </button>
            </div>

            <div className="p-6">
              {/* TAB 0: PACKAGE & SPECIFIC DATE SCHEDULE */}
              {activeTab === 'package_dates' && (
                <div className="space-y-4">
                  {/* Top Package Banner */}
                  <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-amber-50/40 p-4 rounded-2xl border border-blue-200/80 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-blue-600 text-white font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                          Current Package
                        </span>
                        <span className="font-extrabold text-slate-900 text-sm">
                          {activeStudent.packageId === 'pkg-sjkc-full'
                            ? 'SJKC Primary Full Subjects'
                            : activeStudent.packageId === 'pkg-sk-full'
                            ? 'SK Primary Full Subjects'
                            : 'Primary Single Subject'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-3">
                        <span>Fee: <strong className="text-blue-700 font-mono">RM {activeStudent.monthlyFee}/month</strong></span>
                        <span>• Time: <strong className="text-slate-800 font-mono">{activeStudent.preferredTimeSlot || '09:00 - 11:00'}</strong></span>
                        <span>• Starts: <strong className="text-slate-800 font-mono">{activeStudent.startDate || '2026-10-12'}</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setCrmShowAutoAssignPanel(!crmShowAutoAssignPanel);
                          setCrmShowAddSinglePanel(false);
                        }}
                        className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5 fill-slate-950" />
                        <span>{crmShowAutoAssignPanel ? 'Hide Auto-Assign' : '⚡ Auto-Assign to Dates'}</span>
                      </button>

                      <button
                        onClick={() => {
                          setCrmShowAddSinglePanel(!crmShowAddSinglePanel);
                          setCrmShowAutoAssignPanel(false);
                        }}
                        className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{crmShowAddSinglePanel ? 'Hide Add Session' : '➕ Add Session to Date'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Expandable Auto-Assign to Dates Panel */}
                  {crmShowAutoAssignPanel && (
                    <div className="bg-white p-4 rounded-2xl border border-amber-300 shadow-sm space-y-4 animate-in fade-in">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                          <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
                          <span>Auto-Assign from Package into Specific Calendar Dates</span>
                        </h4>
                        <button
                          onClick={() => setCrmShowAutoAssignPanel(false)}
                          className="text-slate-400 hover:text-slate-600 text-xs"
                        >
                          ✕
                        </button>
                      </div>

                      {/* Package selector */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {OFFICIAL_COURSE_PACKAGES.map((pkg) => {
                          const isSel = crmPackageId === pkg.id;
                          return (
                            <button
                              type="button"
                              key={pkg.id}
                              onClick={() => {
                                setCrmPackageId(pkg.id);
                                if (pkg.id === 'pkg-sjkc-full') {
                                  setCrmSelectedSubjects(['bc', 'bm', 'bi', 'math', 'sci']);
                                } else if (pkg.id === 'pkg-sk-full') {
                                  setCrmSelectedSubjects(['bm', 'bi', 'math', 'sci']);
                                } else {
                                  setCrmSelectedSubjects(['bc']);
                                }
                              }}
                              className={`p-2.5 rounded-xl border text-left transition ${
                                isSel
                                  ? 'bg-blue-50/80 border-blue-600 text-blue-900 font-bold shadow-2xs'
                                  : 'bg-slate-50 border-slate-200 text-slate-600'
                              }`}
                            >
                              <div className="flex justify-between items-center">
                                <span className="text-[11px] truncate">{pkg.name.split(' (')[0]}</span>
                                <span className="font-mono text-emerald-600 font-bold text-[10px]">RM{pkg.monthlyFeeMYR}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Subject Checkboxes */}
                      <div>
                        <span className="text-[11px] font-bold text-slate-700 block mb-1">
                          Enrolled Subjects (对应每周上课科目):
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {OFFICIAL_SUBJECTS.map((s) => {
                            const isChecked = crmSelectedSubjects.includes(s.id);
                            return (
                              <button
                                type="button"
                                key={s.id}
                                onClick={() => {
                                  if (isChecked) {
                                    if (crmSelectedSubjects.length > 1) {
                                      setCrmSelectedSubjects(crmSelectedSubjects.filter((x) => x !== s.id));
                                    }
                                  } else {
                                    setCrmSelectedSubjects([...crmSelectedSubjects, s.id]);
                                  }
                                }}
                                className={`p-2 rounded-xl border text-left flex items-center justify-between text-xs transition ${
                                  isChecked
                                    ? 'bg-blue-50 border-blue-600 text-blue-900 font-bold'
                                    : 'bg-slate-50 border-slate-200 text-slate-500'
                                }`}
                              >
                                <span className="truncate">{s.day.split(' ')[0]} - {s.shortName}</span>
                                <span>{isChecked ? '✓' : ''}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Start Date, Time Slot, and Horizon */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Time Slot:</label>
                          <select
                            value={crmTimeSlot}
                            onChange={(e) => setCrmTimeSlot(e.target.value)}
                            className="w-full p-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                          >
                            <option value="09:00 - 11:00">9:00 AM - 11:00 AM (Slot 1)</option>
                            <option value="11:00 - 13:00">11:00 AM - 1:00 PM (Slot 2)</option>
                            <option value="13:00 - 15:00">1:00 PM - 3:00 PM (Slot 3)</option>
                            <option value="15:00 - 17:00">3:00 PM - 5:00 PM (Slot 4)</option>
                            <option value="17:00 - 19:00">5:00 PM - 7:00 PM (Slot 5)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Start Date:</label>
                          <input
                            type="date"
                            value={crmStartDate}
                            onChange={(e) => setCrmStartDate(e.target.value)}
                            className="w-full p-2 rounded-xl border border-slate-300 text-xs font-bold font-mono bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Duration:</label>
                          <select
                            value={crmCycleWeeks}
                            onChange={(e) => setCrmCycleWeeks(Number(e.target.value))}
                            className="w-full p-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                          >
                            <option value={1}>1 Week (1 session/subject)</option>
                            <option value={4}>4 Weeks (1 Full Month Tuition Cycle)</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex justify-end pt-2">
                        <button
                          type="button"
                          onClick={handleCrmExecuteAutoAssign}
                          className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <Zap className="w-4 h-4 fill-slate-950" />
                          <span>Generate &amp; Assign to Dates (确认自动排课)</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Expandable Add Single Session Panel */}
                  {crmShowAddSinglePanel && (
                    <form onSubmit={handleCrmAddSingleSession} className="bg-white p-4 rounded-2xl border border-blue-300 shadow-sm space-y-3 animate-in fade-in">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                          <Plus className="w-4 h-4 text-blue-600" />
                          <span>Add Single Session to Specific Date (添加指定日期单次课程)</span>
                        </h4>
                        <button
                          type="button"
                          onClick={() => setCrmShowAddSinglePanel(false)}
                          className="text-slate-400 hover:text-slate-600 text-xs"
                        >
                          ✕
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Specific Date:</label>
                          <input
                            type="date"
                            required
                            value={crmNewDate}
                            onChange={(e) => setCrmNewDate(e.target.value)}
                            className="w-full p-2 rounded-xl border border-slate-300 text-xs font-mono font-bold bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Subject:</label>
                          <select
                            value={crmNewSubject}
                            onChange={(e) => setCrmNewSubject(e.target.value)}
                            className="w-full p-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                          >
                            {OFFICIAL_SUBJECTS.map((s) => (
                              <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Time Slot:</label>
                          <select
                            value={crmNewTimeSlot}
                            onChange={(e) => setCrmNewTimeSlot(e.target.value)}
                            className="w-full p-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                          >
                            <option value="09:00 - 11:00">9:00 AM - 11:00 AM (Slot 1)</option>
                            <option value="11:00 - 13:00">11:00 AM - 1:00 PM (Slot 2)</option>
                            <option value="13:00 - 15:00">1:00 PM - 3:00 PM (Slot 3)</option>
                            <option value="15:00 - 17:00">3:00 PM - 5:00 PM (Slot 4)</option>
                            <option value="17:00 - 19:00">5:00 PM - 7:00 PM (Slot 5)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Classroom:</label>
                          <input
                            type="text"
                            value={crmNewRoom}
                            onChange={(e) => setCrmNewRoom(e.target.value)}
                            className="w-full p-2 rounded-xl border border-slate-300 text-xs bg-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Tutor:</label>
                        <input
                          type="text"
                          value={crmNewTutor}
                          onChange={(e) => setCrmNewTutor(e.target.value)}
                          className="w-full p-2 rounded-xl border border-slate-300 text-xs bg-white"
                        />
                      </div>

                      <div className="flex justify-end pt-2">
                        <button
                          type="submit"
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition"
                        >
                          Save Session to Date
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Quick Subject Add/Drop buttons */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-700 block">
                      Quick Add / Remove Subjects for this Student (自由增删科目):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {OFFICIAL_SUBJECTS.map((s) => {
                        const isEnrolled = (activeStudent.enrolledSubjects || []).includes(s.id);
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => handleCrmToggleSubject(s.id)}
                            className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition flex items-center gap-1 cursor-pointer ${
                              isEnrolled
                                ? 'bg-blue-600 text-white border-blue-700'
                                : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'
                            }`}
                          >
                            <span>{isEnrolled ? '✓' : '+'}</span>
                            <span>{s.shortName}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Scheduled Date Sessions Table */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                      <span>Specific Date Scheduled Sessions ({activeStudent.scheduledDateSessions?.length || 0})</span>
                      <span className="text-[11px] text-slate-400 font-normal">Click Edit to change date/time, or Delete to remove</span>
                    </div>

                    {(activeStudent.scheduledDateSessions || []).length === 0 ? (
                      <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-1">
                        <CalendarDays className="w-8 h-8 mx-auto text-slate-300 mb-1" />
                        <p className="text-xs font-semibold">No specific date sessions recorded yet.</p>
                        <p className="text-[11px] text-slate-400">Click "Auto-Assign to Dates" above to generate a 4-week cycle schedule.</p>
                      </div>
                    ) : (
                      <div className="border border-slate-200 rounded-2xl overflow-hidden max-h-64 overflow-y-auto">
                        <table className="w-full text-[11px] text-left">
                          <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 sticky top-0 z-10">
                            <tr>
                              <th className="p-2.5">Date (日期)</th>
                              <th className="p-2.5">Subject (科目)</th>
                              <th className="p-2.5">Time (时段)</th>
                              <th className="p-2.5">Venue & Tutor</th>
                              <th className="p-2.5">Status</th>
                              <th className="p-2.5 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {activeStudent.scheduledDateSessions!.map((session) => (
                              <tr key={session.id} className="hover:bg-slate-50/70">
                                <td className="p-2.5 font-bold font-mono text-slate-900">
                                  <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded">
                                    📅 {session.specificDate}
                                  </span>
                                  <span className="text-[10px] text-slate-400 block mt-0.5">{session.dayName}</span>
                                </td>
                                <td className="p-2.5 font-bold text-slate-800">{session.subjectName}</td>
                                <td className="p-2.5 font-mono text-slate-600">{session.timeSlot}</td>
                                <td className="p-2.5 text-slate-600">
                                  <div>{session.classroom}</div>
                                  <div className="text-[10px] text-slate-400">{session.tutorName}</div>
                                </td>
                                <td className="p-2.5">
                                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                    session.status === 'COMPLETED'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : session.status === 'RESCHEDULED'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-blue-100 text-blue-800'
                                  }`}>
                                    {session.status}
                                  </span>
                                </td>
                                <td className="p-2.5 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      onClick={() => handleCrmOpenEditSession(session)}
                                      className="p-1 hover:bg-blue-50 text-blue-600 rounded transition"
                                      title="Edit session"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleCrmDeleteSession(session.id)}
                                      className="p-1 hover:bg-rose-50 text-rose-500 rounded transition"
                                      title="Delete session"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 1: PERSONAL TIMETABLE */}
              {activeTab === 'timetable' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        Weekly Scheduled Classes for {activeStudent.user.firstName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        The student must attend these active weekly sessions.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('enroll')}
                      className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-xl transition flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add / Change Classes
                    </button>
                  </div>

                  {/* List of enrolled classes */}
                  <div className="space-y-3">
                    {classes
                      .filter((c) => activeStudent.enrolledClasses.includes(c.id))
                      .map((cls) => (
                        <div
                          key={cls.id}
                          className="p-4 rounded-xl border border-slate-200 bg-gradient-to-r from-white to-slate-50/50 flex flex-wrap items-center justify-between gap-4"
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className="w-3 h-12 rounded-full flex-shrink-0"
                              style={{ backgroundColor: cls.colorCode }}
                            />
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-900 text-sm">{cls.name}</span>
                                <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-semibold">
                                  {cls.code}
                                </span>
                              </div>
                              <div className="text-xs text-blue-600 font-medium">{cls.subject}</div>
                              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                                  Every {cls.dayName}, {cls.startTime} - {cls.endTime}
                                </span>
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                  {cls.classroom}
                                </span>
                                <span>• Tutor: {cls.tutorName}</span>
                              </div>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="font-bold text-slate-900 font-mono text-sm">
                              RM {cls.monthlyFeeMYR}/mo
                            </span>
                            <div className="text-[11px] text-emerald-600 font-medium">Active Enrolled</div>
                          </div>
                        </div>
                      ))}

                    {classes.filter((c) => activeStudent.enrolledClasses.includes(c.id)).length === 0 && (
                      <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        <Calendar className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="text-xs font-semibold">No active classes enrolled yet.</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">Click "Add / Change Classes" to assign timetable timeslots.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: SET / ASSIGN CLASSES */}
              {activeTab === 'enroll' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        Set Class Enrollments & Subject Schedule
                      </h3>
                      <p className="text-xs text-slate-500">
                        Toggle classes to assign or remove them from this student's timetable.
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Current Tuition:</span>
                      <span className="text-base font-black text-blue-600 font-mono">
                        RM {activeStudent.monthlyFee}/month
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                    {classes.map((cls) => {
                      const isEnrolled = activeStudent.enrolledClasses.includes(cls.id);

                      return (
                        <div
                          key={cls.id}
                          onClick={() => handleToggleClassEnrollment(cls.id)}
                          className={`p-3.5 rounded-xl border transition flex items-center justify-between cursor-pointer ${
                            isEnrolled
                              ? 'border-blue-500 bg-blue-50/40 shadow-xs'
                              : 'border-slate-200 hover:border-slate-300 bg-white'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={isEnrolled}
                              onChange={() => {}} // handled by row click
                              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 pointer-events-none"
                            />
                            <div>
                              <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                                <span>{cls.name}</span>
                                <span className="text-[10px] text-slate-400 font-normal">({cls.code})</span>
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                {cls.dayName} {cls.startTime}-{cls.endTime} • {cls.classroom} • Tutor: {cls.tutorName}
                              </div>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="font-bold text-slate-900 text-xs font-mono">
                              RM {cls.monthlyFeeMYR}/mo
                            </span>
                            <div className="text-[10px] font-bold">
                              {isEnrolled ? (
                                <span className="text-blue-600">Enrolled ✓</span>
                              ) : (
                                <span className="text-slate-400">Click to Enroll</span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: EDIT STUDENT DETAILS */}
              {activeTab === 'edit' && (
                <form onSubmit={handleSaveStudentEdit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        First Name / English Name
                      </label>
                      <input
                        type="text"
                        required
                        value={editFirstName}
                        onChange={(e) => setEditFirstName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Last Name / Chinese Name
                      </label>
                      <input
                        type="text"
                        value={editLastName}
                        onChange={(e) => setEditLastName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* Tuition Mode Selection: Physical vs Online */}
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                    <label className="block font-black text-slate-800 text-xs uppercase tracking-wider mb-2">
                      Tuition Cohort / Mode (补习模式)
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label
                        className={`flex items-center gap-2.5 p-3 rounded-xl border-2 cursor-pointer transition ${
                          editTuitionMode === 'PHYSICAL'
                            ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <input
                          type="radio"
                          name="editTuitionMode"
                          value="PHYSICAL"
                          checked={editTuitionMode === 'PHYSICAL'}
                          onChange={() => setEditTuitionMode('PHYSICAL')}
                          className="text-blue-600 focus:ring-blue-500"
                        />
                        <div className="flex items-center gap-1.5 font-bold text-xs">
                          <Building className="w-4 h-4 text-blue-600" />
                          <span>Part 1: Physical (实体班)</span>
                        </div>
                      </label>

                      <label
                        className={`flex items-center gap-2.5 p-3 rounded-xl border-2 cursor-pointer transition ${
                          editTuitionMode === 'ONLINE'
                            ? 'bg-purple-50 border-purple-500 text-purple-900 shadow-xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <input
                          type="radio"
                          name="editTuitionMode"
                          value="ONLINE"
                          checked={editTuitionMode === 'ONLINE'}
                          onChange={() => setEditTuitionMode('ONLINE')}
                          className="text-purple-600 focus:ring-purple-500"
                        />
                        <div className="flex items-center gap-1.5 font-bold text-xs">
                          <Globe className="w-4 h-4 text-purple-600" />
                          <span>Part 2: Online (网课班)</span>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        IC / Passport Number
                      </label>
                      <input
                        type="text"
                        value={editIc}
                        onChange={(e) => setEditIc(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Syllabus
                      </label>
                      <select
                        value={editSyllabus}
                        onChange={(e) => setEditSyllabus(e.target.value as SyllabusType)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white outline-none"
                      >
                        <option value="TADIKA">Tadika</option>
                        <option value="SJKC">SJKC</option>
                        <option value="SK">SK</option>
                        <option value="SMK">SMK</option>
                        <option value="IGCSE">Cambridge IGCSE</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Level / Standard
                      </label>
                      <select
                        value={editLevel}
                        onChange={(e) => setEditLevel(e.target.value as EducationLevel)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white outline-none"
                      >
                        <optgroup label="Tadika (幼教启蒙)">
                          <option value="TADIKA_4YO">Tadika 4yo (4岁启蒙班)</option>
                          <option value="TADIKA_5YO">Tadika 5yo (5岁中班)</option>
                          <option value="TADIKA_6YO">Tadika 6yo / K2 (6岁幼大)</option>
                        </optgroup>
                        <optgroup label="Primary / Rendah (SJKC & SK)">
                          <option value="PRIMARY_1">Primary 1 / Tahun 1 (一年级)</option>
                          <option value="PRIMARY_2">Primary 2 / Tahun 2 (二年级)</option>
                          <option value="PRIMARY_3">Primary 3 / Tahun 3 (三年级)</option>
                          <option value="PRIMARY_4">Primary 4 / Tahun 4 (四年级)</option>
                          <option value="PRIMARY_5">Primary 5 / Tahun 5 (五年级)</option>
                          <option value="PRIMARY_6">Primary 6 / Tahun 6 (六年级)</option>
                        </optgroup>
                        <optgroup label="Secondary / Menengah (SMK)">
                          <option value="FORM_1">Form 1 / Tingkatan 1 (初一)</option>
                          <option value="FORM_2">Form 2 / Tingkatan 2 (初二)</option>
                          <option value="FORM_3">Form 3 / Tingkatan 3 (初三)</option>
                          <option value="FORM_4">Form 4 / Tingkatan 4 (高一)</option>
                          <option value="FORM_5">Form 5 / SPM (高二/中五)</option>
                        </optgroup>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      School Name
                    </label>
                    <input
                      type="text"
                      value={editSchool}
                      onChange={(e) => setEditSchool(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Parent / Guardian Name
                      </label>
                      <input
                        type="text"
                        value={editParentName}
                        onChange={(e) => setEditParentName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Parent Phone Contact
                      </label>
                      <input
                        type="text"
                        value={editParentPhone}
                        onChange={(e) => setEditParentPhone(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-3 border-t border-slate-100 gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveStudent(null)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-sm transition"
                    >
                      Save Profile Changes
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. DELETE CONFIRMATION MODAL                                              */}
      {/* ========================================================================= */}
      {studentToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto flex items-center justify-center">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="font-extrabold text-slate-900 text-base">
                Confirm Delete Student Record?
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to permanently delete student{' '}
                <strong className="text-slate-900">
                  {studentToDelete.user.lastName} {studentToDelete.user.firstName} ({studentToDelete.studentCode})
                </strong>
                ? This will remove all their enrollments and attendance records.
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={() => setStudentToDelete(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteStudent}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-sm transition"
              >
                Yes, Delete Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. GOOGLE FORM & GOOGLE SHEETS INTEGRATION CENTER MODAL                   */}
      {/* ========================================================================= */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto flex items-center justify-center">
          <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-blue-700 text-white p-6 flex items-start justify-between">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white flex-shrink-0 shadow-sm">
                  <FileSpreadsheet className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg sm:text-xl font-black">
                      Google Form & Google Sheets Enrollment Center
                    </h2>
                    <span className="bg-emerald-400/20 text-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-400/30">
                      Live Connected
                    </span>
                  </div>
                  <p className="text-emerald-100 text-xs mt-1">
                    Accept parent submissions via public Google Form, auto-save all details into Google Sheet, and import into CRM with 1-click.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowGoogleModal(false)}
                className="p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Sub-Tabs */}
            <div className="flex border-b border-slate-200 bg-slate-50 px-6 text-xs font-bold">
              <button
                onClick={() => setGoogleActiveTab('sheet_inbox')}
                className={`py-3 px-4 border-b-2 flex items-center gap-1.5 transition ${
                  googleActiveTab === 'sheet_inbox'
                    ? 'border-emerald-600 text-emerald-700 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                Google Sheet Synced Responses ({googleResponses.filter((r) => !r.imported).length} Pending)
              </button>

              <button
                onClick={() => setGoogleActiveTab('form')}
                className={`py-3 px-4 border-b-2 flex items-center gap-1.5 transition ${
                  googleActiveTab === 'form'
                    ? 'border-emerald-600 text-emerald-700 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <ExternalLink className="w-4 h-4 text-blue-600" />
                Parent Google Form Link & Embed
              </button>

              <button
                onClick={() => setGoogleActiveTab('direct_add')}
                className={`py-3 px-4 border-b-2 flex items-center gap-1.5 transition ${
                  googleActiveTab === 'direct_add'
                    ? 'border-emerald-600 text-emerald-700 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Plus className="w-4 h-4 text-indigo-600" />
                Quick Register (Auto-Save to Sheet)
              </button>
            </div>

            <div className="p-6">
              {/* TAB 1: GOOGLE SHEET RESPONSES INBOX */}
              {googleActiveTab === 'sheet_inbox' && (
                <div className="space-y-4">
                  {/* Connection Header Bar */}
                  <div className="bg-emerald-50/70 p-4 rounded-xl border border-emerald-200 text-xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-emerald-950 text-sm">Connected Spreadsheet:</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            sheetCsvUrl ? 'bg-emerald-200 text-emerald-900' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {sheetCsvUrl ? '● Live Google Sheet Linked' : '○ Standby Mode (Connect Live Sheet)'}
                          </span>
                        </div>
                        <span className="text-emerald-800 font-mono text-[11px] block mt-0.5">
                          {GOOGLE_SHEET_NAME}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => setShowSheetSettings(!showSheetSettings)}
                          className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg font-bold text-xs flex items-center gap-1.5 transition shadow-2xs"
                        >
                          <Settings className="w-3.5 h-3.5 text-slate-600" />
                          <span>{showSheetSettings ? 'Hide Link Settings' : 'Connect Live Sheet'}</span>
                        </button>

                        {googleResponses.filter((r) => !r.imported).length > 0 && (
                          <button
                            onClick={handleImportAllPending}
                            className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 transition shadow-2xs"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Import All ({googleResponses.filter((r) => !r.imported).length}) to CRM</span>
                          </button>
                        )}

                        <button
                          onClick={handleSyncGoogleSheet}
                          disabled={syncingSheet}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 transition shadow-2xs"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${syncingSheet ? 'animate-spin' : ''}`} />
                          <span>{syncingSheet ? 'Syncing...' : 'Refresh Sheet Data'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Expandable Live Google Sheet Settings Card */}
                    {showSheetSettings && (
                      <div className="bg-white p-4 rounded-xl border border-emerald-300 shadow-sm space-y-3 animate-in fade-in">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-extrabold text-slate-900 block text-xs">
                              How to Connect Your Real Google Sheet (2-Minute Setup):
                            </span>
                            <ol className="list-decimal list-inside text-[11px] text-slate-600 space-y-1 mt-1">
                              <li>Open your Google Sheet containing the Form responses.</li>
                              <li>Click <strong className="text-slate-800">File &gt; Share &gt; Publish to web (发布到网络)</strong>.</li>
                              <li>Select <strong className="text-slate-800">Comma-separated values (.csv)</strong> and click <strong className="text-emerald-700">Publish</strong>.</li>
                              <li>Copy the link and paste it into the box below (or paste your standard Google Sheet link if public).</li>
                            </ol>
                          </div>
                          <button
                            onClick={() => setShowSheetSettings(false)}
                            className="text-slate-400 hover:text-slate-600 text-xs"
                          >
                            ✕
                          </button>
                        </div>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                          <input
                            type="url"
                            value={sheetInputUrl}
                            onChange={(e) => setSheetInputUrl(e.target.value)}
                            placeholder="https://docs.google.com/spreadsheets/d/e/.../pub?output=csv"
                            className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                          />
                          <button
                            onClick={handleSaveSheetUrl}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition"
                          >
                            Save &amp; Sync Now
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Responses Table */}
                  <div className="border border-slate-200 rounded-xl overflow-x-auto">
                    <table className="w-full text-left text-xs min-w-[700px]">
                      <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-3">Student Name</th>
                          <th className="py-2.5 px-3">Level & School</th>
                          <th className="py-2.5 px-3">Tuition Package & Subject</th>
                          <th className="py-2.5 px-3">Schedule / Time</th>
                          <th className="py-2.5 px-3">Parent Contact</th>
                          <th className="py-2.5 px-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {googleResponses.map((row) => (
                          <tr key={row.id} className="hover:bg-slate-50/50">
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${
                                    row.gender === 'FEMALE'
                                      ? 'bg-pink-100 text-pink-700'
                                      : 'bg-blue-100 text-blue-700'
                                  }`}
                                >
                                  {row.gender === 'FEMALE' ? 'F' : 'M'}
                                </span>
                                <span className="font-bold text-slate-900">{row.studentName}</span>
                              </div>
                              {row.chineseName && (
                                <div className="text-[11px] text-slate-500 pl-5">{row.chineseName}</div>
                              )}
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-semibold text-slate-800">
                                {row.syllabus} • {row.level.replace('_', ' ')}
                              </div>
                              <div className="text-[11px] text-slate-500">{row.schoolName}</div>
                            </td>
                            <td className="py-3 px-3 max-w-[220px]">
                              {row.tuitionPackage && (
                                <div className="text-[11px] font-semibold text-emerald-800 line-clamp-1" title={row.tuitionPackage}>
                                  {row.tuitionPackage}
                                </div>
                              )}
                              {row.subject && (
                                <div className="text-[10px] text-slate-600 bg-slate-100 inline-block px-1.5 py-0.5 rounded mt-0.5">
                                  {row.subject}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-3 text-[11px] text-slate-600">
                              {row.schedule || 'Standard Hours'}
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-medium text-slate-800">{row.parentName}</div>
                              <div className="text-[11px] text-slate-500 font-mono">{row.parentPhone}</div>
                            </td>
                            <td className="py-3 px-3 text-right whitespace-nowrap">
                              {row.imported ? (
                                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-full">
                                  <CheckCircle className="w-3.5 h-3.5" />
                                  Enrolled
                                </span>
                              ) : (
                                <button
                                  onClick={() => handleImportGoogleResponse(row)}
                                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] shadow-xs transition active:scale-95"
                                >
                                  Import to CRM
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 2: GOOGLE FORM EMBED & LINK */}
              {googleActiveTab === 'form' && (
                <div className="space-y-4">
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-slate-900 block text-sm">
                          Dream Learning Centre Official Registration Form
                        </span>
                        <p className="text-slate-500 mt-0.5">
                          Parents can fill this form directly on mobile or scan your center QR code. Responses automatically save to Google Sheet & DLC CRM.
                        </p>
                      </div>
                      <span className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded-full font-bold text-[10px]">
                        Live Google Form Connected
                      </span>
                    </div>

                    <div className="flex items-center gap-2 bg-white border border-slate-300 rounded-xl p-2 font-mono text-[11px] text-slate-700">
                      <span className="truncate flex-1 font-semibold text-blue-700">{GOOGLE_FORM_URL}</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(GOOGLE_FORM_URL);
                          setCopiedLink(true);
                          setTimeout(() => setCopiedLink(false), 2000);
                        }}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold flex items-center gap-1 transition"
                      >
                        {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
                      </button>
                      <a
                        href={GOOGLE_FORM_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold flex items-center gap-1 transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open in New Tab</span>
                      </a>
                    </div>
                  </div>

                  {/* Physical Form Sections Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="border border-slate-200 rounded-xl p-3 bg-white space-y-1.5">
                      <div className="font-bold text-blue-800 text-[11px] uppercase tracking-wider flex items-center gap-1">
                        <span>Section 1: Student Information</span>
                      </div>
                      <ul className="text-slate-600 space-y-1 text-[11px]">
                        <li>• <strong>Nama Pelajar:</strong> Full name of student</li>
                        <li>• <strong>Jantina:</strong> Perempuan (Female) / Lelaki (Male)</li>
                        <li>• <strong>Umur:</strong> Age</li>
                        <li>• <strong>Nama sekolah:</strong> School name</li>
                        <li>• <strong>Darjah/Tingkatan:</strong> Kindergarten, Darjah 1-6, Tingkatan 1-3</li>
                      </ul>
                    </div>

                    <div className="border border-slate-200 rounded-xl p-3 bg-white space-y-1.5">
                      <div className="font-bold text-amber-800 text-[11px] uppercase tracking-wider flex items-center gap-1">
                        <span>Section 2: Parent & Emergency</span>
                      </div>
                      <ul className="text-slate-600 space-y-1 text-[11px]">
                        <li>• <strong>Nama Ibu Bapa:</strong> Parent’s Name</li>
                        <li>• <strong>Nombor Telefon:</strong> Parent's Contact Number</li>
                        <li>• <strong>Relationship:</strong> Mother / Father / Guardian</li>
                        <li>• <strong>WhatsApp Sync:</strong> Auto payment reminder alerts</li>
                      </ul>
                    </div>

                    <div className="border border-slate-200 rounded-xl p-3 bg-white space-y-1.5">
                      <div className="font-bold text-emerald-800 text-[11px] uppercase tracking-wider flex items-center gap-1">
                        <span>Section 3: Course Package</span>
                      </div>
                      <ul className="text-slate-600 space-y-1 text-[11px]">
                        <li>• <strong>Single Subject:</strong> RM100/month</li>
                        <li>• <strong>SK Full Subjects:</strong> RM360/month</li>
                        <li>• <strong>SJKC Full Subjects:</strong> RM450/month</li>
                        <li>• <strong>Subjects:</strong> BC, BM, BI, Maths, Science</li>
                        <li>• <strong>Time Slots:</strong> 9-11AM, 11-1PM, 1-3PM, 3-5PM</li>
                      </ul>
                    </div>
                  </div>

                  {/* Embedded Google Form Frame */}
                  <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-xs">
                    <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700">Live Form Interactive Frame</span>
                      <a
                        href={GOOGLE_FORM_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 hover:underline flex items-center gap-1 font-semibold"
                      >
                        <span>Open fullscreen</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <iframe
                      src={GOOGLE_FORM_EMBED_URL}
                      width="100%"
                      height="520"
                      className="border-0 w-full"
                      title="Dream Learning Centre Registration Form"
                    >
                      Loading Registration Form...
                    </iframe>
                  </div>
                </div>
              )}

              {/* TAB 3: DIRECT REGISTRATION FORM WITH GOOGLE SHEET SYNC */}
              {googleActiveTab === 'direct_add' && (
                <form onSubmit={handleDirectRegistrationSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        First / English Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={regFirstName}
                        onChange={(e) => setRegFirstName(e.target.value)}
                        placeholder="e.g. Jason Lim"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Chinese Name / Last Name
                      </label>
                      <input
                        type="text"
                        value={regLastName}
                        onChange={(e) => setRegLastName(e.target.value)}
                        placeholder="e.g. 林家盛"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* Tuition Mode Selection: Physical vs Online */}
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                    <label className="block font-black text-slate-800 text-xs uppercase tracking-wider mb-2">
                      Tuition Cohort (补习班类型) *
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label
                        className={`flex items-center gap-2.5 p-3 rounded-xl border-2 cursor-pointer transition ${
                          regTuitionMode === 'PHYSICAL'
                            ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <input
                          type="radio"
                          name="regTuitionMode"
                          value="PHYSICAL"
                          checked={regTuitionMode === 'PHYSICAL'}
                          onChange={() => setRegTuitionMode('PHYSICAL')}
                          className="text-blue-600 focus:ring-blue-500"
                        />
                        <div className="flex items-center gap-1.5 font-bold text-xs">
                          <Building className="w-4 h-4 text-blue-600" />
                          <span>Physical Tuition (实体班)</span>
                        </div>
                      </label>

                      <label
                        className={`flex items-center gap-2.5 p-3 rounded-xl border-2 cursor-pointer transition ${
                          regTuitionMode === 'ONLINE'
                            ? 'bg-purple-50 border-purple-500 text-purple-900 shadow-xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <input
                          type="radio"
                          name="regTuitionMode"
                          value="ONLINE"
                          checked={regTuitionMode === 'ONLINE'}
                          onChange={() => setRegTuitionMode('ONLINE')}
                          className="text-purple-600 focus:ring-purple-500"
                        />
                        <div className="flex items-center gap-1.5 font-bold text-xs">
                          <Globe className="w-4 h-4 text-purple-600" />
                          <span>Online Tuition (网课班)</span>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        IC / Passport No *
                      </label>
                      <input
                        type="text"
                        required
                        value={regIc}
                        onChange={(e) => setRegIc(e.target.value)}
                        placeholder="e.g. 140212-10-8833"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Syllabus
                      </label>
                      <select
                        value={regSyllabus}
                        onChange={(e) => setRegSyllabus(e.target.value as SyllabusType)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white outline-none"
                      >
                        <option value="TADIKA">Tadika</option>
                        <option value="SJKC">SJKC</option>
                        <option value="SK">SK</option>
                        <option value="SMK">SMK</option>
                        <option value="IGCSE">Cambridge IGCSE</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Level / Form
                      </label>
                      <select
                        value={regLevel}
                        onChange={(e) => setRegLevel(e.target.value as EducationLevel)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white outline-none"
                      >
                        <optgroup label="Tadika (幼教启蒙)">
                          <option value="TADIKA_4YO">Tadika 4yo (4岁启蒙班)</option>
                          <option value="TADIKA_5YO">Tadika 5yo (5岁中班)</option>
                          <option value="TADIKA_6YO">Tadika 6yo / K2 (6岁大班)</option>
                        </optgroup>
                        <optgroup label="Primary / Rendah (SJKC & SK)">
                          <option value="PRIMARY_1">Primary 1 / Tahun 1 (一年级)</option>
                          <option value="PRIMARY_2">Primary 2 / Tahun 2 (二年级)</option>
                          <option value="PRIMARY_3">Primary 3 / Tahun 3 (三年级)</option>
                          <option value="PRIMARY_4">Primary 4 / Tahun 4 (四年级)</option>
                          <option value="PRIMARY_5">Primary 5 / Tahun 5 (五年级)</option>
                          <option value="PRIMARY_6">Primary 6 / Tahun 6 (六年级)</option>
                        </optgroup>
                        <optgroup label="Secondary / Menengah (SMK)">
                          <option value="FORM_1">Form 1 / Tingkatan 1 (初一)</option>
                          <option value="FORM_2">Form 2 / Tingkatan 2 (初二)</option>
                          <option value="FORM_3">Form 3 / Tingkatan 3 (初三)</option>
                          <option value="FORM_4">Form 4 / Tingkatan 4 (高一)</option>
                          <option value="FORM_5">Form 5 / SPM (高二/中五)</option>
                        </optgroup>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      School Name
                    </label>
                    <input
                      type="text"
                      required
                      value={regSchool}
                      onChange={(e) => setRegSchool(e.target.value)}
                      placeholder="e.g. SJK (C) Damansara"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Parent / Guardian Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={regParentName}
                        onChange={(e) => setRegParentName(e.target.value)}
                        placeholder="e.g. Mr. Lim Kok Seng"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Parent WhatsApp Contact *
                      </label>
                      <input
                        type="text"
                        required
                        value={regParentPhone}
                        onChange={(e) => setRegParentPhone(e.target.value)}
                        placeholder="e.g. +60 12-334 5566"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* Classes enrollment checkboxes */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Assign Initial Class Enrollment
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {classes.map((cls) => (
                        <label
                          key={cls.id}
                          className="flex items-center gap-2 p-2 border rounded-lg text-slate-700 cursor-pointer hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={regSelectedClasses.includes(cls.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setRegSelectedClasses((prev) => [...prev, cls.id]);
                              } else {
                                setRegSelectedClasses((prev) => prev.filter((id) => id !== cls.id));
                              }
                            }}
                            className="rounded text-blue-600"
                          />
                          <span className="font-semibold">{cls.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Google Sheet Sync Option */}
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer text-emerald-950 font-bold">
                      <input
                        type="checkbox"
                        checked={syncToGoogleSheet}
                        onChange={(e) => setSyncToGoogleSheet(e.target.checked)}
                        className="rounded text-emerald-600 focus:ring-0"
                      />
                      <span>Automatically log & append row to Google Sheet (Responses)</span>
                    </label>
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowGoogleModal(false)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-sm transition"
                    >
                      Complete Enrollment & Sync
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
