import type { User, UserRole } from '../types';
import { registerNewStudentProfile } from './storeService';

export interface StoredAccount {
  user: User;
  password: string;
  roleDescription: string;
  gradeOrSubject?: string;
  isPreSet?: boolean; // For teachers pre-set by admin
  createdAt?: string;
}

const STORAGE_KEY = 'dlc_system_accounts_v2';
const RESET_TOKENS_KEY = 'dlc_reset_tokens_v2';

// Official pre-configured credentials
const DEFAULT_ACCOUNTS: StoredAccount[] = [
  // Super Admin
  {
    user: {
      id: 'usr-admin-1',
      email: 'admin@dlc.edu.my',
      role: 'SUPER_ADMIN',
      firstName: 'Kuan Yew',
      lastName: 'Principal Lim (林校长)',
      phoneNumber: '+60 12-888 9900',
      preferredLang: 'zh-CN',
    },
    password: 'admin123',
    roleDescription: 'Super Admin • Full Financial & Operational Oversight',
    isPreSet: true,
  },
  // Pre-set Teachers by Admin
  {
    user: {
      id: 't-cindy',
      email: 'cindy.wong@dlc.edu.my',
      role: 'TUTOR',
      firstName: 'Cindy',
      lastName: 'Teacher Wong (黄老师)',
      phoneNumber: '+60 17-555 4321',
      preferredLang: 'en',
    },
    password: 'tutor123',
    roleDescription: 'Tutor • BC & Primary Mathematics',
    gradeOrSubject: 'BC / Primary',
    isPreSet: true,
  },
  {
    user: {
      id: 't-farah',
      email: 'farah.nadia@dlc.edu.my',
      role: 'TUTOR',
      firstName: 'Farah Nadia',
      lastName: 'Cikgu',
      phoneNumber: '+60 18-444 1122',
      preferredLang: 'ms',
    },
    password: 'tutor123',
    roleDescription: 'Tutor • Bahasa Melayu SPM',
    gradeOrSubject: 'BM / SPM',
    isPreSet: true,
  },
  {
    user: {
      id: 't-lily',
      email: 'lily.ong@dlc.edu.my',
      role: 'TUTOR',
      firstName: 'Lily',
      lastName: 'Teacher Ong (王老师)',
      phoneNumber: '+60 16-777 9876',
      preferredLang: 'zh-CN',
    },
    password: 'tutor123',
    roleDescription: 'Tutor • SJKC Mathematics Specialist',
    gradeOrSubject: 'Maths / SJKC',
    isPreSet: true,
  },
  {
    user: {
      id: 't-jennifer',
      email: 'jennifer.smith@dlc.edu.my',
      role: 'TUTOR',
      firstName: 'Jennifer',
      lastName: 'Teacher Smith',
      phoneNumber: '+60 12-333 4455',
      preferredLang: 'en',
    },
    password: 'tutor123',
    roleDescription: 'Tutor • Cambridge English (BI)',
    gradeOrSubject: 'English (BI)',
    isPreSet: true,
  },
  {
    user: {
      id: 't-david',
      email: 'david.tan@dlc.edu.my',
      role: 'TUTOR',
      firstName: 'David',
      lastName: 'Mr. Tan (陈老师)',
      phoneNumber: '+60 11-222 3344',
      preferredLang: 'en',
    },
    password: 'tutor123',
    roleDescription: 'Tutor • Science & Experiments Lab',
    gradeOrSubject: 'Science / Experiments',
    isPreSet: true,
  },
  {
    user: {
      id: 't-syafiq',
      email: 'sir.syafiq@dlc.edu.my',
      role: 'TUTOR',
      firstName: 'Syafiq',
      lastName: 'Sir Syafiq',
      phoneNumber: '+60 13-999 8877',
      preferredLang: 'ms',
    },
    password: 'tutor123',
    roleDescription: 'Tutor • SPM Chemistry & Add Maths',
    gradeOrSubject: 'Chemistry / Add Maths',
    isPreSet: true,
  },
  // Default Student (Xiaobai)
  {
    user: {
      id: 'usr-student-xiaobai',
      email: 'haowhao0725@gmail.com',
      role: 'STUDENT',
      firstName: 'xiaobai',
      lastName: '',
      phoneNumber: '+60 19-882 1234',
      preferredLang: 'zh-CN',
    },
    password: 'student123',
    roleDescription: 'Student • Primary 6 SJKC',
    gradeOrSubject: 'Primary 6',
    isPreSet: false,
  },
  {
    user: {
      id: 'usr-student-1',
      email: 'xiaobai@dlc.edu.my',
      role: 'STUDENT',
      firstName: 'xiaobai',
      lastName: '',
      phoneNumber: '+60 19-882 1234',
      preferredLang: 'zh-CN',
    },
    password: 'student123',
    roleDescription: 'Student • Primary 6 SJKC',
    gradeOrSubject: 'Primary 6',
    isPreSet: false,
  },
];

export const getStoredAccounts = (): StoredAccount[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ACCOUNTS));
      return DEFAULT_ACCOUNTS;
    }
    const parsed: StoredAccount[] = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ACCOUNTS));
      return DEFAULT_ACCOUNTS;
    }

    // Merge in any missing defaults (e.g. newly added haowhao0725@gmail.com)
    let updated = false;
    DEFAULT_ACCOUNTS.forEach((def) => {
      const exists = parsed.some(
        (p) => p.user.email.toLowerCase() === def.user.email.toLowerCase()
      );
      if (!exists) {
        parsed.push(def);
        updated = true;
      }
    });

    if (updated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    }

    return parsed;
  } catch {
    return DEFAULT_ACCOUNTS;
  }
};

const saveAccounts = (accounts: StoredAccount[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
  } catch (e) {
    console.error('Failed to save accounts to localStorage:', e);
  }
};

/**
 * Smart Authentication: Authenticates any user by email + password
 * Automatically discovers role: STUDENT, TUTOR, or SUPER_ADMIN
 */
export const authenticateUser = (
  email: string,
  password: string
): { success: boolean; user?: User; error?: string } => {
  const cleanEmail = email.trim().toLowerCase();
  const accounts = getStoredAccounts();

  const found = accounts.find(
    (acc) => acc.user.email.toLowerCase() === cleanEmail && acc.password === password
  );

  if (found) {
    return { success: true, user: found.user };
  }

  // Check if account exists with wrong password
  const emailExists = accounts.some(
    (acc) => acc.user.email.toLowerCase() === cleanEmail
  );

  if (emailExists) {
    return { success: false, error: 'Incorrect password. Click "Forgot password?" if you need to reset it.' };
  }

  return {
    success: false,
    error: 'Account not found. For students, please click "Create Student Account". For teachers, credentials are pre-set by DLC Administration.',
  };
};

/**
 * Student Self-Registration (Strictly for Students only)
 * Admins and Teachers CANNOT sign up publicly
 */
export interface StudentRegistrationData {
  fullName: string;
  email: string;
  phoneNumber: string;
  gradeLevel: string;
  password: string;
}

export const registerStudentAccount = (
  data: StudentRegistrationData
): { success: boolean; user?: User; error?: string } => {
  const cleanEmail = data.email.trim().toLowerCase();
  const accounts = getStoredAccounts();

  // Guard against teacher/admin domain spoofing or unauthorized registration
  if (
    cleanEmail.includes('admin') ||
    cleanEmail.includes('principal') ||
    cleanEmail.includes('tutor') ||
    cleanEmail.includes('teacher')
  ) {
    return {
      success: false,
      error: 'Teacher & Admin accounts cannot be created here. Teacher accounts must be pre-set by DLC Administration.',
    };
  }

  // Check duplicate email
  const existing = accounts.find(
    (acc) => acc.user.email.toLowerCase() === cleanEmail
  );
  if (existing) {
    return {
      success: false,
      error: 'An account with this email address already exists. Please sign in or reset your password.',
    };
  }

  // Build names
  const nameParts = data.fullName.trim().split(' ');
  const firstName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : data.fullName.trim();
  const lastName = nameParts.length > 1 ? nameParts[0] : '';

  const newUser: User = {
    id: `usr-student-${Date.now()}`,
    email: cleanEmail,
    role: 'STUDENT',
    firstName,
    lastName,
    phoneNumber: data.phoneNumber.trim(),
    preferredLang: 'en',
  };

  const newAccount: StoredAccount = {
    user: newUser,
    password: data.password,
    roleDescription: `Student • ${data.gradeLevel || 'Standard Student'}`,
    gradeOrSubject: data.gradeLevel,
    isPreSet: false,
    createdAt: new Date().toISOString(),
  };

  accounts.push(newAccount);
  saveAccounts(accounts);

  // Automatically create a StudentProfile so Admin sees new student in CRM records immediately!
  try {
    registerNewStudentProfile({
      userId: newUser.id,
      fullName: data.fullName,
      email: cleanEmail,
      phoneNumber: data.phoneNumber,
      gradeLevel: data.gradeLevel,
    });
  } catch (err) {
    console.error('Failed to create student profile:', err);
  }

  return { success: true, user: newUser };
};

/**
 * Forgot Password & Email Verification
 */
interface ResetToken {
  email: string;
  code: string;
  expiresAt: number;
}

export const requestPasswordReset = (
  email: string
): { success: boolean; code?: string; error?: string } => {
  const cleanEmail = email.trim().toLowerCase();
  const accounts = getStoredAccounts();

  const userAccount = accounts.find(
    (acc) => acc.user.email.toLowerCase() === cleanEmail
  );

  if (!userAccount) {
    return {
      success: false,
      error: 'No registered DLC account found with this email. Please check your spelling.',
    };
  }

  // Generate a realistic 6-digit verification code
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const token: ResetToken = {
    email: cleanEmail,
    code,
    expiresAt: Date.now() + 15 * 60 * 1000, // 15 mins expiry
  };

  try {
    sessionStorage.setItem(RESET_TOKENS_KEY, JSON.stringify(token));
  } catch (e) {
    console.error(e);
  }

  return { success: true, code };
};

export const verifyResetCode = (
  email: string,
  enteredCode: string
): { success: boolean; error?: string } => {
  try {
    const raw = sessionStorage.getItem(RESET_TOKENS_KEY);
    if (!raw) return { success: false, error: 'Reset session expired. Please request a new code.' };
    const token: ResetToken = JSON.parse(raw);

    if (token.email !== email.trim().toLowerCase()) {
      return { success: false, error: 'Verification email mismatch. Please restart reset flow.' };
    }
    if (Date.now() > token.expiresAt) {
      return { success: false, error: 'Verification code expired (15-min limit). Please request a new code.' };
    }
    if (token.code !== enteredCode.trim()) {
      return { success: false, error: 'Invalid 6-digit code. Please enter the exact code sent to your email.' };
    }

    return { success: true };
  } catch {
    return { success: false, error: 'Unable to verify code. Please try again.' };
  }
};

export const completePasswordReset = (
  email: string,
  newPassword: string
): { success: boolean; error?: string } => {
  const cleanEmail = email.trim().toLowerCase();
  const accounts = getStoredAccounts();
  const index = accounts.findIndex(
    (acc) => acc.user.email.toLowerCase() === cleanEmail
  );

  if (index === -1) {
    return { success: false, error: 'Account not found.' };
  }

  accounts[index].password = newPassword;
  saveAccounts(accounts);

  // Clear token
  try {
    sessionStorage.removeItem(RESET_TOKENS_KEY);
  } catch {
    // ignore
  }

  return { success: true };
};

/**
 * Admin Management: Get & Update Teacher Pre-set Credentials
 */
export const getAdminTeacherCredentials = (): StoredAccount[] => {
  const accounts = getStoredAccounts();
  return accounts.filter((acc) => acc.user.role === 'TUTOR');
};

export const updateTeacherPresetCredential = (
  userId: string,
  updates: { email?: string; password?: string; name?: string; subject?: string }
): boolean => {
  const accounts = getStoredAccounts();
  const index = accounts.findIndex((acc) => acc.user.id === userId);
  if (index === -1) return false;

  if (updates.email) {
    accounts[index].user.email = updates.email.trim();
  }
  if (updates.password) {
    accounts[index].password = updates.password;
  }
  if (updates.name) {
    accounts[index].user.lastName = updates.name.trim();
  }
  if (updates.subject) {
    accounts[index].gradeOrSubject = updates.subject;
    accounts[index].roleDescription = `Tutor • ${updates.subject}`;
  }

  saveAccounts(accounts);
  return true;
};

export const createTeacherPresetByAdmin = (teacher: {
  fullName: string;
  email: string;
  password: string;
  subject: string;
  phone?: string;
}): { success: boolean; account?: StoredAccount; error?: string } => {
  const cleanEmail = teacher.email.trim().toLowerCase();
  const accounts = getStoredAccounts();

  if (accounts.some((a) => a.user.email.toLowerCase() === cleanEmail)) {
    return { success: false, error: 'An account with this email already exists.' };
  }

  const newAccount: StoredAccount = {
    user: {
      id: `t-${Date.now()}`,
      email: cleanEmail,
      role: 'TUTOR',
      firstName: '',
      lastName: teacher.fullName.trim(),
      phoneNumber: teacher.phone || '+60 12-000 0000',
      preferredLang: 'en',
    },
    password: teacher.password,
    roleDescription: `Tutor • ${teacher.subject}`,
    gradeOrSubject: teacher.subject,
    isPreSet: true,
    createdAt: new Date().toISOString(),
  };

  accounts.push(newAccount);
  saveAccounts(accounts);
  return { success: true, account: newAccount };
};
