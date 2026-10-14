import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  User,
  Users,
  ShieldCheck,
  AlertTriangle,
  Plus,
  Trash2,
  X,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
  CalendarDays,
  LayoutGrid,
  List,
  Printer,
  Sparkles,
  Search,
  Zap,
  Edit3,
  UserPlus,
  UserMinus,
  CheckSquare,
  BookOpen,
  GraduationCap,
  Award,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useI18n } from '../../i18n/I18nContext';
import { TeacherScheduleMatrixView } from './TeacherScheduleMatrixView';
import type { ClassItem, UserRole, SyllabusType, EducationLevel, StudentProfile, ScheduledDateSession } from '../../types';
import { OFFICIAL_COURSE_PACKAGES, OFFICIAL_SUBJECTS, OFFICIAL_TIME_SLOTS } from '../../data/mockData';

interface TimetableModuleProps {
  currentRole: UserRole;
  classes: ClassItem[];
  students?: StudentProfile[];
  onAddClass?: (newClass: ClassItem) => void;
  onUpdateClass?: (updatedClass: ClassItem) => void;
  onDeleteClass?: (classId: string) => void;
  onUpdateStudent?: (updatedStudent: StudentProfile) => void;
  onTakeAttendance: (classId: string) => void;
}

const PRESET_COLORS = [
  { name: 'Blue', value: '#3B82F6' },
  { name: 'Emerald', value: '#10B981' },
  { name: 'Purple', value: '#8B5CF6' },
  { name: 'Pink', value: '#EC4899' },
  { name: 'Amber', value: '#F59E0B' },
  { name: 'Indigo', value: '#6366F1' },
  { name: 'Teal', value: '#14B8A6' },
];

const PRESET_ROOMS = [
  'Room Confucius (A-101)',
  'Room Hang Tuah (A-102)',
  'Room Shakespeare (B-201)',
  'Room Newton (A-101)',
  'Room Edison (Lab-2)',
  'Room Apollo (A-201)',
  'Room Galileo (B-102)',
  'Room Rainbow (C-101)',
];

const PRESET_TUTORS = [
  'Teacher Cindy Wong (黄老师)',
  'Cikgu Farah Nadia',
  'Teacher Jennifer Smith',
  'Teacher Lily Ong (王老师)',
  'Principal Lim (林校长) Kuan Yew',
  'Mr. David Tan (陈老师)',
];

const CALENDAR_SLOTS = [
  { id: 'slot-1', label: 'Slot 1 (Morning)', timeRange: '09:00 - 11:00', startTime: '09:00', endTime: '11:00', isOfficial: true },
  { id: 'slot-2', label: 'Slot 2 (Mid-day)', timeRange: '11:00 - 13:00', startTime: '11:00', endTime: '13:00', isOfficial: true },
  { id: 'slot-3', label: 'Slot 3 (Afternoon)', timeRange: '13:00 - 15:00', startTime: '13:00', endTime: '15:00', isOfficial: true },
  { id: 'slot-4', label: 'Slot 4 (Late PM)', timeRange: '15:00 - 17:00', startTime: '15:00', endTime: '17:00', isOfficial: true },
  { id: 'slot-5', label: 'Slot 5 (Evening)', timeRange: '17:00 - 19:00', startTime: '17:00', endTime: '19:00', isOfficial: false },
  { id: 'slot-6', label: 'Slot 6 (Night)', timeRange: '19:00 - 21:00', startTime: '19:00', endTime: '21:00', isOfficial: false },
];

export const TimetableModule: React.FC<TimetableModuleProps> = ({
  currentRole,
  classes,
  students = [],
  onAddClass,
  onUpdateClass,
  onDeleteClass,
  onUpdateStudent,
  onTakeAttendance,
}) => {
  const { t } = useI18n();

  // Active View Mode: 'teacher_matrix' (Teacher & Room Schedule), 'weekly', 'monthly', 'list'
  const [viewMode, setViewMode] = useState<'teacher_matrix' | 'weekly' | 'monthly' | 'list'>('teacher_matrix');

  // Month navigation for Monthly Calendar view
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date(2026, 9, 12)); // Oct 12, 2026 default

  // Filtering
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('ALL');
  const [selectedStudentFilter, setSelectedStudentFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);

  // Auto-Assign & Date Scheduler Center State
  const [isAutoAssignOpen, setIsAutoAssignOpen] = useState(false);
  const [autoAssignTab, setAutoAssignTab] = useState<'auto' | 'manage_dates' | 'add_single'>('auto');
  const [selectedAutoStudentId, setSelectedAutoStudentId] = useState<string>(students[0]?.id || '');
  const [selectedPackageId, setSelectedPackageId] = useState<string>('pkg-sjkc-full');
  const [autoSelectedSubjects, setAutoSelectedSubjects] = useState<string[]>(['bc', 'bm', 'bi', 'math', 'sci']);
  const [autoTimeSlot, setAutoTimeSlot] = useState<string>('09:00 - 11:00');
  const [autoStartDate, setAutoStartDate] = useState<string>('2026-10-12');
  const [autoCycleWeeks, setAutoCycleWeeks] = useState<number>(4); // Default 4 weeks (1 month full cycle)

  // Editing a specific date session modal state
  const [editingDateSession, setEditingDateSession] = useState<ScheduledDateSession | null>(null);
  const [isEditSessionModalOpen, setIsEditSessionModalOpen] = useState<boolean>(false);
  const [editSessionDate, setEditSessionDate] = useState<string>('2026-10-12');
  const [editSessionTimeSlot, setEditSessionTimeSlot] = useState<string>('09:00 - 11:00');
  const [editSessionSubject, setEditSessionSubject] = useState<string>('bc');
  const [editSessionRoom, setEditSessionRoom] = useState<string>(PRESET_ROOMS[0]);
  const [editSessionTutor, setEditSessionTutor] = useState<string>(PRESET_TUTORS[0]);
  const [editSessionStatus, setEditSessionStatus] = useState<ScheduledDateSession['status']>('SCHEDULED');

  // Adding single session to a specific date state
  const [singleSessionStudentId, setSingleSessionStudentId] = useState<string>(students[0]?.id || '');
  const [singleSessionDate, setSingleSessionDate] = useState<string>('2026-10-12');
  const [singleSessionSubject, setSingleSessionSubject] = useState<string>('bc');
  const [singleSessionTimeSlot, setSingleSessionTimeSlot] = useState<string>('09:00 - 11:00');
  const [singleSessionRoom, setSingleSessionRoom] = useState<string>(PRESET_ROOMS[0]);
  const [singleSessionTutor, setSingleSessionTutor] = useState<string>(PRESET_TUTORS[0]);
  const [singleSessionNotes, setSingleSessionNotes] = useState<string>('');

  // Calendar Day Inspector Modal
  const [inspectingDate, setInspectingDate] = useState<Date | null>(null);
  const [isDateInspectorOpen, setIsDateInspectorOpen] = useState<boolean>(false);

  const [selectedClassForDetail, setSelectedClassForDetail] = useState<ClassItem | null>(null);
  const [manualEnrollStudentId, setManualEnrollStudentId] = useState<string>('');
  const [timetableToast, setTimetableToast] = useState<string | null>(null);

  // Add Form State
  const [formName, setFormName] = useState('');
  const [formSubject, setFormSubject] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formSyllabus, setFormSyllabus] = useState<SyllabusType>('SJKC');
  const [formLevel, setFormLevel] = useState<EducationLevel>('PRIMARY_6');
  const [formDayOfWeek, setFormDayOfWeek] = useState<number>(1);
  const [formStartTime, setFormStartTime] = useState('09:00');
  const [formEndTime, setFormEndTime] = useState('11:00');
  const [formClassroom, setFormClassroom] = useState(PRESET_ROOMS[0]);
  const [formTutorName, setFormTutorName] = useState(PRESET_TUTORS[0]);
  const [formMonthlyFee, setFormMonthlyFee] = useState(100);
  const [formMaxCapacity, setFormMaxCapacity] = useState(20);
  const [formColorCode, setFormColorCode] = useState(PRESET_COLORS[0].value);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const monthNamesZh = [
    '一月', '二月', '三月', '四月', '五月', '六月',
    '七月', '八月', '九月', '十月', '十一月', '十二月',
  ];

  // Week navigation helpers
  const handlePrevWeek = () => {
    const prev = new Date(currentDate);
    prev.setDate(prev.getDate() - 7);
    setCurrentDate(prev);
  };

  const handleNextWeek = () => {
    const next = new Date(currentDate);
    next.setDate(next.getDate() + 7);
    setCurrentDate(next);
  };

  // Month navigation helpers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Today reference
  const todayRef = new Date();
  const isTodayDate = (date: Date) => {
    return (
      date.getDate() === todayRef.getDate() &&
      date.getMonth() === todayRef.getMonth() &&
      date.getFullYear() === todayRef.getFullYear()
    );
  };

  // Compute Monday of the active week
  const currentWeekMonday = new Date(currentDate);
  const currentDow = currentDate.getDay(); // 0 is Sun, 1 is Mon...
  const distToMonday = (currentDow + 6) % 7;
  currentWeekMonday.setDate(currentDate.getDate() - distToMonday);

  // 6 Teaching Days: Monday (1) to Saturday (6) - NO SUNDAY (周日不上课)
  const days = [
    { dayOfWeek: 1, name: 'Monday', nameMalay: 'Isnin', short: 'Mon', officialSubject: 'Bahasa Cina (BC)', date: new Date(currentWeekMonday.getFullYear(), currentWeekMonday.getMonth(), currentWeekMonday.getDate() + 0) },
    { dayOfWeek: 2, name: 'Tuesday', nameMalay: 'Selasa', short: 'Tue', officialSubject: 'Bahasa Melayu (BM)', date: new Date(currentWeekMonday.getFullYear(), currentWeekMonday.getMonth(), currentWeekMonday.getDate() + 1) },
    { dayOfWeek: 3, name: 'Wednesday', nameMalay: 'Rabu', short: 'Wed', officialSubject: 'Bahasa Inggeris (BI)', date: new Date(currentWeekMonday.getFullYear(), currentWeekMonday.getMonth(), currentWeekMonday.getDate() + 2) },
    { dayOfWeek: 4, name: 'Thursday', nameMalay: 'Khamis', short: 'Thu', officialSubject: 'Matematik (Maths)', date: new Date(currentWeekMonday.getFullYear(), currentWeekMonday.getMonth(), currentWeekMonday.getDate() + 3) },
    { dayOfWeek: 5, name: 'Friday', nameMalay: 'Jumaat', short: 'Fri', officialSubject: 'Sains (Science)', date: new Date(currentWeekMonday.getFullYear(), currentWeekMonday.getMonth(), currentWeekMonday.getDate() + 4) },
    { dayOfWeek: 6, name: 'Saturday', nameMalay: 'Sabtu', short: 'Sat', officialSubject: 'Consultation / Confirm', date: new Date(currentWeekMonday.getFullYear(), currentWeekMonday.getMonth(), currentWeekMonday.getDate() + 5) },
  ];

  const weekStartDateStr = `${days[0].date.getDate()} ${monthNames[days[0].date.getMonth()].slice(0, 3)} ${days[0].date.getFullYear()}`;
  const weekEndDateStr = `${days[5].date.getDate()} ${monthNames[days[5].date.getMonth()].slice(0, 3)} ${days[5].date.getFullYear()}`;
  const weekRangeDisplay = `${weekStartDateStr} – ${weekEndDateStr}`;

  // Dynamic overlap conflict detection
  const detectConflicts = (classList: ClassItem[]) => {
    let count = 0;
    for (let i = 0; i < classList.length; i++) {
      for (let j = i + 1; j < classList.length; j++) {
        const a = classList[i];
        const b = classList[j];
        if (a.dayOfWeek === b.dayOfWeek && a.classroom === b.classroom) {
          if (a.startTime < b.endTime && b.startTime < a.endTime) {
            count++;
          }
        }
      }
    }
    return count;
  };

  const totalConflicts = detectConflicts(classes);

  // Filtered classes based on filters and search
  const filteredClasses = classes.filter((cls) => {
    if (selectedSubjectFilter !== 'ALL' && !cls.subject.toLowerCase().includes(selectedSubjectFilter.toLowerCase())) {
      return false;
    }
    if (selectedStudentFilter !== 'ALL') {
      const student = students.find((s) => s.id === selectedStudentFilter);
      const isEnrolled = cls.enrolledStudentIds?.includes(selectedStudentFilter) ||
        student?.enrolledClasses?.includes(cls.id);
      const hasDateSession = student?.scheduledDateSessions?.some(
        (sess) => sess.dayOfWeek === cls.dayOfWeek || sess.classId === cls.id
      );
      if (!isEnrolled && !hasDateSession) {
        return false;
      }
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        cls.name.toLowerCase().includes(q) ||
        cls.subject.toLowerCase().includes(q) ||
        cls.code.toLowerCase().includes(q) ||
        cls.classroom.toLowerCase().includes(q) ||
        cls.tutorName.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const handleOpenAddModal = (defaultDay = 1, defaultStart?: string, defaultEnd?: string) => {
    setFormDayOfWeek(defaultDay);
    if (defaultStart) setFormStartTime(defaultStart);
    if (defaultEnd) setFormEndTime(defaultEnd);
    const randomCode = `CLASS-${Date.now().toString().slice(-4)}`;
    setFormCode(randomCode);
    setFormName('');
    setFormSubject('');
    setIsAddModalOpen(true);
  };

  // Check form conflict in real-time
  const formConflict = classes.find(
    (c) =>
      c.dayOfWeek === formDayOfWeek &&
      c.classroom.trim().toLowerCase() === formClassroom.trim().toLowerCase() &&
      formStartTime < c.endTime &&
      c.startTime < formEndTime
  );

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      alert('Please enter a class name.');
      return;
    }

    const dayObj = days.find((d) => d.dayOfWeek === formDayOfWeek);
    const newClass: ClassItem = {
      id: `cls-${Date.now()}`,
      code: formCode.trim() || `CLASS-${Date.now().toString().slice(-4)}`,
      name: formName.trim(),
      subject: formSubject.trim() || 'General Tuition',
      syllabus: formSyllabus,
      level: formLevel,
      tutorId: 'tut-1',
      tutorName: formTutorName.trim() || 'Teacher Cindy Wong',
      classroom: formClassroom.trim() || 'Room Confucius (A-101)',
      dayOfWeek: formDayOfWeek,
      dayName: dayObj ? dayObj.name : 'Monday',
      startTime: formStartTime,
      endTime: formEndTime,
      maxCapacity: Number(formMaxCapacity) || 20,
      enrolledCount: 0,
      enrolledStudentIds: [],
      monthlyFeeMYR: Number(formMonthlyFee) || 100,
      colorCode: formColorCode || '#3B82F6',
    };

    onAddClass?.(newClass);
    setIsAddModalOpen(false);
    setTimetableToast(`Class "${newClass.name}" added to ${newClass.dayName} schedule successfully!`);
    setTimeout(() => setTimetableToast(null), 4000);
  };

  const handleOpenEditClass = (cls: ClassItem) => {
    setEditingClass({ ...cls });
    setIsEditModalOpen(true);
  };

  const handleSaveEditClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClass) return;

    const dayObj = days.find((d) => d.dayOfWeek === editingClass.dayOfWeek);
    const updatedClass: ClassItem = {
      ...editingClass,
      dayName: dayObj ? dayObj.name : editingClass.dayName,
    };

    onUpdateClass?.(updatedClass);
    setIsEditModalOpen(false);
    setSelectedClassForDetail(updatedClass);
    setTimetableToast(`Class "${updatedClass.name}" schedule updated successfully!`);
    setTimeout(() => setTimetableToast(null), 3000);
  };

  const handleDeleteSchedule = (cls: ClassItem) => {
    if (confirm(`Are you sure you want to remove "${cls.name}" from the timetable?`)) {
      onDeleteClass?.(cls.id);
      if (selectedClassForDetail?.id === cls.id) {
        setSelectedClassForDetail(null);
      }
      setTimetableToast(`Class "${cls.name}" removed from schedule.`);
      setTimeout(() => setTimetableToast(null), 3000);
    }
  };

  // =========================================================================
  // AUTOMATED CLASS ASSIGNMENT ENGINE (智能排课分班引擎)
  // =========================================================================
  // =========================================================================
  // AUTOMATED CLASS ASSIGNMENT & DATE SCHEDULING ENGINE (智能排课分班引擎)
  // =========================================================================
  const handleAutoAssignPackageSelect = (pkgId: string) => {
    setSelectedPackageId(pkgId);
    if (pkgId === 'pkg-sjkc-full') {
      setAutoSelectedSubjects(['bc', 'bm', 'bi', 'math', 'sci']);
    } else if (pkgId === 'pkg-sk-full') {
      setAutoSelectedSubjects(['bm', 'bi', 'math', 'sci']);
    } else if (pkgId === 'pkg-single') {
      setAutoSelectedSubjects(['bc']); // default single subject
    }
  };

  const toggleAutoSubject = (subId: string) => {
    if (autoSelectedSubjects.includes(subId)) {
      if (autoSelectedSubjects.length === 1) {
        alert('At least one subject must be selected for tuition package.');
        return;
      }
      setAutoSelectedSubjects(autoSelectedSubjects.filter((s) => s !== subId));
    } else {
      setAutoSelectedSubjects([...autoSelectedSubjects, subId]);
    }
  };

  // Preview Dates Generator for Auto-Assignment
  const getAutoAssignmentPreviewDates = (
    startDateStr: string,
    subjectKeys: string[],
    weeksCount: number
  ) => {
    try {
      const parts = startDateStr.split('-').map(Number);
      if (parts.length < 3 || isNaN(parts[0])) return [];
      const [y, m, d] = parts;
      const baseDate = new Date(y, m - 1, d);
      const baseDayOfWeek = baseDate.getDay() === 0 ? 7 : baseDate.getDay();
      const mondayOffset = 1 - baseDayOfWeek;
      const mondayDate = new Date(baseDate);
      mondayDate.setDate(baseDate.getDate() + mondayOffset);

      const list: {
        week: number;
        subKey: string;
        dateStr: string;
        dayName: string;
        displayDate: string;
        subjectName: string;
        timeSlot: string;
        venue: string;
        tutor: string;
      }[] = [];

      for (let w = 0; w < weeksCount; w++) {
        subjectKeys.forEach((subKey) => {
          const s = OFFICIAL_SUBJECTS.find((sub) => sub.id === subKey);
          if (!s) return;
          const targetDate = new Date(mondayDate);
          targetDate.setDate(mondayDate.getDate() + (w * 7) + (s.dayOfWeek - 1));
          const dateStr = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}-${String(targetDate.getDate()).padStart(2, '0')}`;
          const displayDate = targetDate.toLocaleDateString('en-GB', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          });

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

          list.push({
            week: w + 1,
            subKey,
            dateStr,
            dayName: s.day.split(' ')[0],
            displayDate,
            subjectName: s.name,
            timeSlot: autoTimeSlot,
            venue,
            tutor,
          });
        });
      }
      return list;
    } catch {
      return [];
    }
  };

  const handleExecuteAutoAssignment = () => {
    if (!selectedAutoStudentId) {
      alert('Please select a student to assign classes.');
      return;
    }
    const student = students.find((s) => s.id === selectedAutoStudentId);
    if (!student) {
      alert('Student record not found.');
      return;
    }

    const [slotStart, slotEnd] = autoTimeSlot.split(' - ');
    const assignedClassIds: string[] = [...(student.enrolledClasses || [])];
    let createdCount = 0;
    let enrolledCount = 0;

    autoSelectedSubjects.forEach((subKey) => {
      const officialSub = OFFICIAL_SUBJECTS.find((s) => s.id === subKey);
      if (!officialSub) return;

      // Find matching existing class
      let targetClass = classes.find(
        (c) =>
          c.dayOfWeek === officialSub.dayOfWeek &&
          (c.startTime === slotStart || (c.startTime < slotEnd && slotStart < c.endTime)) &&
          c.subject.toLowerCase().includes(officialSub.shortName.toLowerCase())
      );

      if (targetClass) {
        // Enroll student in existing class
        if (!assignedClassIds.includes(targetClass.id)) {
          assignedClassIds.push(targetClass.id);
          const updatedEnrolledIds = Array.from(new Set([...(targetClass.enrolledStudentIds || []), student.id]));
          const updatedClass: ClassItem = {
            ...targetClass,
            enrolledCount: updatedEnrolledIds.length,
            enrolledStudentIds: updatedEnrolledIds,
          };
          onUpdateClass?.(updatedClass);
          enrolledCount++;
        }
      } else {
        // Auto-create new weekly recurring class session
        const newClassId = `cls-auto-${subKey}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const newClass: ClassItem = {
          id: newClassId,
          code: `${officialSub.day.slice(0, 3).toUpperCase()}-${subKey.toUpperCase()}-${slotStart.replace(':', '')}`,
          name: `${officialSub.day.split(' ')[0]} - ${officialSub.name}`,
          subject: officialSub.name,
          syllabus: student.syllabus || 'SJKC',
          level: student.level || 'PRIMARY_6',
          tutorId: 'tut-1',
          tutorName: 'Teacher Cindy Wong (黄老师)',
          classroom:
            subKey === 'bc'
              ? 'Room Confucius (A-101)'
              : subKey === 'bm'
              ? 'Room Hang Tuah (A-102)'
              : subKey === 'bi'
              ? 'Room Shakespeare (B-201)'
              : subKey === 'math'
              ? 'Room Newton (A-101)'
              : 'Room Edison (Lab-2)',
          dayOfWeek: officialSub.dayOfWeek,
          dayName: officialSub.day.split(' ')[0],
          startTime: slotStart,
          endTime: slotEnd,
          maxCapacity: 20,
          enrolledCount: 1,
          enrolledStudentIds: [student.id],
          monthlyFeeMYR:
            selectedPackageId === 'pkg-single'
              ? 100
              : selectedPackageId === 'pkg-sk-full'
              ? 360
              : 450,
          colorCode: officialSub.color,
        };

        assignedClassIds.push(newClassId);
        onAddClass?.(newClass);
        createdCount++;
      }
    });

    // Generate specific date sessions based on autoStartDate & autoCycleWeeks
    const generatedDateSessions = getAutoAssignmentPreviewDates(
      autoStartDate,
      autoSelectedSubjects,
      autoCycleWeeks
    ).map((item, index) => {
      const officialSub = OFFICIAL_SUBJECTS.find((s) => s.id === item.subKey);
      return {
        id: `sess-${student.id}-${item.dateStr}-${item.subKey}-${index}`,
        studentId: student.id,
        studentName: `${student.user.lastName} ${student.user.firstName}`,
        packageId: selectedPackageId,
        subjectId: item.subKey,
        subjectName: item.subjectName,
        specificDate: item.dateStr,
        dayOfWeek: officialSub ? officialSub.dayOfWeek : 1,
        dayName: item.dayName,
        timeSlot: autoTimeSlot,
        startTime: slotStart,
        endTime: slotEnd,
        classroom: item.venue,
        tutorName: item.tutor,
        status: 'SCHEDULED' as const,
      };
    });

    // Update student with both class IDs and specific date sessions
    const updatedStudent: StudentProfile = {
      ...student,
      enrolledClasses: Array.from(new Set(assignedClassIds)),
      packageId: selectedPackageId,
      enrolledSubjects: autoSelectedSubjects,
      preferredTimeSlot: autoTimeSlot,
      startDate: autoStartDate,
      scheduledDateSessions: generatedDateSessions,
      monthlyFee:
        selectedPackageId === 'pkg-single'
          ? autoSelectedSubjects.length * 100
          : selectedPackageId === 'pkg-sk-full'
          ? 360
          : 450,
    };
    onUpdateStudent?.(updatedStudent);

    try {
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
    } catch (e) {}

    setAutoAssignTab('manage_dates');
    setTimetableToast(
      `Auto-Assignment Completed! Generated ${generatedDateSessions.length} specific date sessions for ${student.user.lastName} ${student.user.firstName} starting ${autoStartDate}.`
    );
    setTimeout(() => setTimetableToast(null), 6000);
  };

  // Open modal to edit a specific date session
  const handleOpenEditSession = (session: ScheduledDateSession) => {
    setEditingDateSession(session);
    setEditSessionDate(session.specificDate);
    setEditSessionTimeSlot(session.timeSlot);
    setEditSessionSubject(session.subjectId);
    setEditSessionRoom(session.classroom);
    setEditSessionTutor(session.tutorName);
    setEditSessionStatus(session.status);
    setIsEditSessionModalOpen(true);
  };

  // Save edited date session
  const handleSaveEditSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDateSession) return;
    const student = students.find((s) => s.id === editingDateSession.studentId);
    if (!student) return;

    const [slotStart, slotEnd] = editSessionTimeSlot.split(' - ');
    const parts = editSessionDate.split('-').map(Number);
    const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
    const dayOfWeek = dateObj.getDay() === 0 ? 7 : dateObj.getDay();
    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const dayName = dayNames[dayOfWeek - 1] || 'Monday';

    const officialSub = OFFICIAL_SUBJECTS.find((s) => s.id === editSessionSubject);
    const subjectName = officialSub ? officialSub.name : editingDateSession.subjectName;

    const updatedSession: ScheduledDateSession = {
      ...editingDateSession,
      specificDate: editSessionDate,
      dayOfWeek,
      dayName,
      timeSlot: editSessionTimeSlot,
      startTime: slotStart || '09:00',
      endTime: slotEnd || '11:00',
      subjectId: editSessionSubject,
      subjectName,
      classroom: editSessionRoom,
      tutorName: editSessionTutor,
      status: editSessionStatus,
    };

    const updatedSessions = (student.scheduledDateSessions || []).map((s) =>
      s.id === editingDateSession.id ? updatedSession : s
    );

    const updatedStudent: StudentProfile = {
      ...student,
      scheduledDateSessions: updatedSessions,
    };
    onUpdateStudent?.(updatedStudent);

    setIsEditSessionModalOpen(false);
    setEditingDateSession(null);
    setTimetableToast(`Updated session for ${updatedSession.specificDate} (${subjectName}) successfully!`);
    setTimeout(() => setTimetableToast(null), 4000);
  };

  // Delete a specific date session
  const handleDeleteDateSession = (studentId: string, sessionId: string) => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return;
    const session = student.scheduledDateSessions?.find((s) => s.id === sessionId);
    const desc = session ? `${session.specificDate} ${session.subjectName}` : 'this session';

    if (confirm(`Are you sure you want to delete ${desc} from ${student.user.lastName} ${student.user.firstName}'s schedule?`)) {
      const updatedSessions = (student.scheduledDateSessions || []).filter((s) => s.id !== sessionId);
      const updatedStudent: StudentProfile = {
        ...student,
        scheduledDateSessions: updatedSessions,
      };
      onUpdateStudent?.(updatedStudent);
      setTimetableToast(`Removed ${desc} from schedule.`);
      setTimeout(() => setTimetableToast(null), 3000);
    }
  };

  // Add single session to specific date
  const handleAddSingleDateSession = (e: React.FormEvent) => {
    e.preventDefault();
    const student = students.find((s) => s.id === singleSessionStudentId);
    if (!student) {
      alert('Please select a student.');
      return;
    }

    const [slotStart, slotEnd] = singleSessionTimeSlot.split(' - ');
    const parts = singleSessionDate.split('-').map(Number);
    const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
    const dayOfWeek = dateObj.getDay() === 0 ? 7 : dateObj.getDay();
    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const dayName = dayNames[dayOfWeek - 1] || 'Monday';

    const officialSub = OFFICIAL_SUBJECTS.find((s) => s.id === singleSessionSubject);
    const subjectName = officialSub ? officialSub.name : 'Custom Subject';

    const newSession: ScheduledDateSession = {
      id: `sess-${student.id}-${singleSessionDate}-${Date.now().toString().slice(-4)}`,
      studentId: student.id,
      studentName: `${student.user.lastName} ${student.user.firstName}`,
      packageId: student.packageId || 'pkg-single',
      subjectId: singleSessionSubject,
      subjectName,
      specificDate: singleSessionDate,
      dayOfWeek,
      dayName,
      timeSlot: singleSessionTimeSlot,
      startTime: slotStart || '09:00',
      endTime: slotEnd || '11:00',
      classroom: singleSessionRoom,
      tutorName: singleSessionTutor,
      status: 'SCHEDULED',
      notes: singleSessionNotes.trim() || undefined,
    };

    const existingSessions = student.scheduledDateSessions || [];
    const updatedStudent: StudentProfile = {
      ...student,
      scheduledDateSessions: [...existingSessions, newSession],
    };
    onUpdateStudent?.(updatedStudent);

    try {
      confetti({ particleCount: 50, spread: 60 });
    } catch {}

    setSingleSessionNotes('');
    setAutoAssignTab('manage_dates');
    setSelectedAutoStudentId(student.id);
    setTimetableToast(`Added new session on ${singleSessionDate} (${subjectName}) for ${student.user.lastName} ${student.user.firstName}!`);
    setTimeout(() => setTimetableToast(null), 4000);
  };

  // Update student package and subjects (with automatic fee update)
  const handleUpdateStudentPackageAndSubjects = (
    studentId: string,
    newPackageId: string,
    newSubjects: string[]
  ) => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return;

    const newFee =
      newPackageId === 'pkg-single'
        ? newSubjects.length * 100
        : newPackageId === 'pkg-sk-full'
        ? 360
        : 450;

    const updatedStudent: StudentProfile = {
      ...student,
      packageId: newPackageId,
      enrolledSubjects: newSubjects,
      monthlyFee: newFee,
    };
    onUpdateStudent?.(updatedStudent);
    setTimetableToast(`Updated tuition package & subjects for ${student.user.lastName} ${student.user.firstName} (New Fee: RM ${newFee}/mo)`);
    setTimeout(() => setTimetableToast(null), 3000);
  };

  // Inspect specific calendar date
  const handleInspectCalendarDate = (date: Date) => {
    setInspectingDate(date);
    setIsDateInspectorOpen(true);
  };

  // =========================================================================
  // MANUAL ENROLLMENT ACTIONS (ROSTER MANAGEMENT)
  // =========================================================================
  const handleManualEnroll = (cls: ClassItem, studentId: string) => {
    if (!studentId) return;
    const student = students.find((s) => s.id === studentId);
    if (!student) return;

    const updatedEnrolledIds = Array.from(new Set([...(cls.enrolledStudentIds || []), student.id]));
    const updatedClass: ClassItem = {
      ...cls,
      enrolledCount: updatedEnrolledIds.length,
      enrolledStudentIds: updatedEnrolledIds,
    };
    onUpdateClass?.(updatedClass);

    const updatedStudent: StudentProfile = {
      ...student,
      enrolledClasses: Array.from(new Set([...(student.enrolledClasses || []), cls.id])),
    };
    onUpdateStudent?.(updatedStudent);

    setSelectedClassForDetail(updatedClass);
    setManualEnrollStudentId('');
    setTimetableToast(`Manually enrolled "${student.user.firstName}" into ${cls.name}`);
    setTimeout(() => setTimetableToast(null), 3000);
  };

  const handleManualUnenroll = (cls: ClassItem, studentId: string) => {
    const student = students.find((s) => s.id === studentId);
    const studentName = student ? `${student.user.lastName} ${student.user.firstName}` : 'Student';
    if (confirm(`Remove ${studentName} from "${cls.name}"?`)) {
      const updatedEnrolledIds = (cls.enrolledStudentIds || []).filter((id) => id !== studentId);
      const updatedClass: ClassItem = {
        ...cls,
        enrolledCount: updatedEnrolledIds.length,
        enrolledStudentIds: updatedEnrolledIds,
      };
      onUpdateClass?.(updatedClass);

      if (student) {
        const updatedStudent: StudentProfile = {
          ...student,
          enrolledClasses: (student.enrolledClasses || []).filter((id) => id !== cls.id),
        };
        onUpdateStudent?.(updatedStudent);
      }

      setSelectedClassForDetail(updatedClass);
      setTimetableToast(`Removed ${studentName} from ${cls.name}`);
      setTimeout(() => setTimetableToast(null), 3000);
    }
  };

  // Generate days for monthly grid (Mon to Sat, 6 columns, NO SUNDAY)
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1);
  const firstDow = firstDayOfMonth.getDay(); // 0 is Sun, 1 is Mon...
  // For Mon-Sat: Monday is column 0, Saturday is column 5.
  const startDayOffset = firstDow === 0 ? 0 : firstDow - 1;

  const prevMonthLastDate = new Date(year, month, 0).getDate();

  const calendarCells: { dateNumber: number; isCurrentMonth: boolean; date: Date }[] = [];
  // Previous month trailing days (excluding Sunday)
  let prevDateCursor = new Date(year, month - 1, prevMonthLastDate);
  const prevMonthCells: { dateNumber: number; isCurrentMonth: boolean; date: Date }[] = [];
  while (prevMonthCells.length < startDayOffset) {
    if (prevDateCursor.getDay() !== 0) { // skip Sunday
      prevMonthCells.unshift({
        dateNumber: prevDateCursor.getDate(),
        isCurrentMonth: false,
        date: new Date(prevDateCursor),
      });
    }
    prevDateCursor.setDate(prevDateCursor.getDate() - 1);
  }
  calendarCells.push(...prevMonthCells);

  // Current month days (excluding Sunday)
  for (let d = 1; d <= daysInMonth; d++) {
    const curDate = new Date(year, month, d);
    if (curDate.getDay() !== 0) { // skip Sunday!
      calendarCells.push({
        dateNumber: d,
        isCurrentMonth: true,
        date: curDate,
      });
    }
  }

  // Next month leading days to complete full rows of 6
  let nextDateCursor = new Date(year, month + 1, 1);
  while (calendarCells.length % 6 !== 0) {
    if (nextDateCursor.getDay() !== 0) { // skip Sunday!
      calendarCells.push({
        dateNumber: nextDateCursor.getDate(),
        isCurrentMonth: false,
        date: new Date(nextDateCursor),
      });
    }
    nextDateCursor.setDate(nextDateCursor.getDate() + 1);
  }

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <CalendarIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <span>{t.nav.timetable}</span>
                <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                  Big Calendar (排课大日历)
                </span>
              </h1>
              <p className="text-slate-500 text-xs md:text-sm mt-0.5">
                Full-width interactive calendar with automated package assignment, manual student enroll/edit, and clash detection.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {totalConflicts === 0 ? (
            <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3.5 py-2 rounded-xl text-xs font-semibold shadow-2xs">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Conflict Engine: 0 Overlaps</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-amber-50 text-amber-800 border border-amber-300 px-3.5 py-2 rounded-xl text-xs font-semibold shadow-2xs">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>Conflict Engine: {totalConflicts} Overlap{totalConflicts > 1 ? 's' : ''} Detected</span>
            </div>
          )}

          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
            title="Print Timetable"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span className="hidden sm:inline">Print (打印)</span>
          </button>

          {currentRole !== 'STUDENT' && (
            <>
              {/* ⚡ Automated Class Assignment Button */}
              <button
                onClick={() => {
                  if (students.length > 0 && !selectedAutoStudentId) {
                    setSelectedAutoStudentId(students[0].id);
                  }
                  setIsAutoAssignOpen(true);
                }}
                className="px-4 py-2 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-700 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center gap-1.5 active:scale-95 cursor-pointer"
                title="Automated class assignment based on student enrolled package and subjects"
              >
                <Zap className="w-4 h-4 text-slate-950 fill-slate-950" />
                <span>⚡ Auto-Assign Classes (智能排课分班)</span>
              </button>

              {/* Manual Add Class Schedule */}
              <button
                onClick={() => handleOpenAddModal(1)}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add Class Schedule (添加排课)</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Toast Notification */}
      {timetableToast && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-5 py-3 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-sm animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{timetableToast}</span>
          </div>
          <button onClick={() => setTimetableToast(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Calendar Controls & View Switcher Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        {/* View Switcher Tabs */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setViewMode('teacher_matrix')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              viewMode === 'teacher_matrix'
                ? 'bg-[#0f2b5c] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-4 h-4 text-cyan-400" />
            <span>Teacher & Room Matrix (SimTrain 教师与教室排课)</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('weekly')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              viewMode === 'weekly'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutGrid className="w-4 h-4 text-blue-600" />
            <span>Weekly Grid Calendar (周课表大日历)</span>
          </button>

          <button
            onClick={() => setViewMode('monthly')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              viewMode === 'monthly'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarDays className="w-4 h-4 text-purple-600" />
            <span>Monthly Calendar (整月大日历)</span>
          </button>

          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              viewMode === 'list'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <List className="w-4 h-4 text-slate-600" />
            <span>List View (列表视图)</span>
          </button>
        </div>

        {/* Filters and Month Navigator */}
        <div className="flex flex-wrap items-center gap-2.5">
          {viewMode === 'weekly' && (
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-xl">
              <button
                onClick={handlePrevWeek}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-600 transition cursor-pointer"
                title="Previous Week"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5 px-2">
                <CalendarDays className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-bold text-slate-800 whitespace-nowrap">
                  {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()} ({monthNamesZh[currentDate.getMonth()]}) • {days[0].date.getDate()} - {days[5].date.getDate()} {monthNames[days[5].date.getMonth()].slice(0, 3)}
                </span>
              </div>
              <button
                onClick={handleNextWeek}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-600 transition cursor-pointer"
                title="Next Week"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={handleToday}
                className="ml-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-2xs cursor-pointer"
              >
                This Week
              </button>
            </div>
          )}

          {viewMode === 'monthly' && (
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-2 py-1 rounded-xl">
              <button
                onClick={handlePrevMonth}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-600 transition"
                title="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-slate-800 px-2 min-w-[120px] text-center">
                {monthNames[month]} {year} ({monthNamesZh[month]})
              </span>
              <button
                onClick={handleNextMonth}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-600 transition"
                title="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={handleToday}
                className="ml-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-2xs"
              >
                Today
              </button>
            </div>
          )}

          {viewMode === 'list' && (
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-xl">
              <button
                onClick={handlePrevWeek}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-600 transition cursor-pointer"
                title="Previous Week"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5 px-2">
                <CalendarDays className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-bold text-slate-800 whitespace-nowrap">
                  {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()} • Week of {days[0].date.getDate()} {monthNames[days[0].date.getMonth()].slice(0, 3)}
                </span>
              </div>
              <button
                onClick={handleNextWeek}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-600 transition cursor-pointer"
                title="Next Week"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={handleToday}
                className="ml-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-2xs cursor-pointer"
              >
                This Week
              </button>
            </div>
          )}

          {/* Subject Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-xl text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedSubjectFilter}
              onChange={(e) => setSelectedSubjectFilter(e.target.value)}
              className="bg-transparent font-semibold text-slate-700 outline-none text-xs cursor-pointer"
            >
              <option value="ALL">All Subjects (全部科目)</option>
              <option value="Bahasa Cina">Bahasa Cina (BC)</option>
              <option value="Bahasa Melayu">Bahasa Melayu (BM)</option>
              <option value="Bahasa Inggeris">Bahasa Inggeris (BI)</option>
              <option value="Matematik">Matematik (Maths)</option>
              <option value="Sains">Sains (Science)</option>
            </select>
          </div>

          {/* Student Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-xl text-xs">
            <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
            <select
              value={selectedStudentFilter}
              onChange={(e) => setSelectedStudentFilter(e.target.value)}
              className="bg-transparent font-semibold text-slate-700 outline-none text-xs cursor-pointer max-w-[150px] sm:max-w-[200px] truncate"
            >
              <option value="ALL">All Students (全部学生)</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.user.lastName} {s.user.firstName} ({s.studentCode})
                </option>
              ))}
            </select>
          </div>

          {/* Search Box */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-xl text-xs">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search classes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent font-medium text-slate-700 outline-none text-xs w-28 sm:w-36"
            />
          </div>
        </div>
      </div>

      {/* Official Packages & Weekly Schedule Overview Card */}
      <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md border border-slate-800 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-wider border border-blue-500/30">
                Official Curriculum
              </span>
              <span className="text-xs text-slate-300">
                1 minggu 1 kali, 4 kali sebulan (1 sesi - 2 jam) • 1 week 1 time, 4 times a month (1 session - 2 hours)
              </span>
            </div>
            <h2 className="text-lg font-bold text-white mt-1">
              Course Packages & Weekly Subject Schedule (学费配套与上课时段总览)
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700">
            <Clock className="w-4 h-4 text-amber-400" />
            <span>4 Official Sessions: <strong>9AM-11AM</strong> | <strong>11AM-1PM</strong> | <strong>1PM-3PM</strong> | <strong>3PM-5PM</strong></span>
          </div>
        </div>

        {/* 3 Packages Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {OFFICIAL_COURSE_PACKAGES.map((pkg) => (
            <div key={pkg.id} className="bg-slate-800/60 hover:bg-slate-800/90 rounded-xl p-3.5 border border-slate-700/80 transition space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-xs font-bold text-slate-100 leading-snug">{pkg.name}</h4>
                <span className="text-xs font-mono font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 whitespace-nowrap">
                  RM {pkg.monthlyFeeMYR}/mo
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">{pkg.description}</p>
              <div className="text-[10px] text-blue-300/80 font-medium">
                {pkg.frequency} • {pkg.duration}
              </div>
            </div>
          ))}
        </div>

        {/* Weekly Day by Day Subject Schedule */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
          {OFFICIAL_SUBJECTS.map((s) => (
            <div key={s.id} className="bg-slate-800/40 rounded-xl p-2.5 border border-slate-700/50 text-center space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                {s.day}
              </span>
              <span className="text-xs font-extrabold block" style={{ color: s.color }}>
                {s.shortName}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================
          VIEW 0: TEACHER & ROOM MATRIX (SimTrain 教师与教室课表)
          ======================================================== */}
      {viewMode === 'teacher_matrix' && (
        <TeacherScheduleMatrixView
          classes={classes}
          students={students}
          onSelectClass={(cls) => setSelectedClassForDetail(cls)}
          onAddClass={() => handleOpenAddModal(1)}
          onTakeAttendance={onTakeAttendance}
        />
      )}

      {/* ========================================================
          VIEW 1: BIG WEEKLY CALENDAR GRID (周课表大日历)
          ======================================================== */}
      {viewMode === 'weekly' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Calendar Table Header */}
          <div className="p-4 bg-slate-50/90 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></span>
                <h3 className="font-extrabold text-sm text-slate-900">
                  Weekly Class Timetable (每周排课大课表)
                </h3>
              </div>
              <div className="flex items-center gap-1.5 bg-blue-50 text-blue-800 border border-blue-200 px-3 py-1 rounded-full text-xs font-black shadow-2xs">
                <CalendarDays className="w-3.5 h-3.5 text-blue-600" />
                <span>{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()} ({monthNamesZh[currentDate.getMonth()]}) • {weekRangeDisplay}</span>
              </div>
              <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-md border border-slate-200">
                Mon - Sat (No Sunday / 星期日不上课)
              </span>
            </div>

            {/* Quick week switcher */}
            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={handlePrevWeek}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg font-bold text-slate-700 transition cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev Week</span>
              </button>
              <button
                onClick={handleToday}
                className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg font-bold transition cursor-pointer"
              >
                Current Week
              </button>
              <button
                onClick={handleNextWeek}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg font-bold text-slate-700 transition cursor-pointer"
              >
                <span>Next Week</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <span className="text-slate-400 font-semibold ml-2">
                Total {filteredClasses.length} session{filteredClasses.length === 1 ? '' : 's'}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[1050px]">
              {/* Day Header Row (6 Teaching Days, No Sunday) */}
              <thead>
                <tr className="bg-slate-100 text-slate-700 text-xs uppercase tracking-wider border-b border-slate-200">
                  <th className="py-3.5 px-3 text-left font-black text-slate-500 w-32 border-r border-slate-200 bg-slate-100/90 sticky left-0 z-10">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>Time Slot</span>
                    </div>
                  </th>
                  {days.map((day) => {
                    const isTodayDay = isTodayDate(day.date);
                    const dayDateNum = day.date.getDate();
                    const dayMonthShort = monthNames[day.date.getMonth()].slice(0, 3);
                    const dayFullDate = `${dayDateNum} ${dayMonthShort} ${day.date.getFullYear()}`;

                    return (
                      <th
                        key={day.dayOfWeek}
                        className={`py-3.5 px-3 text-center border-r border-slate-200 last:border-r-0 ${
                          isTodayDay ? 'bg-blue-50/70 text-blue-900 font-black' : ''
                        }`}
                      >
                        <div className="flex flex-col items-center gap-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-xs text-slate-900">{day.name}</span>
                            <span className="text-[10px] text-slate-500 font-medium">({day.nameMalay})</span>
                          </div>

                          {/* Month and Date Pill */}
                          <button
                            type="button"
                            onClick={() => handleInspectCalendarDate(day.date)}
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black transition cursor-pointer shadow-2xs ${
                              isTodayDay
                                ? 'bg-blue-600 text-white hover:bg-blue-700 ring-2 ring-blue-300'
                                : 'bg-blue-100 text-blue-800 hover:bg-blue-200 border border-blue-200'
                            }`}
                            title={`Inspect schedule for ${dayFullDate}`}
                          >
                            <CalendarDays className="w-3 h-3 text-blue-600" />
                            <span>{dayDateNum} {dayMonthShort}</span>
                          </button>

                          <span className="text-[10px] text-slate-500 font-semibold truncate max-w-[130px]">
                            {day.officialSubject}
                          </span>
                          {isTodayDay && (
                            <span className="mt-0.5 text-[9px] bg-emerald-600 text-white font-bold px-2 py-0.2 rounded-full uppercase tracking-wider">
                              Today (今日)
                            </span>
                          )}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>

              {/* Time Slots Rows */}
              <tbody className="divide-y divide-slate-200 text-xs">
                {CALENDAR_SLOTS.map((slot) => (
                  <tr key={slot.id} className="hover:bg-slate-50/50 transition">
                    {/* Time Column */}
                    <td className="py-4 px-3 align-top border-r border-slate-200 bg-slate-50 font-medium sticky left-0 z-10">
                      <div className="space-y-1">
                        <div className="font-extrabold text-slate-900 text-xs font-mono">
                          {slot.timeRange}
                        </div>
                        <div className="text-[10px] text-slate-500 font-semibold flex items-center gap-1">
                          {slot.isOfficial ? (
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          ) : (
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                          )}
                          <span>{slot.label}</span>
                        </div>
                        {slot.isOfficial && (
                          <span className="inline-block text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            Official 2-Hr
                          </span>
                        )}
                      </div>
                    </td>

                    {/* 7 Days Columns */}
                    {days.map((day) => {
                      const slotClasses = filteredClasses.filter((c) => {
                        if (c.dayOfWeek !== day.dayOfWeek) return false;
                        return c.startTime < slot.endTime && slot.startTime < c.endTime;
                      });

                      const isTodayDay = todayRef.getDay() === (day.dayOfWeek === 7 ? 0 : day.dayOfWeek);

                      return (
                        <td
                          key={day.dayOfWeek}
                          className={`p-2 align-top border-r border-slate-200 last:border-r-0 min-h-[140px] transition ${
                            isTodayDay ? 'bg-blue-50/20' : ''
                          }`}
                        >
                          <div className="flex flex-col gap-2 min-h-[120px]">
                            {slotClasses.length > 0 ? (
                              slotClasses.map((cls) => {
                                // Calculate actual enrolled students
                                const enrolledStudentsList = students.filter(
                                  (s) =>
                                    (cls.enrolledStudentIds && cls.enrolledStudentIds.includes(s.id)) ||
                                    (s.enrolledClasses && s.enrolledClasses.includes(cls.id))
                                );
                                const enrolledCountDisplay = Math.max(cls.enrolledCount || 0, enrolledStudentsList.length);

                                return (
                                  <div
                                    key={cls.id}
                                    onClick={() => setSelectedClassForDetail(cls)}
                                    className="group cursor-pointer rounded-xl p-3 text-white shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 relative overflow-hidden"
                                    style={{
                                      backgroundColor: cls.colorCode || '#3B82F6',
                                      borderLeft: `4px solid rgba(0,0,0,0.25)`,
                                    }}
                                  >
                                    {/* Top Badges */}
                                    <div className="flex items-center justify-between gap-1 mb-1.5">
                                      <span className="font-mono text-[10px] font-black bg-black/25 px-1.5 py-0.5 rounded tracking-wide">
                                        {cls.code}
                                      </span>
                                      <span className="font-mono text-[10px] font-black bg-white/20 px-1.5 py-0.5 rounded">
                                        RM {cls.monthlyFeeMYR}/mo
                                      </span>
                                    </div>

                                    {/* Subject & Name */}
                                    <h4 className="font-bold text-xs leading-snug line-clamp-2 text-white drop-shadow-xs">
                                      {cls.name}
                                    </h4>
                                    <div className="text-[11px] text-white/90 font-medium truncate mt-0.5">
                                      {cls.subject}
                                    </div>

                                    {/* Time & Venue */}
                                    <div className="mt-2 pt-2 border-t border-white/20 space-y-1 text-[10px] text-white/95">
                                      <div className="flex items-center gap-1 font-semibold">
                                        <Clock className="w-3 h-3 text-white/80 flex-shrink-0" />
                                        <span>{cls.startTime} - {cls.endTime}</span>
                                      </div>
                                      <div className="flex items-center gap-1 truncate text-white/85">
                                        <MapPin className="w-3 h-3 text-white/80 flex-shrink-0" />
                                        <span className="truncate">{cls.classroom}</span>
                                      </div>
                                      <div className="flex items-center gap-1 truncate text-white/85">
                                        <User className="w-3 h-3 text-white/80 flex-shrink-0" />
                                        <span className="truncate">{cls.tutorName}</span>
                                      </div>
                                    </div>

                                    {/* Footer Action */}
                                    <div className="mt-2.5 pt-1.5 border-t border-white/20 flex items-center justify-between gap-1">
                                      <span className="text-[9px] font-bold bg-black/20 px-1.5 py-0.5 rounded flex items-center gap-1">
                                        <Users className="w-2.5 h-2.5" />
                                        <span>{enrolledCountDisplay}/{cls.maxCapacity} Enrolled</span>
                                      </span>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onTakeAttendance(cls.id);
                                        }}
                                        className="text-[9px] font-black uppercase tracking-wider bg-white text-slate-900 hover:bg-slate-100 px-2 py-0.5 rounded shadow-2xs transition"
                                      >
                                        Roll Call
                                      </button>
                                    </div>
                                  </div>
                                );
                              })
                            ) : (
                              /* Empty Slot: 1-Click Schedule */
                              currentRole !== 'STUDENT' ? (
                                <button
                                  type="button"
                                  onClick={() => handleOpenAddModal(day.dayOfWeek, slot.startTime, slot.endTime)}
                                  className="w-full h-full min-h-[90px] border border-dashed border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 rounded-xl p-2 text-slate-400 hover:text-blue-700 transition flex flex-col items-center justify-center gap-1 group cursor-pointer"
                                >
                                  <div className="w-6 h-6 rounded-full bg-slate-100 group-hover:bg-blue-100 group-hover:text-blue-600 flex items-center justify-center transition">
                                    <Plus className="w-3.5 h-3.5" />
                                  </div>
                                  <span className="text-[10px] font-bold opacity-0 group-hover:opacity-100 transition">
                                    + Add Class
                                  </span>
                                </button>
                              ) : (
                                <div className="w-full h-full min-h-[90px] flex items-center justify-center text-[10px] text-slate-300 italic">
                                  No class scheduled
                                </div>
                              )
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================
          VIEW 2: BIG MONTHLY CALENDAR GRID (整月大日历)
          ======================================================== */}
      {viewMode === 'monthly' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden space-y-0">
          {/* Month Header Banner */}
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h3 className="font-extrabold text-base text-slate-900">
                {monthNames[month]} {year} ({monthNamesZh[month]})
              </h3>
              <button
                onClick={handleNextMonth}
                className="p-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={handleToday}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200 transition"
              >
                Jump to Today
              </button>
            </div>

            <div className="text-xs text-slate-500 font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Classes recur weekly on their designated day of the week</span>
            </div>
          </div>

          {/* 7 Columns: Mon to Sun */}
          <div className="grid grid-cols-7 bg-slate-100 text-slate-700 text-xs font-black uppercase tracking-wider border-b border-slate-200">
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((dayName, idx) => (
              <div key={dayName} className="py-2.5 text-center border-r border-slate-200 last:border-r-0">
                <span className="hidden sm:inline">{dayName}</span>
                <span className="sm:hidden">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][idx]}</span>
              </div>
            ))}
          </div>

          {/* Monthly Days Grid */}
          <div className="grid grid-cols-7 border-b border-slate-200">
            {calendarCells.map((cell, idx) => {
              const dayOfWeek = ((cell.date.getDay() + 6) % 7) + 1;
              const dayClasses = filteredClasses.filter((c) => c.dayOfWeek === dayOfWeek);
              const isToday = isTodayDate(cell.date);

              return (
                <div
                  key={idx}
                  className={`min-h-[130px] p-2 border-r border-b border-slate-200 last:border-r-0 flex flex-col justify-between transition ${
                    cell.isCurrentMonth ? 'bg-white hover:bg-slate-50/70' : 'bg-slate-50/50 text-slate-400'
                  } ${isToday ? 'ring-2 ring-blue-500 ring-inset bg-blue-50/30' : ''}`}
                >
                  {/* Date Number Header */}
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-xs font-extrabold w-6 h-6 rounded-full flex items-center justify-center ${
                        isToday
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : cell.isCurrentMonth
                          ? 'text-slate-800'
                          : 'text-slate-400'
                      }`}
                    >
                      {cell.dateNumber}
                    </span>

                    {currentRole !== 'STUDENT' && cell.isCurrentMonth && (
                      <button
                        onClick={() => handleOpenAddModal(dayOfWeek)}
                        className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-400 hover:text-blue-600 rounded transition"
                        title="Add class on this weekday"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Classes Chips for this Weekday */}
                  <div className="space-y-1 flex-1 overflow-y-auto max-h-[100px] scrollbar-thin">
                    {dayClasses.map((cls) => (
                      <div
                        key={cls.id}
                        onClick={() => setSelectedClassForDetail(cls)}
                        className="p-1 rounded-md text-[10px] font-bold text-white shadow-2xs hover:scale-102 transition truncate cursor-pointer flex items-center justify-between gap-1"
                        style={{ backgroundColor: cls.colorCode || '#3B82F6' }}
                        title={`${cls.name} (${cls.startTime} - ${cls.endTime})`}
                      >
                        <span className="truncate">
                          {cls.startTime} {cls.subject}
                        </span>
                        <span className="text-[9px] opacity-80 whitespace-nowrap hidden sm:inline">
                          RM{cls.monthlyFeeMYR}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Bottom Counter */}
                  {dayClasses.length > 0 && (
                    <div className="text-[9px] font-semibold text-slate-400 pt-1 border-t border-slate-100">
                      {dayClasses.length} session{dayClasses.length === 1 ? '' : 's'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================
          VIEW 3: LIST VIEW (列表视图 - 保留卡片浏览)
          ======================================================== */}
      {viewMode === 'list' && (
        <div className="space-y-6">
          {days.map((day) => {
            const dayClasses = filteredClasses.filter((c) => c.dayOfWeek === day.dayOfWeek);

            return (
              <div
                key={day.dayOfWeek}
                className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80 space-y-4"
              >
                <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4 text-blue-600" />
                    <h3 className="font-bold text-slate-900 text-base flex flex-wrap items-center gap-2">
                      <span>{day.name} ({day.nameMalay})</span>
                      <span className="text-xs font-black bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full border border-blue-200 shadow-2xs">
                        📅 {day.date.getDate()} {monthNames[day.date.getMonth()]} {day.date.getFullYear()}
                      </span>
                      <span className="text-xs text-slate-500 font-normal">• {day.officialSubject}</span>
                    </h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-slate-400">
                      {dayClasses.length} Scheduled Class{dayClasses.length === 1 ? '' : 'es'}
                    </span>
                    {currentRole !== 'STUDENT' && (
                      <button
                        onClick={() => handleOpenAddModal(day.dayOfWeek)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg transition cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add on {day.name}</span>
                      </button>
                    )}
                  </div>
                </div>

                {dayClasses.length === 0 ? (
                  <div className="text-xs text-slate-400 italic py-4 text-center bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                    No tuition classes scheduled on this day.
                    {currentRole !== 'STUDENT' && (
                      <button
                        onClick={() => handleOpenAddModal(day.dayOfWeek)}
                        className="ml-2 text-blue-600 font-bold not-italic hover:underline cursor-pointer"
                      >
                        + Add Schedule
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {dayClasses.map((cls) => {
                      const enrolledStudentsList = students.filter(
                        (s) =>
                          (cls.enrolledStudentIds && cls.enrolledStudentIds.includes(s.id)) ||
                          (s.enrolledClasses && s.enrolledClasses.includes(cls.id))
                      );
                      const enrolledCountDisplay = Math.max(cls.enrolledCount || 0, enrolledStudentsList.length);

                      return (
                        <div
                          key={cls.id}
                          className="rounded-xl border border-slate-200 p-4 hover:shadow-md transition bg-gradient-to-br from-white to-slate-50/50 flex flex-col justify-between group"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span
                                className="text-[10px] font-bold px-2 py-0.5 rounded text-white shadow-2xs"
                                style={{ backgroundColor: cls.colorCode }}
                              >
                                {cls.code}
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-600 font-mono">
                                  RM {cls.monthlyFeeMYR}/mo
                                </span>
                                {currentRole !== 'STUDENT' && (
                                  <button
                                    onClick={() => handleOpenEditClass(cls)}
                                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-blue-600 transition"
                                    title="Edit Class Schedule"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                {currentRole !== 'STUDENT' && onDeleteClass && (
                                  <button
                                    onClick={() => handleDeleteSchedule(cls)}
                                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-rose-600 transition"
                                    title="Remove Class Schedule"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>

                            <h4 className="font-bold text-slate-900 text-sm leading-snug">{cls.name}</h4>
                            <div className="text-xs text-blue-600 font-medium">{cls.subject}</div>

                            <div className="space-y-1.5 text-xs text-slate-500 pt-1">
                              <div className="flex items-center gap-1.5 font-medium text-slate-700">
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                <span>
                                  {cls.startTime} - {cls.endTime} (2 Hours)
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                <span>{cls.classroom}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <User className="w-3.5 h-3.5 text-slate-400" />
                                <span>{cls.tutorName}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Users className="w-3.5 h-3.5 text-slate-400" />
                                <span>
                                  {enrolledCountDisplay} / {cls.maxCapacity} Enrolled
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="pt-3 mt-3 border-t border-slate-100 flex items-center gap-2">
                            <button
                              onClick={() => setSelectedClassForDetail(cls)}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg transition"
                            >
                              Manage Roster
                            </button>
                            <button
                              onClick={() => onTakeAttendance(cls.id)}
                              className="flex-1 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-lg transition text-center"
                            >
                              Mark Roll Call
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================
          CLASS DETAILS MODAL + ROSTER MANAGEMENT (点击日历课程块弹窗)
          ======================================================== */}
      {selectedClassForDetail && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto flex items-center justify-center animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in zoom-in-95">
            {/* Header */}
            <div
              className="p-5 text-white flex items-start justify-between"
              style={{ backgroundColor: selectedClassForDetail.colorCode || '#3B82F6' }}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider bg-black/25 px-2 py-0.5 rounded">
                    {selectedClassForDetail.code}
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded">
                    RM {selectedClassForDetail.monthlyFeeMYR}/mo
                  </span>
                </div>
                <h3 className="text-base font-extrabold mt-1 text-white leading-snug">
                  {selectedClassForDetail.name}
                </h3>
                <div className="text-xs text-white/90 font-medium">
                  {selectedClassForDetail.subject}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {currentRole !== 'STUDENT' && (
                  <button
                    onClick={() => handleOpenEditClass(selectedClassForDetail)}
                    className="p-1.5 rounded-lg text-white/90 hover:text-white hover:bg-black/20 transition cursor-pointer"
                    title="Edit Class Schedule"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setSelectedClassForDetail(null)}
                  className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-black/20 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content Details */}
            <div className="p-6 space-y-5 text-xs max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Weekly Schedule</span>
                  <div className="font-extrabold text-slate-900 text-xs mt-0.5 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    <span>{selectedClassForDetail.dayName}</span>
                  </div>
                  <div className="text-slate-600 font-mono text-[11px] font-bold">
                    {selectedClassForDetail.startTime} - {selectedClassForDetail.endTime} (2 Hours)
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Venue & Tutor</span>
                  <div className="font-extrabold text-slate-900 text-xs mt-0.5 truncate">
                    {selectedClassForDetail.classroom}
                  </div>
                  <div className="text-[11px] text-slate-600 truncate">
                    {selectedClassForDetail.tutorName}
                  </div>
                </div>
              </div>

              {/* Enrolled Students Roster (在读学生名单) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-blue-600" />
                    <span>Enrolled Students Roster (在读学生名单)</span>
                  </h4>
                  <span className="font-mono text-xs font-bold text-slate-500">
                    {
                      students.filter(
                        (s) =>
                          (selectedClassForDetail.enrolledStudentIds &&
                            selectedClassForDetail.enrolledStudentIds.includes(s.id)) ||
                          (s.enrolledClasses && s.enrolledClasses.includes(selectedClassForDetail.id))
                      ).length
                    }{' '}
                    / {selectedClassForDetail.maxCapacity} Seats
                  </span>
                </div>

                {/* Enrolled List */}
                <div className="space-y-2 max-h-44 overflow-y-auto">
                  {students
                    .filter(
                      (s) =>
                        (selectedClassForDetail.enrolledStudentIds &&
                          selectedClassForDetail.enrolledStudentIds.includes(s.id)) ||
                        (s.enrolledClasses && s.enrolledClasses.includes(selectedClassForDetail.id))
                    )
                    .map((s) => (
                      <div
                        key={s.id}
                        className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 font-black text-xs flex items-center justify-center">
                            {s.user.firstName.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 text-xs">
                              {s.user.lastName} {s.user.firstName}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono">
                              {s.studentCode} • {s.schoolName}
                            </div>
                          </div>
                        </div>

                        {currentRole !== 'STUDENT' && (
                          <button
                            onClick={() => handleManualUnenroll(selectedClassForDetail, s.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                            title="Remove student from class"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}

                  {students.filter(
                    (s) =>
                      (selectedClassForDetail.enrolledStudentIds &&
                        selectedClassForDetail.enrolledStudentIds.includes(s.id)) ||
                      (s.enrolledClasses && s.enrolledClasses.includes(selectedClassForDetail.id))
                  ).length === 0 && (
                    <div className="text-center py-4 text-xs text-slate-400 italic bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      No students currently assigned to this class. Use the dropdown below to manually add students.
                    </div>
                  )}
                </div>

                {/* Manual Add / Enroll Student Bar */}
                {currentRole !== 'STUDENT' && (
                  <div className="p-3 bg-blue-50/50 rounded-2xl border border-blue-100 flex flex-col sm:flex-row items-center gap-2">
                    <select
                      value={manualEnrollStudentId}
                      onChange={(e) => setManualEnrollStudentId(e.target.value)}
                      className="w-full sm:flex-1 p-2 rounded-xl border border-slate-200 bg-white text-slate-900 font-medium text-xs outline-none"
                    >
                      <option value="">-- Select Student to Enroll (选择学生) --</option>
                      {students
                        .filter(
                          (s) =>
                            !(
                              (selectedClassForDetail.enrolledStudentIds &&
                                selectedClassForDetail.enrolledStudentIds.includes(s.id)) ||
                              (s.enrolledClasses && s.enrolledClasses.includes(selectedClassForDetail.id))
                            )
                        )
                        .map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.user.lastName} {s.user.firstName} ({s.studentCode})
                          </option>
                        ))}
                    </select>

                    <button
                      type="button"
                      disabled={!manualEnrollStudentId}
                      onClick={() => handleManualEnroll(selectedClassForDetail, manualEnrollStudentId)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                        manualEnrollStudentId
                          ? 'bg-[#0f2b5c] hover:bg-[#163b7c] text-white shadow-xs cursor-pointer'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>+ Enroll Student</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    onTakeAttendance(selectedClassForDetail.id);
                    setSelectedClassForDetail(null);
                  }}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Users className="w-4 h-4" />
                  <span>Mark Session Roll Call (课时点名)</span>
                </button>

                {currentRole !== 'STUDENT' && (
                  <button
                    onClick={() => handleOpenEditClass(selectedClassForDetail)}
                    className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Edit Class</span>
                  </button>
                )}

                {currentRole !== 'STUDENT' && onDeleteClass && (
                  <button
                    onClick={() => handleDeleteSchedule(selectedClassForDetail)}
                    className="p-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition cursor-pointer"
                    title="Delete Class Schedule"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          ⚡ AUTOMATED CLASS ASSIGNMENT MODAL (智能排课分班弹窗)
          ======================================================== */}
      {/* ========================================================
          ⚡ STUDENT PACKAGE & DATE ASSIGNMENT STUDIO (学生套餐与具体日期排课管理中心)
          ======================================================== */}
      {isAutoAssignOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto flex items-center justify-center animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in zoom-in-95 flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-900 via-[#0f2b5c] to-indigo-950 text-white p-5 sm:p-6 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-amber-400 text-slate-950 rounded-2xl shadow-sm">
                  <Zap className="w-5 h-5 fill-slate-950" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base sm:text-lg flex items-center gap-2">
                    <span>Student Package & Date Assignment Studio</span>
                    <span className="text-[10px] bg-amber-400/20 text-amber-300 border border-amber-400/30 font-bold px-2 py-0.5 rounded-full">
                      智能排课与具体日期管理
                    </span>
                  </h3>
                  <p className="text-xs text-blue-200 mt-0.5">
                    Automate class assignments according to enrolled package/subjects, or manually add, edit, and delete sessions on specific calendar dates.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAutoAssignOpen(false)}
                className="p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Studio Navigation Tabs */}
            <div className="bg-slate-100 border-b border-slate-200 px-6 pt-2 flex flex-wrap gap-2 text-xs font-bold flex-shrink-0">
              <button
                onClick={() => setAutoAssignTab('auto')}
                className={`py-2.5 px-4 rounded-t-xl transition flex items-center gap-2 cursor-pointer ${
                  autoAssignTab === 'auto'
                    ? 'bg-white text-blue-700 shadow-xs border-t-2 border-blue-600'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>⚡ Auto-Assign from Package (智能套餐自动排课)</span>
              </button>

              <button
                onClick={() => setAutoAssignTab('manage_dates')}
                className={`py-2.5 px-4 rounded-t-xl transition flex items-center gap-2 cursor-pointer ${
                  autoAssignTab === 'manage_dates'
                    ? 'bg-white text-blue-700 shadow-xs border-t-2 border-blue-600'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <CalendarDays className="w-4 h-4 text-purple-600" />
                <span>📅 Manage Date Sessions (手动增删改具体日期课表)</span>
              </button>

              <button
                onClick={() => setAutoAssignTab('add_single')}
                className={`py-2.5 px-4 rounded-t-xl transition flex items-center gap-2 cursor-pointer ${
                  autoAssignTab === 'add_single'
                    ? 'bg-white text-blue-700 shadow-xs border-t-2 border-blue-600'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Plus className="w-4 h-4 text-emerald-600" />
                <span>➕ Add Single Session to Date (添加指定日期单堂课)</span>
              </button>
            </div>

            {/* Studio Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
              {/* =========================================================
                  TAB 1: AUTOMATED ASSIGNMENT BY PACKAGE & DATES
                  ========================================================= */}
              {autoAssignTab === 'auto' && (
                <div className="space-y-5">
                  {/* Step 1: Select Student */}
                  <div>
                    <label className="block text-xs font-black text-slate-800 mb-1.5 flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4 text-blue-600" />
                      <span>Step 1: Select Student to Schedule (选择需排课学生) *</span>
                    </label>
                    <select
                      value={selectedAutoStudentId}
                      onChange={(e) => {
                        setSelectedAutoStudentId(e.target.value);
                        const s = students.find((st) => st.id === e.target.value);
                        if (s?.packageId) setSelectedPackageId(s.packageId);
                        if (s?.enrolledSubjects && s.enrolledSubjects.length > 0) {
                          setAutoSelectedSubjects(s.enrolledSubjects);
                        }
                        if (s?.preferredTimeSlot) setAutoTimeSlot(s.preferredTimeSlot);
                        if (s?.startDate) setAutoStartDate(s.startDate);
                      }}
                      className="w-full p-3 rounded-2xl border border-slate-300 text-slate-900 font-bold bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none text-xs"
                    >
                      {students.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.user.lastName} {s.user.firstName} ({s.studentCode}) • {s.schoolName} [{s.syllabus} {s.level}]
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Step 2: Course Package Selection */}
                  <div className="space-y-2">
                    <label className="block text-xs font-black text-slate-800 flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-amber-500" />
                      <span>Step 2: Tuition Package & Subject Selection (学费配套与科目) *</span>
                    </label>

                    {/* 3 Package Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {OFFICIAL_COURSE_PACKAGES.map((pkg) => {
                        const isSelected = selectedPackageId === pkg.id;
                        return (
                          <div
                            key={pkg.id}
                            onClick={() => handleAutoAssignPackageSelect(pkg.id)}
                            className={`p-3.5 rounded-2xl border transition cursor-pointer flex flex-col justify-between ${
                              isSelected
                                ? 'bg-blue-50/70 border-blue-600 ring-2 ring-blue-500/20 shadow-xs'
                                : 'bg-white border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-extrabold text-xs text-slate-900 line-clamp-1">
                                  {pkg.name.split(' (')[0]}
                                </span>
                                <span className="font-mono text-[10px] font-black text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                                  RM{pkg.monthlyFeeMYR}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-500 line-clamp-2">
                                {pkg.description}
                              </p>
                            </div>
                            <div className="mt-2 text-[9px] font-bold text-blue-700">
                              {isSelected ? '✓ Selected' : 'Click to select'}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Individual Subject Checkboxes */}
                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-1.5 mt-2">
                      <div className="text-[11px] font-bold text-slate-700 mb-1 flex items-center justify-between">
                        <span>Select Subjects & Center Days (勾选对应每周上课科目):</span>
                        <span className="text-blue-600 font-mono font-bold">
                          {autoSelectedSubjects.length} subjects selected
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {OFFICIAL_SUBJECTS.map((s) => {
                          const isChecked = autoSelectedSubjects.includes(s.id);
                          return (
                            <button
                              type="button"
                              key={s.id}
                              onClick={() => toggleAutoSubject(s.id)}
                              className={`p-2 rounded-xl border text-left flex items-center justify-between transition cursor-pointer ${
                                isChecked
                                  ? 'bg-white border-blue-600 text-blue-900 shadow-2xs font-bold'
                                  : 'bg-slate-100/60 border-slate-200 text-slate-500 font-medium'
                              }`}
                            >
                              <div>
                                <div className="text-[11px] truncate">{s.day.split(' ')[0]}</div>
                                <div className="text-[10px] opacity-80 truncate">{s.shortName}</div>
                              </div>
                              <span
                                className={`w-4 h-4 rounded flex items-center justify-center text-[10px] ${
                                  isChecked ? 'bg-blue-600 text-white' : 'border border-slate-300'
                                }`}
                              >
                                {isChecked && '✓'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Step 3: Time Slot, Target Start Date & Duration */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-black text-slate-800 mb-1.5 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-blue-600" />
                        <span>Step 3: Preferred 2-Hour Time Slot (时段)</span>
                      </label>
                      <select
                        value={autoTimeSlot}
                        onChange={(e) => setAutoTimeSlot(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900 font-bold bg-slate-50 focus:bg-white text-xs"
                      >
                        <option value="09:00 - 11:00">9:00 AM - 11:00 AM (Slot 1 - Morning)</option>
                        <option value="11:00 - 13:00">11:00 AM - 1:00 PM (Slot 2 - Mid-day)</option>
                        <option value="13:00 - 15:00">1:00 PM - 3:00 PM (Slot 3 - Afternoon)</option>
                        <option value="15:00 - 17:00">3:00 PM - 5:00 PM (Slot 4 - Late PM)</option>
                        <option value="17:00 - 19:00">5:00 PM - 7:00 PM (Slot 5 - Evening)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-black text-slate-800 mb-1.5 flex items-center gap-1.5">
                        <CalendarIcon className="w-4 h-4 text-emerald-600" />
                        <span>Step 4: Target Start Date (具体开始日期)</span>
                      </label>
                      <input
                        type="date"
                        required
                        value={autoStartDate}
                        onChange={(e) => setAutoStartDate(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900 font-bold font-mono bg-slate-50 focus:bg-white text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-black text-slate-800 mb-1.5 flex items-center gap-1.5">
                        <CalendarDays className="w-4 h-4 text-purple-600" />
                        <span>Step 5: Schedule Horizon (排入周期)</span>
                      </label>
                      <select
                        value={autoCycleWeeks}
                        onChange={(e) => setAutoCycleWeeks(Number(e.target.value))}
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900 font-bold bg-slate-50 focus:bg-white text-xs"
                      >
                        <option value={1}>1 Week (Single Recurring Cycle)</option>
                        <option value={4}>4 Weeks (1 Full Month Tuition Cycle - 4 Sessions/Subject)</option>
                        <option value={8}>8 Weeks (2 Months Term Cycle)</option>
                      </select>
                    </div>
                  </div>

                  {/* Step 6: Live Exact Date Preview Table */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold text-slate-900 flex items-center gap-2">
                        <span>Auto-Assignment Schedule to Specific Dates (具体排课日期预览):</span>
                        <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full">
                          Starts {autoStartDate}
                        </span>
                      </span>
                      <span className="font-mono text-emerald-600 font-bold">
                        {autoSelectedSubjects.length * autoCycleWeeks} Total Date Sessions
                      </span>
                    </div>

                    <div className="border border-slate-200 rounded-2xl overflow-hidden max-h-56 overflow-y-auto">
                      <table className="w-full text-[11px] text-left">
                        <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 sticky top-0 z-10">
                          <tr>
                            <th className="p-2.5">Specific Date (具体日期)</th>
                            <th className="p-2.5">Weekday</th>
                            <th className="p-2.5">Subject (科目)</th>
                            <th className="p-2.5">Time Slot</th>
                            <th className="p-2.5">Assigned Venue & Tutor</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {getAutoAssignmentPreviewDates(autoStartDate, autoSelectedSubjects, autoCycleWeeks).map(
                            (item, i) => (
                              <tr key={i} className="hover:bg-slate-50/60">
                                <td className="p-2.5 font-bold font-mono text-slate-900 flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                                  <span>{item.dateStr}</span>
                                  <span className="text-[10px] text-slate-400 font-normal">({item.displayDate.split(',')[0]})</span>
                                </td>
                                <td className="p-2.5 text-slate-600 font-semibold">{item.dayName}</td>
                                <td className="p-2.5 font-bold text-blue-700">{item.subjectName}</td>
                                <td className="p-2.5 font-mono text-slate-600">{item.timeSlot}</td>
                                <td className="p-2.5 text-slate-600">
                                  {item.venue} • {item.tutor}
                                </td>
                              </tr>
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsAutoAssignOpen(false)}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition cursor-pointer"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handleExecuteAutoAssignment}
                      className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center gap-2 active:scale-95 cursor-pointer"
                    >
                      <Zap className="w-4 h-4 fill-slate-950" />
                      <span>Confirm & Auto-Assign to Specific Dates (确认自动排课入日期)</span>
                    </button>
                  </div>
                </div>
              )}

              {/* =========================================================
                  TAB 2: MANAGE STUDENT DATE SESSIONS (MANUAL EDIT / DELETE)
                  ========================================================= */}
              {autoAssignTab === 'manage_dates' && (() => {
                const student = students.find((s) => s.id === selectedAutoStudentId);
                const studentSessions = student?.scheduledDateSessions || [];

                return (
                  <div className="space-y-4">
                    {/* Student Selector & Header */}
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex-1 min-w-[240px]">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Current Selected Student:
                        </label>
                        <select
                          value={selectedAutoStudentId}
                          onChange={(e) => setSelectedAutoStudentId(e.target.value)}
                          className="w-full p-2 rounded-xl border border-slate-300 text-slate-900 font-bold bg-white text-xs"
                        >
                          {students.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.user.lastName} {s.user.firstName} ({s.studentCode}) • Fee: RM{s.monthlyFee}/mo
                            </option>
                          ))}
                        </select>
                      </div>

                      {student && (
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <span className="text-[10px] text-slate-400 block font-semibold">Active Package:</span>
                            <span className="font-extrabold text-blue-700 text-xs">
                              {student.packageId === 'pkg-sjkc-full'
                                ? 'SJKC Full (RM450)'
                                : student.packageId === 'pkg-sk-full'
                                ? 'SK Full (RM360)'
                                : 'Single Subject (RM100)'}
                            </span>
                          </div>
                          <div className="text-right border-l border-slate-200 pl-3">
                            <span className="text-[10px] text-slate-400 block font-semibold">Total Sessions:</span>
                            <span className="font-mono font-black text-emerald-600 text-sm">
                              {studentSessions.length} Dates
                            </span>
                          </div>
                          <button
                            onClick={() => {
                              setSingleSessionStudentId(student.id);
                              setAutoAssignTab('add_single');
                            }}
                            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Session</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Quick Package & Subjects Editor */}
                    {student && (
                      <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-200/60 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-slate-900 text-xs">
                            Modify Enrolled Package & Subjects (自由增删科目与更新学费):
                          </span>
                          <span className="text-[11px] font-mono font-bold text-blue-700">
                            Current Tuition: RM {student.monthlyFee}/month
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {OFFICIAL_SUBJECTS.map((sub) => {
                            const isEnrolled = (student.enrolledSubjects || []).includes(sub.id);
                            return (
                              <button
                                key={sub.id}
                                type="button"
                                onClick={() => {
                                  const currentSubs = student.enrolledSubjects || [];
                                  const newSubs = isEnrolled
                                    ? currentSubs.filter((s) => s !== sub.id)
                                    : [...currentSubs, sub.id];
                                  handleUpdateStudentPackageAndSubjects(
                                    student.id,
                                    student.packageId || 'pkg-single',
                                    newSubs
                                  );
                                }}
                                className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                                  isEnrolled
                                    ? 'bg-blue-600 text-white border-blue-700 shadow-2xs'
                                    : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'
                                }`}
                              >
                                <span>{isEnrolled ? '✓' : '+'}</span>
                                <span>{sub.shortName}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Date Sessions Table */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                        <span>Scheduled Date Sessions for this Student (已排入的具体日期课表):</span>
                        <span className="text-slate-400 text-[11px]">Click Edit to reschedule date/time, or Delete to remove</span>
                      </div>

                      {studentSessions.length === 0 ? (
                        <div className="text-center p-8 bg-slate-50 rounded-2xl border border-dashed border-slate-300 space-y-2">
                          <CalendarDays className="w-8 h-8 text-slate-300 mx-auto" />
                          <p className="text-xs font-semibold text-slate-500">
                            No specific date sessions recorded for this student yet.
                          </p>
                          <div className="flex justify-center gap-2 pt-2">
                            <button
                              onClick={() => setAutoAssignTab('auto')}
                              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition"
                            >
                              ⚡ Auto-Assign from Package Now
                            </button>
                            <button
                              onClick={() => {
                                setSingleSessionStudentId(selectedAutoStudentId);
                                setAutoAssignTab('add_single');
                              }}
                              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition"
                            >
                              ➕ Add Single Date Session
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="border border-slate-200 rounded-2xl overflow-hidden max-h-72 overflow-y-auto">
                          <table className="w-full text-[11px] text-left">
                            <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 sticky top-0 z-10">
                              <tr>
                                <th className="p-2.5">Date (具体日期)</th>
                                <th className="p-2.5">Subject (科目)</th>
                                <th className="p-2.5">Time (时段)</th>
                                <th className="p-2.5">Venue & Tutor</th>
                                <th className="p-2.5">Status</th>
                                <th className="p-2.5 text-right">Actions (操作)</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {studentSessions.map((session) => (
                                <tr key={session.id} className="hover:bg-slate-50/80">
                                  <td className="p-2.5 font-bold font-mono text-slate-900">
                                    <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded font-mono">
                                      📅 {session.specificDate}
                                    </span>
                                    <span className="text-[10px] text-slate-400 block mt-0.5">
                                      {session.dayName}
                                    </span>
                                  </td>
                                  <td className="p-2.5 font-bold text-slate-800">
                                    {session.subjectName}
                                  </td>
                                  <td className="p-2.5 font-mono text-slate-600">
                                    {session.timeSlot}
                                  </td>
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
                                        : session.status === 'CANCELLED'
                                        ? 'bg-rose-100 text-rose-800'
                                        : 'bg-blue-100 text-blue-800'
                                    }`}>
                                      {session.status}
                                    </span>
                                  </td>
                                  <td className="p-2.5 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                      <button
                                        onClick={() => handleOpenEditSession(session)}
                                        className="p-1.5 hover:bg-blue-50 text-blue-600 hover:text-blue-700 rounded-lg transition"
                                        title="Edit date/time/subject"
                                      >
                                        <Edit3 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteDateSession(selectedAutoStudentId, session.id)}
                                        className="p-1.5 hover:bg-rose-50 text-rose-500 hover:text-rose-700 rounded-lg transition"
                                        title="Delete this date session"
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
                );
              })()}

              {/* =========================================================
                  TAB 3: ADD SINGLE SESSION TO SPECIFIC DATE
                  ========================================================= */}
              {autoAssignTab === 'add_single' && (
                <form onSubmit={handleAddSingleDateSession} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Select Student (选择学生) *
                      </label>
                      <select
                        value={singleSessionStudentId}
                        onChange={(e) => setSingleSessionStudentId(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900 font-bold bg-white text-xs"
                      >
                        {students.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.user.lastName} {s.user.firstName} ({s.studentCode})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Specific Date (指定上课日期) *
                      </label>
                      <input
                        type="date"
                        required
                        value={singleSessionDate}
                        onChange={(e) => setSingleSessionDate(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900 font-bold font-mono bg-white text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Subject (科目) *
                      </label>
                      <select
                        value={singleSessionSubject}
                        onChange={(e) => setSingleSessionSubject(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900 font-bold bg-white text-xs"
                      >
                        {OFFICIAL_SUBJECTS.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({s.day})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Time Slot (时段) *
                      </label>
                      <select
                        value={singleSessionTimeSlot}
                        onChange={(e) => setSingleSessionTimeSlot(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900 font-bold bg-white text-xs"
                      >
                        <option value="09:00 - 11:00">9:00 AM - 11:00 AM (Slot 1)</option>
                        <option value="11:00 - 13:00">11:00 AM - 1:00 PM (Slot 2)</option>
                        <option value="13:00 - 15:00">1:00 PM - 3:00 PM (Slot 3)</option>
                        <option value="15:00 - 17:00">3:00 PM - 5:00 PM (Slot 4)</option>
                        <option value="17:00 - 19:00">5:00 PM - 7:00 PM (Slot 5)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Classroom Venue (教室地点)
                      </label>
                      <select
                        value={singleSessionRoom}
                        onChange={(e) => setSingleSessionRoom(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900 font-bold bg-white text-xs"
                      >
                        {PRESET_ROOMS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Tutor / Teacher (授课导师)
                      </label>
                      <select
                        value={singleSessionTutor}
                        onChange={(e) => setSingleSessionTutor(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900 font-bold bg-white text-xs"
                      >
                        {PRESET_TUTORS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Notes / Remarks (备注，例如：补课/加课/考前冲刺)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Replacement class for missed session, intensive revision..."
                      value={singleSessionNotes}
                      onChange={(e) => setSingleSessionNotes(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900 font-medium bg-white text-xs"
                    />
                  </div>

                  <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setAutoAssignTab('manage_dates')}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition"
                    >
                      Back to Date List
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Save Session to Date (确认添加至具体日期)</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          ✏️ EDIT SPECIFIC DATE SESSION MODAL (编辑具体日期单次课程)
          ======================================================== */}
      {isEditSessionModalOpen && editingDateSession && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto flex items-center justify-center animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in zoom-in-95">
            <div className="bg-[#0f2b5c] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-amber-400" />
                <h3 className="font-extrabold text-sm">
                  Edit Scheduled Session (编辑具体日期课程)
                </h3>
              </div>
              <button
                onClick={() => setIsEditSessionModalOpen(false)}
                className="p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditSession} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Specific Date (具体上课日期) *
                </label>
                <input
                  type="date"
                  required
                  value={editSessionDate}
                  onChange={(e) => setEditSessionDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Subject (科目) *
                  </label>
                  <select
                    value={editSessionSubject}
                    onChange={(e) => setEditSessionSubject(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-slate-900 bg-white"
                  >
                    {OFFICIAL_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Time Slot (时段) *
                  </label>
                  <select
                    value={editSessionTimeSlot}
                    onChange={(e) => setEditSessionTimeSlot(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-slate-900 bg-white"
                  >
                    <option value="09:00 - 11:00">9:00 AM - 11:00 AM (Slot 1)</option>
                    <option value="11:00 - 13:00">11:00 AM - 1:00 PM (Slot 2)</option>
                    <option value="13:00 - 15:00">1:00 PM - 3:00 PM (Slot 3)</option>
                    <option value="15:00 - 17:00">3:00 PM - 5:00 PM (Slot 4)</option>
                    <option value="17:00 - 19:00">5:00 PM - 7:00 PM (Slot 5)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Classroom (教室)
                  </label>
                  <select
                    value={editSessionRoom}
                    onChange={(e) => setEditSessionRoom(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-slate-900 bg-white"
                  >
                    {PRESET_ROOMS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tutor (授课导师)
                  </label>
                  <select
                    value={editSessionTutor}
                    onChange={(e) => setEditSessionTutor(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-slate-900 bg-white"
                  >
                    {PRESET_TUTORS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Status (状态)
                </label>
                <select
                  value={editSessionStatus}
                  onChange={(e) => setEditSessionStatus(e.target.value as ScheduledDateSession['status'])}
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-slate-900 bg-white"
                >
                  <option value="SCHEDULED">SCHEDULED (正常排课)</option>
                  <option value="RESCHEDULED">RESCHEDULED (已改期)</option>
                  <option value="COMPLETED">COMPLETED (已完成)</option>
                  <option value="CANCELLED">CANCELLED (已取消)</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditSessionModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-xs transition"
                >
                  Save Changes (保存更改)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          🔍 CALENDAR DAY INSPECTOR MODAL (点击月历日期详情弹窗)
          ======================================================== */}
      {isDateInspectorOpen && inspectingDate && (() => {
        const dateStr = `${inspectingDate.getFullYear()}-${String(inspectingDate.getMonth() + 1).padStart(2, '0')}-${String(inspectingDate.getDate()).padStart(2, '0')}`;
        const dayOfWeek = ((inspectingDate.getDay() + 6) % 7) + 1;
        const regularClasses = classes.filter((c) => c.dayOfWeek === dayOfWeek);
        const dateSessions = students.flatMap((s) => s.scheduledDateSessions || []).filter((sess) => sess.specificDate === dateStr);

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto flex items-center justify-center animate-in fade-in">
            <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in zoom-in-95">
              <div className="bg-gradient-to-r from-slate-900 to-[#0f2b5c] text-white p-5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <CalendarDays className="w-5 h-5 text-amber-400" />
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base">
                      {inspectingDate.toLocaleDateString('en-GB', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </h3>
                    <p className="text-[11px] text-blue-200">
                      Day Schedule & Student Attendance Overview
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsDateInspectorOpen(false)}
                  className="p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4 text-xs">
                {/* Regular Weekday Classes */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-bold text-slate-800">
                    <span>Regular Timetable Classes ({regularClasses.length})</span>
                    <button
                      onClick={() => {
                        setIsDateInspectorOpen(false);
                        handleOpenAddModal(dayOfWeek);
                      }}
                      className="text-[11px] text-blue-600 hover:underline flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Class</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {regularClasses.map((cls) => (
                      <div
                        key={cls.id}
                        onClick={() => {
                          setIsDateInspectorOpen(false);
                          setSelectedClassForDetail(cls);
                        }}
                        className="p-3 rounded-xl border border-slate-200 hover:border-blue-400 bg-slate-50/60 cursor-pointer flex items-center justify-between transition"
                      >
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: cls.colorCode }}
                            ></span>
                            <span>{cls.name}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {cls.startTime} - {cls.endTime} • {cls.classroom} • {cls.tutorName}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-bold text-blue-600">
                            {cls.enrolledCount} enrolled
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Specific Student Sessions on this Date */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between font-bold text-slate-800">
                    <span>Students Scheduled for this Date ({dateSessions.length})</span>
                    <button
                      onClick={() => {
                        setIsDateInspectorOpen(false);
                        setSingleSessionDate(dateStr);
                        setAutoAssignTab('add_single');
                        setIsAutoAssignOpen(true);
                      }}
                      className="text-[11px] text-emerald-600 hover:underline flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Student Session</span>
                    </button>
                  </div>

                  {dateSessions.length === 0 ? (
                    <p className="text-slate-400 text-[11px] italic">
                      No custom date-specific student sessions assigned on this date.
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-40 overflow-y-auto">
                      {dateSessions.map((sess) => (
                        <div
                          key={sess.id}
                          className="p-2 rounded-xl border border-slate-200 bg-white flex items-center justify-between"
                        >
                          <div>
                            <span className="font-bold text-slate-900">{sess.studentName}</span>
                            <span className="text-slate-500 text-[10px] ml-2 font-mono">
                              {sess.subjectName} ({sess.timeSlot})
                            </span>
                          </div>
                          <button
                            onClick={() => {
                              setIsDateInspectorOpen(false);
                              handleOpenEditSession(sess);
                            }}
                            className="p-1 text-slate-400 hover:text-blue-600"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                  <button
                    onClick={() => {
                      setIsDateInspectorOpen(false);
                      setAutoStartDate(dateStr);
                      setAutoAssignTab('auto');
                      setIsAutoAssignOpen(true);
                    }}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl transition text-xs flex items-center gap-1"
                  >
                    <Zap className="w-3.5 h-3.5 fill-slate-950" />
                    <span>Auto-Assign Starting {dateStr}</span>
                  </button>
                  <button
                    onClick={() => setIsDateInspectorOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition text-xs"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ========================================================
          EDIT CLASS SCHEDULE MODAL (编辑排课弹窗)
          ======================================================== */}
      {isEditModalOpen && editingClass && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto flex items-center justify-center animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in zoom-in-95">
            <div className="bg-[#0f2b5c] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-amber-400" />
                <h3 className="font-extrabold text-sm">Edit Class Schedule (编辑排课信息)</h3>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditClass} className="p-6 space-y-4 text-xs max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Class Name *</label>
                  <input
                    type="text"
                    required
                    value={editingClass.name}
                    onChange={(e) => setEditingClass({ ...editingClass, name: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-900 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Subject & Syllabus *</label>
                  <input
                    type="text"
                    required
                    value={editingClass.subject}
                    onChange={(e) => setEditingClass({ ...editingClass, subject: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Day of Week</label>
                  <select
                    value={editingClass.dayOfWeek}
                    onChange={(e) => setEditingClass({ ...editingClass, dayOfWeek: Number(e.target.value) })}
                    className="w-full p-2 rounded-xl border border-slate-200 font-semibold"
                  >
                    {days.map((d) => (
                      <option key={d.dayOfWeek} value={d.dayOfWeek}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Start Time</label>
                  <input
                    type="time"
                    value={editingClass.startTime}
                    onChange={(e) => setEditingClass({ ...editingClass, startTime: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-200 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">End Time</label>
                  <input
                    type="time"
                    value={editingClass.endTime}
                    onChange={(e) => setEditingClass({ ...editingClass, endTime: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-200 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Classroom Venue</label>
                  <select
                    value={editingClass.classroom}
                    onChange={(e) => setEditingClass({ ...editingClass, classroom: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-200 font-medium"
                  >
                    {PRESET_ROOMS.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Assigned Tutor</label>
                  <select
                    value={editingClass.tutorName}
                    onChange={(e) => setEditingClass({ ...editingClass, tutorName: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-200 font-medium"
                  >
                    {PRESET_TUTORS.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Fee (MYR/mo)</label>
                  <input
                    type="number"
                    value={editingClass.monthlyFeeMYR}
                    onChange={(e) => setEditingClass({ ...editingClass, monthlyFeeMYR: Number(e.target.value) || 0 })}
                    className="w-full p-2 rounded-xl border border-slate-200 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Max Capacity</label>
                  <input
                    type="number"
                    value={editingClass.maxCapacity}
                    onChange={(e) => setEditingClass({ ...editingClass, maxCapacity: Number(e.target.value) || 20 })}
                    className="w-full p-2 rounded-xl border border-slate-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Color Theme</label>
                  <div className="flex items-center gap-1.5 pt-1">
                    {PRESET_COLORS.map((c) => (
                      <button
                        type="button"
                        key={c.value}
                        onClick={() => setEditingClass({ ...editingClass, colorCode: c.value })}
                        className={`w-6 h-6 rounded-full transition ${
                          editingClass.colorCode === c.value ? 'ring-2 ring-slate-900 scale-110' : 'opacity-80'
                        }`}
                        style={{ backgroundColor: c.value }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0f2b5c] hover:bg-[#163b7c] text-white font-bold rounded-xl shadow-xs transition"
                >
                  Save Changes (保存修改)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          ADD CLASS SCHEDULE MODAL (手动添加排课表单)
          ======================================================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto flex items-center justify-center">
          <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className="p-2 bg-blue-500/20 text-blue-400 rounded-lg">
                  <CalendarIcon className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-bold text-sm">Add Class Schedule (添加排课时间表)</h3>
                  <p className="text-[11px] text-slate-400">
                    Schedule weekly recurring tuition sessions with automatic conflict checking.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSchedule} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              {formConflict && (
                <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-amber-900 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-[11px]">Room / Time Overlap Detected! (排课冲突警告)</div>
                    <div className="text-[11px] text-amber-800 mt-0.5">
                      This time overlaps with <strong>"{formConflict.name}"</strong> ({formConflict.startTime} - {formConflict.endTime}) in <strong>{formConflict.classroom}</strong>.
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Class Name (课程班级全称) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Primary 6 SJKC Bahasa Cina Mastery"
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-900 font-semibold focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Subject & Category (科目方向) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formSubject}
                    onChange={(e) => setFormSubject(e.target.value)}
                    placeholder="e.g. Bahasa Cina Chinese (BC)"
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              {/* Day Selection & 1-Click Center Presets */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-bold text-slate-700">
                    Day of the Week (上课星期)
                  </label>
                  <span className="text-[10px] text-blue-600 font-semibold">1-Click Center Presets:</span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {OFFICIAL_SUBJECTS.map((s) => (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => {
                        setFormDayOfWeek(s.dayOfWeek);
                        setFormSubject(s.name);
                        setFormName(`${s.day.split(' ')[0]} - ${s.name}`);
                        setFormColorCode(s.color);
                      }}
                      className={`px-2 py-1.5 rounded-lg text-[10px] font-bold text-left transition border ${
                        formDayOfWeek === s.dayOfWeek
                          ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <div className="truncate">{s.day.split(' ')[0]}</div>
                      <div className="truncate text-[9px] opacity-80">{s.shortName}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Slots Selection */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-bold text-slate-700">
                    Time Slot (2-Hour Sessions • 上课时间段)
                  </label>
                  <span className="text-[10px] text-slate-500">Pick standard 2-hour slot:</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {OFFICIAL_TIME_SLOTS.map((ts) => (
                    <button
                      type="button"
                      key={ts.id}
                      onClick={() => {
                        setFormStartTime(ts.startTime);
                        setFormEndTime(ts.endTime);
                      }}
                      className={`p-2 rounded-xl text-center text-[10px] font-bold transition border ${
                        formStartTime === ts.startTime && formEndTime === ts.endTime
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      <Clock className="w-3 h-3 mx-auto mb-0.5 opacity-80" />
                      <div>{ts.startTime} - {ts.endTime}</div>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Start Time</label>
                    <input
                      type="time"
                      value={formStartTime}
                      onChange={(e) => setFormStartTime(e.target.value)}
                      className="w-full p-2 rounded-xl border border-slate-200 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">End Time</label>
                    <input
                      type="time"
                      value={formEndTime}
                      onChange={(e) => setFormEndTime(e.target.value)}
                      className="w-full p-2 rounded-xl border border-slate-200 font-mono font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Classroom & Tutor */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Classroom (课室地点)
                  </label>
                  <select
                    value={formClassroom}
                    onChange={(e) => setFormClassroom(e.target.value)}
                    className="w-full p-2 rounded-xl border border-slate-200 text-slate-900 font-medium"
                  >
                    {PRESET_ROOMS.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Assigned Tutor (带班导师)
                  </label>
                  <select
                    value={formTutorName}
                    onChange={(e) => setFormTutorName(e.target.value)}
                    className="w-full p-2 rounded-xl border border-slate-200 text-slate-900 font-medium"
                  >
                    {PRESET_TUTORS.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Fee, Capacity, Color */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-bold text-slate-700">
                      Fee (MYR/mo)
                    </label>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setFormMonthlyFee(100)}
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 hover:bg-blue-200"
                      >
                        RM 100
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormMonthlyFee(360)}
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                      >
                        RM 360
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormMonthlyFee(450)}
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 hover:bg-purple-200"
                      >
                        RM 450
                      </button>
                    </div>
                  </div>
                  <input
                    type="number"
                    min={0}
                    required
                    value={formMonthlyFee}
                    onChange={(e) => setFormMonthlyFee(Number(e.target.value) || 0)}
                    className="w-full p-2 rounded-xl border border-slate-200 text-slate-900 font-mono font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Capacity (课室容量上限)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formMaxCapacity}
                    onChange={(e) => setFormMaxCapacity(Number(e.target.value) || 20)}
                    className="w-full p-2 rounded-xl border border-slate-200 text-slate-900 font-mono focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Badge Color (班级主题色)
                  </label>
                  <div className="flex items-center gap-1.5 pt-1">
                    {PRESET_COLORS.map((c) => (
                      <button
                        type="button"
                        key={c.value}
                        onClick={() => setFormColorCode(c.value)}
                        className={`w-6 h-6 rounded-full transition-transform ${
                          formColorCode === c.value ? 'ring-2 ring-slate-900 scale-110' : 'opacity-80 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: c.value }}
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl font-bold text-xs transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 active:scale-95 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add to Timetable Schedule (确认加入时间表)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
