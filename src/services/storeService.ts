import {
  INITIAL_STUDENTS,
  INITIAL_CLASSES,
  INITIAL_ATTENDANCE,
  INITIAL_INVOICES,
  INITIAL_MATERIALS,
  INITIAL_ASSIGNMENTS,
  INITIAL_SUBMISSIONS,
} from '../data/mockData';
import type {
  StudentProfile,
  ClassItem,
  AttendanceEntry,
  InvoiceRecord,
  MaterialItem,
  AssignmentItem,
  HomeworkSubmissionItem,
  EducationLevel,
  SyllabusType,
} from '../types';

const STORAGE_KEYS = {
  STUDENTS: 'dlc_students_data_v24',
  CLASSES: 'dlc_classes_data_v10',
  ATTENDANCE: 'dlc_attendance_data_v8',
  INVOICES: 'dlc_invoices_data_v16',
  MATERIALS: 'dlc_materials_data_v4',
  ASSIGNMENTS: 'dlc_assignments_data_v3',
  SUBMISSIONS: 'dlc_submissions_data_v3',
};

// Map registration text grade to EducationLevel
export const mapGradeLevel = (rawGrade: string): EducationLevel => {
  const g = rawGrade.toLowerCase();
  if (g.includes('primary 1') || g.includes('darjah 1')) return 'PRIMARY_1';
  if (g.includes('primary 2') || g.includes('darjah 2')) return 'PRIMARY_2';
  if (g.includes('primary 3') || g.includes('darjah 3')) return 'PRIMARY_3';
  if (g.includes('primary 4') || g.includes('darjah 4')) return 'PRIMARY_4';
  if (g.includes('primary 5') || g.includes('darjah 5')) return 'PRIMARY_5';
  if (g.includes('primary 6') || g.includes('darjah 6')) return 'PRIMARY_6';
  if (g.includes('form 1') || g.includes('tingkatan 1')) return 'FORM_1';
  if (g.includes('form 2') || g.includes('tingkatan 2')) return 'FORM_2';
  if (g.includes('form 3') || g.includes('tingkatan 3')) return 'FORM_3';
  if (g.includes('form 4') || g.includes('tingkatan 4')) return 'FORM_4';
  if (g.includes('form 5') || g.includes('tingkatan 5')) return 'FORM_5';
  if (g.includes('tadika') || g.includes('kindergarten')) return 'TADIKA_6YO';
  return 'PRIMARY_6';
};

// Map grade to syllabus
export const mapSyllabus = (rawGrade: string): SyllabusType => {
  const g = rawGrade.toLowerCase();
  if (g.includes('sjkc')) return 'SJKC';
  if (g.includes('smk')) return 'SMK';
  if (g.includes('sk')) return 'SK';
  if (g.includes('tadika')) return 'TADIKA';
  if (g.includes('uec')) return 'UEC';
  return 'SJKC';
};

/**
 * Checks whether a student belongs strictly to the Online Tuition group based on the official Online Google Sheet:
 * Ara Marjorie, Maryam medina bt mohd shariffuddin, and Logan David Utz.
 * All other students belong strictly to Physical Tuition.
 */
export const isOnlineStudentName = (firstName?: string, lastName?: string, id?: string): boolean => {
  if (id === 'std-onl-ara' || id === 'std-onl-maryam' || id === 'std-onl-logan') {
    return true;
  }
  const combined = `${firstName || ''} ${lastName || ''}`.toLowerCase().replace(/[^a-z0-9]/g, '');
  return (
    combined.includes('aramarjorie') ||
    combined.includes('maryammedina') ||
    combined.includes('logandavid') ||
    combined.includes('loganutz')
  );
};

/**
 * Normalizes a student's full name to an alphanumeric lowercase string
 * e.g. "ARA MARJORIE", "ARA" + "MARJORIE", "Ara Marjorie (中文)" all map to "aramarjorie"
 */
export const normalizeStudentName = (firstName?: string, lastName?: string): string => {
  const combined = `${firstName || ''} ${lastName || ''}`
    .toLowerCase()
    .replace(/\([^)]*\)/g, '') // remove Chinese parenthetical names
    .replace(/\b(bin|binti|bt|anak|a\/l|a\/p)\b/gi, '') // remove Malay patronymics for matching
    .replace(/[^a-z0-9]/g, '') // remove spaces, dashes, dots, punctuation
    .trim();
  return combined;
};

/**
 * Universal Deduplicator: Guarantees every student only appears ONCE in the system.
 * Keeps Physical Tuition and Online Tuition in isolated namespaces so online students
 * are NEVER absorbed or overwritten by physical student records.
 */
export const deduplicateStudents = (studentList: StudentProfile[]): StudentProfile[] => {
  if (!Array.isArray(studentList)) return [];

  const seenPhysicalNames = new Set<string>();
  const seenOnlineNames = new Set<string>();
  const seenPhysicalIcs = new Set<string>();
  const seenEmails = new Set<string>();
  const result: StudentProfile[] = [];

  for (const st of studentList) {
    if (!st || !st.user) continue;

    const isOnline = isOnlineStudentName(st.user.firstName, st.user.lastName, st.id);
    const normName = normalizeStudentName(st.user.firstName, st.user.lastName);
    const normIc =
      !isOnline && st.icOrPassport && st.icOrPassport !== '-' && st.icOrPassport.length >= 8
        ? st.icOrPassport.replace(/[^0-9]/g, '')
        : '';
    const normEmail = st.user.email?.toLowerCase().trim();

    // Online students only match other online students; Physical students only match physical students
    const isDuplicate = isOnline
      ? Boolean(normName && seenOnlineNames.has(normName))
      : Boolean((normName && seenPhysicalNames.has(normName)) || (normIc && seenPhysicalIcs.has(normIc)));

    if (isDuplicate) {
      // Find the existing kept record and merge missing classes/fees into it
      const existingIdx = result.findIndex((r) => {
        const rIsOnline = isOnlineStudentName(r.user.firstName, r.user.lastName, r.id);
        if (isOnline !== rIsOnline) return false;
        const rName = normalizeStudentName(r.user.firstName, r.user.lastName);
        const rIc = !rIsOnline && r.icOrPassport && r.icOrPassport !== '-' ? r.icOrPassport.replace(/[^0-9]/g, '') : '';
        return (normName && rName === normName) || (normIc && rIc === normIc);
      });

      if (existingIdx >= 0) {
        const existing = result[existingIdx];
        result[existingIdx] = {
          ...existing,
          enrolledClasses: Array.from(new Set([...(existing.enrolledClasses || []), ...(st.enrolledClasses || [])])),
          enrolledSubjects: Array.from(new Set([...(existing.enrolledSubjects || []), ...(st.enrolledSubjects || [])])),
          monthlyFee: Math.max(existing.monthlyFee || 0, st.monthlyFee || 0),
          tuitionMode: isOnline ? 'ONLINE' : 'PHYSICAL',
          studentCode: isOnline ? '-' : existing.studentCode,
          idCardNo: isOnline ? '-' : (existing.idCardNo || '-'),
          parentPhone: existing.parentPhone || st.parentPhone,
          parentName: existing.parentName || st.parentName,
        };
      }
      continue;
    }

    if (isOnline) {
      if (normName) seenOnlineNames.add(normName);
    } else {
      if (normName) seenPhysicalNames.add(normName);
      if (normIc) seenPhysicalIcs.add(normIc);
    }
    if (normEmail && !normEmail.includes('gmail.com') && !normEmail.includes('dlc.edu.my')) seenEmails.add(normEmail);

    result.push({
      ...st,
      tuitionMode: isOnline ? 'ONLINE' : 'PHYSICAL',
      studentCode: isOnline ? '-' : st.studentCode,
      idCardNo: isOnline ? '-' : (st.idCardNo || '-'),
    });
  }

  return result;
};

/**
 * Ensures Xiaobai (haowhao0725@gmail.com) exists as a student in the directory
 */
export const ensureXiaobaiStudent = (list: StudentProfile[]): StudentProfile[] => {
  const hasXiaobai = list.some(
    (s) =>
      s.user.email.toLowerCase() === 'haowhao0725@gmail.com' ||
      s.user.email.toLowerCase() === 'xiaobai@dlc.edu.my' ||
      s.user.firstName.toLowerCase() === 'xiaobai'
  );

  let currentList = list;
  if (!hasXiaobai) {
    const xiaobaiStudent: StudentProfile = {
      id: 'std-xiaobai-1',
      userId: 'usr-student-xiaobai',
      user: {
        id: 'usr-student-xiaobai',
        email: 'haowhao0725@gmail.com',
        role: 'STUDENT',
        firstName: 'xiaobai',
        lastName: '',
        phoneNumber: '0165856188',
        preferredLang: 'zh-CN',
      },
      studentCode: 'DLC-2026-0088',
      icOrPassport: '140101-10-8888',
      gender: 'FEMALE',
      schoolName: 'SJK(C) Puay Chai 2',
      level: 'PRIMARY_6',
      syllabus: 'SJKC',
      parentName: 'Mr. Hao',
      parentPhone: '0165856188',
      enrolledClasses: ['cls-1', 'cls-2', 'cls-3', 'cls-4', 'cls-5'], // Default enrolled
      enrolledSubjects: ['bc', 'bm', 'bi', 'math', 'sci'],
      attendanceRate: 100,
      monthlyFee: 500,
      status: 'Active',
      joinDate: '2026-10-14',
      addressLine1: 'No. 25, Jalan PJU 1/2',
      city: 'Petaling Jaya',
      postcode: '47301',
      area: 'Selangor',
    };
    currentList = [xiaobaiStudent, ...currentList];
  }

  // Update Mr. Hao parent phone number to 0165856188 for all Xiaobai records
  currentList = currentList.map((s) => {
    if (
      s.id === 'std-xiaobai-1' ||
      s.user.email?.toLowerCase() === 'haowhao0725@gmail.com' ||
      s.user.email?.toLowerCase() === 'xiaobai@dlc.edu.my' ||
      s.user.firstName?.toLowerCase() === 'xiaobai' ||
      s.parentName?.toLowerCase().includes('hao')
    ) {
      return {
        ...s,
        parentName: 'Mr. Hao',
        parentPhone: '0165856188',
        user: {
          ...s.user,
          phoneNumber: '0165856188',
        },
      };
    }
    return s;
  });

  // Ensure Ara Marjorie, Maryam Medina, and Logan David Utz are always present, set to ONLINE, and have no student code ('-')
  const onlineIds = ['std-onl-ara', 'std-onl-maryam', 'std-onl-logan'];
  const onlineStudentsFromMock = INITIAL_STUDENTS.filter((s) => onlineIds.includes(s.id));
  for (const onl of onlineStudentsFromMock) {
    const existingIndex = currentList.findIndex(
      (s) =>
        s.id === onl.id ||
        s.user.email.toLowerCase() === onl.user.email.toLowerCase() ||
        normalizeStudentName(s.user.firstName, s.user.lastName) === normalizeStudentName(onl.user.firstName, onl.user.lastName)
    );
    if (existingIndex >= 0) {
      currentList[existingIndex] = {
        ...currentList[existingIndex],
        ...onl,
        studentCode: '-',
        idCardNo: '-',
        enrolledClasses: onl.enrolledClasses,
        monthlyFee: onl.monthlyFee,
        tuitionMode: 'ONLINE',
      };
    } else {
      currentList.push({
        ...onl,
        studentCode: '-',
        idCardNo: '-',
        tuitionMode: 'ONLINE',
      });
    }
  }

  // Enforce Felicia (strictly physical with Tadika classes, NO online class)
  currentList = currentList.map((s) => {
    const isFelicia =
      s.id === 'std-felicia' ||
      normalizeStudentName(s.user?.firstName, s.user?.lastName).includes('felicia');
    if (isFelicia) {
      return {
        ...s,
        tuitionMode: 'PHYSICAL',
        syllabus: 'SJKC',
        level: 'TADIKA_6YO',
        enrolledClasses: [
          'cls-mon-1pm-tadika-bc',
          'cls-tue-1pm-tadika-bm',
          'cls-wed-1pm-tadika-bi',
          'cls-thu-1pm-tadika-math',
          'cls-fri-1pm-tadika-sci',
        ],
        preferredTimeSlot: 'Mon-Fri 1PM-3PM',
      };
    }
    // Enforce Logan Friday 7PM-8PM Online Class
    const isLogan =
      s.id === 'std-onl-logan' ||
      normalizeStudentName(s.user?.firstName, s.user?.lastName).includes('logandavid') ||
      normalizeStudentName(s.user?.firstName, s.user?.lastName).includes('loganutz');
    if (isLogan) {
      return {
        ...s,
        tuitionMode: 'ONLINE',
        preferredTimeSlot: 'Friday - Bahasa Cina, 7PM-8PM',
        enrolledClasses: ['cls-onl-fri-7pm-p2-bc'],
        monthlyFee: 200,
      };
    }
    // Strictly guarantee ONLY Ara Marjorie, Logan, and Maryam have tuitionMode: 'ONLINE'
    const isOnline = isOnlineStudentName(s.user?.firstName, s.user?.lastName, s.id);
    return {
      ...s,
      tuitionMode: isOnline ? 'ONLINE' : 'PHYSICAL',
    };
  });

  // Ensure students whose schedule is Saturday / Sabtu (especially Khayla Fatmah Zahra) are enrolled into their matching Saturday class
  currentList = currentList.map((s) => {
    const slotLower = (s.preferredTimeSlot || '').toLowerCase();
    const isSaturdaySchedule =
      slotLower.includes('sabtu') ||
      slotLower.includes('saturday') ||
      slotLower.includes('01168619946') ||
      slotLower.includes('confirm on subject');
    const isKhayla =
      s.id === 'std-khayla' ||
      s.user?.email?.toLowerCase().includes('khayla') ||
      normalizeStudentName(s.user?.firstName, s.user?.lastName).includes('khayla');

    if (isKhayla || isSaturdaySchedule) {
      const satClass =
        INITIAL_CLASSES.find((c) => c.dayOfWeek === 6 && c.level === s.level && c.syllabus === s.syllabus) ||
        INITIAL_CLASSES.find((c) => c.dayOfWeek === 6 && c.level === s.level) ||
        INITIAL_CLASSES.find((c) => c.id === 'cls-sat-9am-p3-bm');

      if (satClass) {
        return {
          ...s,
          enrolledClasses: [satClass.id],
          enrolledSubjects:
            satClass.subject.toLowerCase().includes('cina') || satClass.subject.toLowerCase().includes('(bc)')
              ? ['bc']
              : satClass.subject.toLowerCase().includes('melayu') || satClass.subject.toLowerCase().includes('(bm)')
              ? ['bm']
              : satClass.subject.toLowerCase().includes('inggeris') || satClass.subject.toLowerCase().includes('(bi)')
              ? ['bi']
              : satClass.subject.toLowerCase().includes('math')
              ? ['math']
              : ['bm'],
          preferredTimeSlot: s.preferredTimeSlot || 'Sabtu Saturday (please contact 01168619946 to confirm on subject)',
        };
      }
    }
    return s;
  });

  // Ensure students taking Full Subject have all core weekday classes enrolled
  currentList = currentList.map((s) => {
    const pkgLower = (s.packageId || '').toLowerCase();
    const slotLower = (s.preferredTimeSlot || '').toLowerCase();
    const isFullSubject =
      pkgLower.includes('full') ||
      pkgLower.includes('penuh') ||
      slotLower.includes('4 subjects') ||
      slotLower.includes('5 subjects') ||
      slotLower.includes('mon-fri') ||
      slotLower.includes('mon:bc, tue:bm') ||
      s.id === 'std-axel' ||
      normalizeStudentName(s.user?.firstName, s.user?.lastName).includes('axelazel');

    if (isFullSubject && s.level && s.id !== 'std-felicia') {
      const fullClasses = INITIAL_CLASSES.filter(
        (c) => c.level === s.level && c.dayOfWeek >= 1 && c.dayOfWeek <= 5
      );
      if (fullClasses.length > 0 && fullClasses.length > (s.enrolledClasses?.length || 0)) {
        return {
          ...s,
          enrolledClasses: fullClasses.map((c) => c.id),
          enrolledSubjects: Array.from(
            new Set(
              fullClasses.map((c) => {
                const sub = c.subject.toLowerCase();
                if (sub.includes('cina') || sub.includes('(bc)')) return 'bc';
                if (sub.includes('melayu') || sub.includes('(bm)')) return 'bm';
                if (sub.includes('inggeris') || sub.includes('(bi)')) return 'bi';
                if (sub.includes('math')) return 'math';
                if (sub.includes('sc') || sub.includes('sains')) return 'sci';
                return 'bc';
              })
            )
          ),
        };
      }
    }
    return s;
  });

  return deduplicateStudents(currentList);
};

// -----------------------------------------------------------------------------
// STUDENTS
// -----------------------------------------------------------------------------
export const loadStoredStudents = (): StudentProfile[] => {
  try {
    localStorage.removeItem('dlc_students_data_v8');
    localStorage.removeItem('dlc_students_data_v9');
    localStorage.removeItem('dlc_students_data_v10');
    localStorage.removeItem('dlc_students_data_v11');
    localStorage.removeItem('dlc_students_data_v12');
    localStorage.removeItem('dlc_students_data_v13');
    localStorage.removeItem('dlc_students_data_v14');
    localStorage.removeItem('dlc_students_data_v15');
    localStorage.removeItem('dlc_students_data_v16');
    localStorage.removeItem('dlc_students_data_v17');
    localStorage.removeItem('dlc_students_data_v18');
    localStorage.removeItem('dlc_students_data_v19');
    localStorage.removeItem('dlc_students_data_v20');
    localStorage.removeItem('dlc_students_data_v21');
    localStorage.removeItem('dlc_students_data_v22');
    localStorage.removeItem('dlc_students_data_v23');
    const raw = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    if (!raw) {
      const seeded = deduplicateStudents(ensureXiaobaiStudent(INITIAL_STUDENTS));
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(seeded));
      return seeded;
    }
    const parsed: StudentProfile[] = JSON.parse(raw);
    const hasLegacy = Array.isArray(parsed) && parsed.some(
      (s) => s.enrolledClasses?.includes('cls-6') || s.enrolledClasses?.includes('cls-1') || s.enrolledClasses?.includes('cls-5')
    );
    if (hasLegacy || !Array.isArray(parsed) || parsed.length === 0) {
      const seeded = deduplicateStudents(ensureXiaobaiStudent(INITIAL_STUDENTS));
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(seeded));
      return seeded;
    }
    let verified = deduplicateStudents(ensureXiaobaiStudent(parsed));
    // Safe guard: guarantee the 3 online students from the online Google Sheet are never lost
    const hasOnline = verified.some((s) => isOnlineStudentName(s.user?.firstName, s.user?.lastName, s.id));
    if (!hasOnline) {
      const onlineFromMock = INITIAL_STUDENTS.filter((s) => isOnlineStudentName(s.user?.firstName, s.user?.lastName, s.id));
      verified = deduplicateStudents([...verified, ...onlineFromMock]);
    }
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(verified));
    return verified;
  } catch {
    return deduplicateStudents(ensureXiaobaiStudent(INITIAL_STUDENTS));
  }
};

export const saveStoredStudents = (students: StudentProfile[]) => {
  try {
    const cleaned = deduplicateStudents(students);
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(cleaned));
  } catch (e) {
    console.error('Failed to save students to localStorage:', e);
  }
};

/**
 * Register a newly created student profile into the system
 * Called when a new student registers at the Sign Up page
 */
export const registerNewStudentProfile = (data: {
  userId: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  gradeLevel: string;
}): StudentProfile => {
  const currentList = loadStoredStudents();
  const cleanEmail = data.email.trim().toLowerCase();

  // Check if student profile already exists
  const existing = currentList.find(
    (s) => s.user.email.toLowerCase() === cleanEmail
  );
  if (existing) {
    return existing;
  }

  const nameParts = data.fullName.trim().split(' ');
  const firstName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : data.fullName.trim();
  const lastName = nameParts.length > 1 ? nameParts[0] : '';
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const studentCode = `DLC-2026-${randomSuffix}`;

  const newStudent: StudentProfile = {
    id: `std-reg-${Date.now()}`,
    userId: data.userId,
    user: {
      id: data.userId,
      email: cleanEmail,
      role: 'STUDENT',
      firstName,
      lastName,
      phoneNumber: data.phoneNumber.trim(),
      preferredLang: 'en',
    },
    studentCode,
    icOrPassport: `140000-10-${randomSuffix}`,
    gender: 'MALE',
    schoolName: `${data.gradeLevel || 'Standard'} Primary School`,
    level: mapGradeLevel(data.gradeLevel),
    syllabus: mapSyllabus(data.gradeLevel),
    parentName: `Parent of ${firstName}`,
    parentPhone: data.phoneNumber.trim(),
    enrolledClasses: [], // Initially EMPTY until Admin or Teacher enrolls them!
    enrolledSubjects: [],
    attendanceRate: 100,
    monthlyFee: 0,
    status: 'Active',
    joinDate: new Date().toISOString().split('T')[0],
    addressLine1: 'Registration Address Pending',
    city: 'Kuala Lumpur',
    area: 'Wilayah Persekutuan',
  };

  const updated = [newStudent, ...currentList];
  saveStoredStudents(updated);
  return newStudent;
};

// -----------------------------------------------------------------------------
// CLASSES
// -----------------------------------------------------------------------------
export const loadStoredClasses = (): ClassItem[] => {
  try {
    localStorage.removeItem('dlc_classes_data_v8');
    localStorage.removeItem('dlc_classes_data_v9');
    const raw = localStorage.getItem(STORAGE_KEYS.CLASSES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(INITIAL_CLASSES));
      return INITIAL_CLASSES;
    }
    const parsed = JSON.parse(raw);
    const hasLegacy = Array.isArray(parsed) && parsed.some(
      (c) =>
        c.id === 'cls-1' ||
        c.id === 'cls-mon-bc-1' ||
        c.tutorId === 't-cindy' ||
        c.tutorId === 't-lily' ||
        c.tutorId === 't-farah' ||
        c.tutorId === 't-david'
    );
    if (hasLegacy || !Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(INITIAL_CLASSES));
      return INITIAL_CLASSES;
    }
    // Ensure all online classes are present and sync meeting details
    const merged = parsed.map((p: ClassItem) => {
      const match = INITIAL_CLASSES.find((init) => init.id === p.id);
      if (match && match.meetingUrl) {
        return {
          ...p,
          classroom: match.classroom,
          meetingUrl: match.meetingUrl,
          meetingId: match.meetingId,
          meetingPassword: match.meetingPassword,
          meetingPlatform: match.meetingPlatform,
        };
      }
      return p;
    });
    const missing = INITIAL_CLASSES.filter((init) => !merged.some((p: ClassItem) => p.id === init.id));
    const combined = missing.length > 0 ? [...merged, ...missing] : merged;
    // Strictly enforce: Teacher Chloe for ALL physical classes, Teacher Olivia for ALL online classes
    const finalList = combined.map((cls) => {
      const isOnline = Boolean(
        cls.id.startsWith('cls-onl') ||
        cls.code.startsWith('ONL') ||
        cls.classroom?.includes('VooV') ||
        cls.meetingUrl
      );
      return {
        ...cls,
        tutorId: isOnline ? 't-olivia' : 't-chloe',
        tutorName: isOnline ? 'Teacher Olivia' : 'Teacher Chloe',
      };
    });
    localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(finalList));
    return finalList;
  } catch {
    return INITIAL_CLASSES;
  }
};

export const saveStoredClasses = (classes: ClassItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(classes));
  } catch (e) {
    console.error('Failed to save classes:', e);
  }
};

// -----------------------------------------------------------------------------
// MATERIALS
// -----------------------------------------------------------------------------
export const loadStoredMaterials = (): MaterialItem[] => {
  try {
    localStorage.removeItem('dlc_materials_data_v3');
    const raw = localStorage.getItem(STORAGE_KEYS.MATERIALS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(INITIAL_MATERIALS));
      return INITIAL_MATERIALS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(INITIAL_MATERIALS));
      return INITIAL_MATERIALS;
    }
    // Retain custom uploads while ensuring all official 5 subjects are present
    const customUploads = parsed.filter(
      (p: MaterialItem) => !INITIAL_MATERIALS.some((init) => init.id === p.id)
    );
    const combined = [...INITIAL_MATERIALS, ...customUploads];
    return combined;
  } catch {
    return INITIAL_MATERIALS;
  }
};

export const saveStoredMaterials = (materials: MaterialItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(materials));
  } catch (e) {
    console.error('Failed to save materials:', e);
  }
};

// -----------------------------------------------------------------------------
// ASSIGNMENTS (HOMEWORK)
// -----------------------------------------------------------------------------
export const loadStoredAssignments = (): AssignmentItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ASSIGNMENTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(INITIAL_ASSIGNMENTS));
      return INITIAL_ASSIGNMENTS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_ASSIGNMENTS;
    }
    // Normalize: Homework upload only for online classes, no Cindy Wong, only Teacher Olivia
    let modified = false;
    const normalized = parsed.map((a: AssignmentItem) => {
      let item = { ...a };
      if (!item.tutorName || item.tutorName.includes('Cindy') || item.tutorName.includes('黄老师') || item.tutorName.includes('DLC Teacher')) {
        item.tutorName = 'Teacher Olivia';
        modified = true;
      }
      if (!item.className.includes('Online')) {
        item.className = `${item.className} (Online Class)`;
        modified = true;
      }
      return item;
    });
    if (modified) {
      localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(normalized));
    }
    return normalized;
  } catch {
    return INITIAL_ASSIGNMENTS;
  }
};

export const saveStoredAssignments = (assignments: AssignmentItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(assignments));
  } catch (e) {
    console.error('Failed to save assignments:', e);
  }
};

// -----------------------------------------------------------------------------
// SUBMISSIONS
// -----------------------------------------------------------------------------
export const loadStoredSubmissions = (): HomeworkSubmissionItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SUBMISSIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(INITIAL_SUBMISSIONS));
      return INITIAL_SUBMISSIONS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_SUBMISSIONS;
  } catch {
    return INITIAL_SUBMISSIONS;
  }
};

export const saveStoredSubmissions = (submissions: HomeworkSubmissionItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(submissions));
  } catch (e) {
    console.error('Failed to save submissions:', e);
  }
};

// -----------------------------------------------------------------------------
// ATTENDANCE & INVOICES
// -----------------------------------------------------------------------------
export const loadStoredAttendance = (): AttendanceEntry[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(INITIAL_ATTENDANCE));
      return INITIAL_ATTENDANCE;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_ATTENDANCE;
  } catch {
    return INITIAL_ATTENDANCE;
  }
};

export const saveStoredAttendance = (att: AttendanceEntry[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(att));
  } catch (e) {
    console.error('Failed to save attendance:', e);
  }
};

export const loadStoredInvoices = (): InvoiceRecord[] => {
  try {
    // Clean up older legacy storage keys if present
    localStorage.removeItem('dlc_invoices_data_v3');
    localStorage.removeItem('dlc_invoices_data_v4');
    localStorage.removeItem('dlc_invoices_data_v5');
    localStorage.removeItem('dlc_invoices_data_v8');
    localStorage.removeItem('dlc_invoices_data_v9');
    localStorage.removeItem('dlc_invoices_data_v10');
    localStorage.removeItem('dlc_invoices_data_v11');
    localStorage.removeItem('dlc_invoices_data_v12');
    localStorage.removeItem('dlc_invoices_data_v13');
    localStorage.removeItem('dlc_invoices_data_v14');
    localStorage.removeItem('dlc_invoices_data_v15');

    const raw = localStorage.getItem(STORAGE_KEYS.INVOICES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(INITIAL_INVOICES));
      return INITIAL_INVOICES;
    }
    const parsed = JSON.parse(raw);
    const hasLegacy = Array.isArray(parsed) && parsed.some((p: InvoiceRecord) =>
      p.id === 'inv-emma-1' || p.id === 'inv-1' || p.id === 'inv-2' || p.id === 'inv-3' ||
      /DLC-INV-\d{6}$/.test(p.invoiceNumber)
    );
    if (hasLegacy || !Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(INITIAL_INVOICES));
      return INITIAL_INVOICES;
    }

    // Ensure all INITIAL_INVOICES are present
    const missingInvoices = INITIAL_INVOICES.filter(
      (init) => !parsed.some((p: InvoiceRecord) => p.id === init.id)
    );
    let invoiceList = missingInvoices.length > 0 ? [...parsed, ...missingInvoices] : parsed;

    // Normalization safeguard: ensure every invoice strictly has receiptNumber === invoiceNumber
    // and invoiceNumber formatted as DLC-INV-YYYY-MMNN
    const cleaned = invoiceList.map((inv: InvoiceRecord, idx: number) => {
      const bMonth = (inv.billingMonth || 'NOVEMBER 2026').toUpperCase();
      let invNum = inv.invoiceNumber;
      if (!invNum || /DLC-INV-\d{6}$/.test(invNum)) {
        const monthsMap: Record<string, string> = {
          JANUARY: '01', FEBRUARY: '02', MARCH: '03', APRIL: '04',
          MAY: '05', JUNE: '06', JULY: '07', AUGUST: '08',
          SEPTEMBER: '09', OCTOBER: '10', NOVEMBER: '11', DECEMBER: '12',
        };
        let m = '11';
        for (const [mName, mCode] of Object.entries(monthsMap)) {
          if (bMonth.includes(mName)) { m = mCode; break; }
        }
        let y = '2026';
        const yrMatch = bMonth.match(/\b(20\d\d)\b/);
        if (yrMatch) y = yrMatch[1];
        invNum = `DLC-INV-${y}-${m}${String(idx + 1).padStart(2, '0')}`;
      }

      let invItems = inv.items;
      let sTotal = inv.subtotalAmount;
      let tTotal = inv.totalAmount;
      const sName = (inv.studentName || '').toUpperCase();
      if (inv.studentId === 'std-onl-ara' || sName.includes('ARA MARJORIE')) {
        sTotal = 140.0;
        tTotal = 140.0;
        invItems = [
          {
            id: 'item-ara-1',
            title: 'ONLINE 1 TO 1 (RM70/HOUR) - BC & MATHS (2 SUBJECTS)',
            quantity: 2,
            unitPrice: 70.0,
            totalPrice: 140.0,
          },
        ];
      } else if (inv.studentId === 'std-onl-maryam' || sName.includes('MARYAM MEDINA')) {
        sTotal = 140.0;
        tTotal = 140.0;
        invItems = [
          {
            id: 'item-maryam-1',
            title: 'ONLINE 1 TO 1 (RM70/HOUR) - BC & BI (2 SUBJECTS)',
            quantity: 2,
            unitPrice: 70.0,
            totalPrice: 140.0,
          },
        ];
      } else if (inv.studentId === 'std-onl-logan' || sName.includes('LOGAN DAVID')) {
        sTotal = 200.0;
        tTotal = 200.0;
        invItems = (inv.items && inv.items.length > 0)
          ? inv.items.map((it) => ({
              ...it,
              unitPrice: 200.0,
              totalPrice: 200.0,
            }))
          : [
              {
                id: 'item-logan-1',
                title: '1-TO-1 ONLINE TUITION (RM50/HOUR)',
                quantity: 1,
                unitPrice: 200.0,
                totalPrice: 200.0,
              },
            ];
      }

      return {
        ...inv,
        items: invItems,
        subtotalAmount: sTotal,
        totalAmount: tTotal,
        billingMonth: bMonth,
        invoiceNumber: invNum,
        receiptNumber: invNum,
        referenceId: (inv.referenceId && inv.referenceId !== 'PENDING') ? inv.referenceId : invNum,
        notes: bMonth.includes('TUITION FEE') ? bMonth : `${bMonth} TUITION FEE`,
      };
    });

    localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(cleaned));
    return cleaned;
  } catch {
    return INITIAL_INVOICES;
  }
};

export const saveStoredInvoices = (invoices: InvoiceRecord[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(invoices));
  } catch (e) {
    console.error('Failed to save invoices:', e);
  }
};
