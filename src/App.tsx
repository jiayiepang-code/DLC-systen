import React, { useState, useEffect } from 'react';
import { I18nProvider, useI18n } from './i18n/I18nContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { LoginPage } from './components/auth/LoginPage';
import { DashboardModule } from './components/dashboard/DashboardModule';
import { HomeworkModule } from './components/homework/HomeworkModule';
import { AttendanceModule } from './components/attendance/AttendanceModule';
import { StudentCRMModule } from './components/crm/StudentCRMModule';
import { TimetableModule } from './components/timetable/TimetableModule';
import { BillingModule } from './components/billing/BillingModule';
import { MaterialsModule } from './components/lms/MaterialsModule';
import {
  INITIAL_STUDENTS,
  INITIAL_CLASSES,
  INITIAL_ATTENDANCE,
  INITIAL_INVOICES,
  INITIAL_MATERIALS,
  INITIAL_ASSIGNMENTS,
  INITIAL_SUBMISSIONS,
  DEMO_ACCOUNTS,
} from './data/mockData';
import {
  loadStoredStudents,
  saveStoredStudents,
  loadStoredClasses,
  saveStoredClasses,
  loadStoredAttendance,
  saveStoredAttendance,
  loadStoredInvoices,
  saveStoredInvoices,
  loadStoredMaterials,
  saveStoredMaterials,
  loadStoredAssignments,
  saveStoredAssignments,
  loadStoredSubmissions,
  saveStoredSubmissions,
} from './services/storeService';
import { dbSync } from './services/dbSyncService';
import type {
  User,
  UserRole,
  StudentProfile,
  ClassItem,
  AttendanceEntry,
  InvoiceRecord,
  MaterialItem,
  AssignmentItem,
  HomeworkSubmissionItem,
} from './types';

import { StudentCalendarView } from './components/student/StudentCalendarView';
import { StudentClassesView } from './components/student/StudentClassesView';
import { StudentHomeworkView } from './components/student/StudentHomeworkView';
import { StudentReplaysView } from './components/student/StudentReplaysView';
import { StudentGameCenterView } from './components/student/StudentGameCenterView';
import { StudentMarketplaceView } from './components/student/StudentMarketplaceView';
import { StudentDiscussionView } from './components/student/StudentDiscussionView';
import { StudentMessengerView } from './components/student/StudentMessengerView';
import { ShieldAlert } from 'lucide-react';

const AUTH_STORAGE_KEY = 'dlc_active_user';

const ROLE_ALLOWED_MODULES: Record<UserRole, string[]> = {
  SUPER_ADMIN: ['dashboard', 'crm', 'attendance', 'timetable', 'billing', 'materials', 'homework', 'discussion', 'messenger'],
  TUTOR: ['dashboard', 'homework', 'materials', 'attendance', 'timetable', 'discussion', 'messenger'],
  STUDENT: [
    'dashboard',
    'calendar',
    'gamecenter',
    'marketplace',
    'classes',
    'homework',
    'materials',
    'replays',
    'discussion',
    'messenger',
    'timetable',
    'billing',
  ],
  PARENT: ['dashboard', 'materials', 'timetable', 'billing'],
};

const MainApplication: React.FC = () => {
  const { t } = useI18n();

  // Authentication State
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // fallback
    }
    // If no active session saved, direct to Smart Login portal
    return null;
  });

  // Active Role is strictly locked to the authenticated user's role (Strict RBAC)
  const currentRole: UserRole = currentUser ? currentUser.role : 'SUPER_ADMIN';

  // Active Navigation Module
  const [currentModule, setCurrentModule] = useState<string>('dashboard');
  const [crmSubView, setCrmSubView] = useState<'directory' | 'sheets_sync' | 'parent_contacts' | 'registration'>('directory');

  // Core Reactive Data Store with LocalStorage Persistence
  const [students, setStudents] = useState<StudentProfile[]>(() => loadStoredStudents());
  const [classes, setClasses] = useState<ClassItem[]>(() => loadStoredClasses());
  const [attendance, setAttendance] = useState<AttendanceEntry[]>(() => loadStoredAttendance());
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(() => loadStoredInvoices());
  const [materials, setMaterials] = useState<MaterialItem[]>(() => loadStoredMaterials());
  const [assignments, setAssignments] = useState<AssignmentItem[]>(() => loadStoredAssignments());
  const [submissions, setSubmissions] = useState<HomeworkSubmissionItem[]>(() => loadStoredSubmissions());

  // Initial sync with Supabase cloud database
  useEffect(() => {
    let isMounted = true;
    const fetchCloudData = async () => {
      try {
        const cloudStudents = await dbSync.fetchStudents();
        if (isMounted && cloudStudents && cloudStudents.length > 0) {
          setStudents(cloudStudents);
        } else if (students.length > 0) {
          dbSync.saveStudents(students);
        }

        const cloudClasses = await dbSync.fetchClasses();
        if (isMounted && cloudClasses && cloudClasses.length > 0) {
          setClasses(cloudClasses);
        } else if (classes.length > 0) {
          dbSync.saveClasses(classes);
        }

        const cloudInvoices = await dbSync.fetchInvoices();
        if (isMounted && cloudInvoices && cloudInvoices.length > 0) {
          setInvoices(cloudInvoices);
        } else if (invoices.length > 0) {
          dbSync.saveInvoices(invoices);
        }
      } catch (err) {
        console.warn('Initial Supabase sync notice:', err);
      }
    };

    fetchCloudData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Automatically persist reactive store updates to LocalStorage and Supabase Cloud
  useEffect(() => {
    saveStoredStudents(students);
    dbSync.saveStudents(students);
  }, [students]);

  useEffect(() => {
    saveStoredClasses(classes);
    dbSync.saveClasses(classes);
  }, [classes]);

  useEffect(() => {
    saveStoredMaterials(materials);
  }, [materials]);

  useEffect(() => {
    saveStoredAssignments(assignments);
  }, [assignments]);

  useEffect(() => {
    saveStoredSubmissions(submissions);
  }, [submissions]);

  useEffect(() => {
    saveStoredInvoices(invoices);
    dbSync.saveInvoices(invoices);
  }, [invoices]);

  useEffect(() => {
    saveStoredAttendance(attendance);
  }, [attendance]);

  // Compute student-specific profile and enrolled classes for isolation
  const currentStudentProfile =
    students.find(
      (s) =>
        s.userId === currentUser?.id ||
        s.user.id === currentUser?.id ||
        s.user.email.toLowerCase() === currentUser?.email?.toLowerCase()
    ) || null;

  const studentEnrolledClasses = classes.filter((c) =>
    currentStudentProfile?.enrolledClasses?.includes(c.id)
  );

  // Student Messenger Context
  const [messengerTopic, setMessengerTopic] = useState<string | undefined>();
  const [messengerTeacher, setMessengerTeacher] = useState<string | undefined>();

  // Guard: Automatically redirect to dashboard if an unauthorized module is active
  useEffect(() => {
    const allowed = ROLE_ALLOWED_MODULES[currentRole] || [];
    if (!allowed.includes(currentModule)) {
      setCurrentModule('dashboard');
    }
  }, [currentRole, currentModule]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setCurrentModule('dashboard');
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentModule('dashboard');
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (e) {
      console.error(e);
    }
  };

  const handleNavigate = (targetModule: string) => {
    const allowed = ROLE_ALLOWED_MODULES[currentRole] || [];
    if (allowed.includes(targetModule)) {
      setCurrentModule(targetModule);
    } else {
      setCurrentModule('dashboard');
    }
  };

  const handleAddSubmission = (newSub: HomeworkSubmissionItem) => {
    setSubmissions((prev) => [newSub, ...prev]);
  };

  const handleUpdateSubmission = (updated: HomeworkSubmissionItem) => {
    setSubmissions((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    );
  };

  const handleAddMaterial = (newMat: MaterialItem) => {
    setMaterials((prev) => [newMat, ...prev]);
  };

  const handleAddStudent = (newStudent: StudentProfile) => {
    setStudents((prev) => [newStudent, ...prev]);
  };

  const handleUpdateStudent = (updated: StudentProfile) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    );
  };

  const handleDeleteStudent = (studentId: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
  };

  const handleSyncGoogleSheetStudents = (syncedStudents: StudentProfile[]) => {
    setStudents((prev) => {
      // 1. Preserve Mr. Hao / Xiaobai
      const xiaobai = prev.filter(
        (s) =>
          s.user.email.toLowerCase() === 'haowhao0725@gmail.com' ||
          s.user.firstName.toLowerCase() === 'xiaobai'
      );

      // 2. Preserve ALL Online Students (Ara Marjorie, Maryam Medina, Logan David Utz, etc.)
      const onlineFromPrev = prev.filter((s) => {
        const mode = s.tuitionMode;
        const name = `${s.user.firstName} ${s.user.lastName}`.toLowerCase();
        return (
          mode === 'ONLINE' ||
          name.includes('ara marjorie') ||
          name.includes('maryam medina') ||
          name.includes('logan david') ||
          ['std-onl-ara', 'std-onl-maryam', 'std-onl-logan'].includes(s.id)
        );
      });

      // 3. Fallback online from INITIAL_STUDENTS to guarantee they are never lost
      const initialOnline = INITIAL_STUDENTS.filter((s) =>
        ['std-onl-ara', 'std-onl-maryam', 'std-onl-logan'].includes(s.id)
      );

      const mergedOnline = [...onlineFromPrev];
      for (const onl of initialOnline) {
        if (
          !mergedOnline.some(
            (s) =>
              s.id === onl.id ||
              s.user.firstName.trim().toLowerCase() === onl.user.firstName.trim().toLowerCase()
          )
        ) {
          mergedOnline.push({ ...onl, studentCode: '-', idCardNo: '-', tuitionMode: 'ONLINE' });
        }
      }

      // 4. Merge any newly synced online students from the Online Google Sheet
      const onlineFromSync = syncedStudents.filter((s) => s.tuitionMode === 'ONLINE');
      for (const onlSync of onlineFromSync) {
        const key = onlSync.user.firstName.trim().toLowerCase();
        const existingIdx = mergedOnline.findIndex(
          (m) => m.user.firstName.trim().toLowerCase() === key
        );
        if (existingIdx >= 0) {
          mergedOnline[existingIdx] = {
            ...mergedOnline[existingIdx],
            ...onlSync,
            studentCode: '-',
            tuitionMode: 'ONLINE',
          };
        } else {
          mergedOnline.push({ ...onlSync, studentCode: '-', tuitionMode: 'ONLINE' });
        }
      }

      // 5. Merge synced physical students from the Physical Google Sheet
      const physicalSynced = syncedStudents.filter((s) => s.tuitionMode !== 'ONLINE');
      const uniquePhysicalStudents: StudentProfile[] = [];
      const seenNames = new Set<string>();
      physicalSynced.forEach((st) => {
        const key = st.user.firstName.trim().toLowerCase();
        if (!seenNames.has(key)) {
          seenNames.add(key);
          uniquePhysicalStudents.push(st);
        }
      });

      return [...xiaobai, ...mergedOnline, ...uniquePhysicalStudents];
    });
  };

  const handleMarkInvoicePaid = (invoiceId: string) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              status: 'PAID',
              paidAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
              receiptNumber: `DLC-RCP-${Date.now().toString().slice(-6)}`,
            }
          : inv
      )
    );
  };

  const handleAddInvoice = (newInv: InvoiceRecord) => {
    setInvoices((prev) => [newInv, ...prev]);
  };

  const handleBatchAddInvoices = (newInvs: InvoiceRecord[]) => {
    setInvoices((prev) => [...newInvs, ...prev]);
  };

  const handleUpdateInvoice = (updated: InvoiceRecord) => {
    setInvoices((prev) => prev.map((inv) => (inv.id === updated.id ? updated : inv)));
  };

  const handleDeleteInvoice = (invoiceId: string) => {
    setInvoices((prev) => prev.filter((inv) => inv.id !== invoiceId));
  };

  const handleAddClass = (newCls: ClassItem) => {
    setClasses((prev) => [...prev, newCls]);
  };

  const handleUpdateClass = (updated: ClassItem) => {
    setClasses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };

  const handleDeleteClass = (classId: string) => {
    setClasses((prev) => prev.filter((c) => c.id !== classId));
  };

  const handleAddAssignment = (newAsg: AssignmentItem) => {
    setAssignments((prev) => [newAsg, ...prev]);
  };

  const pendingGradingCount = submissions.filter((s) => s.status === 'SUBMITTED').length;

  // Mobile navigation pills filtered by role
  const getMobileNavPills = () => {
    if (currentRole === 'TUTOR') {
      return [
        { id: 'dashboard', label: 'Tutor Desk' },
        { id: 'homework', label: 'Grade Homework' },
        { id: 'materials', label: 'Class Materials' },
        { id: 'attendance', label: 'Attendance' },
        { id: 'timetable', label: 'My Schedule' },
      ];
    }
    if (currentRole === 'STUDENT') {
      return [
        { id: 'dashboard', label: 'Student Portal' },
        { id: 'discussion', label: 'Discussion' },
        { id: 'messenger', label: 'Messenger' },
        { id: 'homework', label: 'My Homework' },
        { id: 'materials', label: 'Class Materials' },
        { id: 'timetable', label: 'My Classes' },
        { id: 'billing', label: 'Billing Receipts' },
      ];
    }
    return [
      { id: 'dashboard', label: t.nav.dashboard },
      { id: 'attendance', label: t.nav.attendance },
      { id: 'crm', label: t.nav.studentsCRM },
      { id: 'timetable', label: t.nav.timetable },
      { id: 'billing', label: t.nav.billing },
      { id: 'materials', label: t.nav.materials },
      { id: 'homework', label: t.nav.homework },
    ];
  };

  // If not logged in, render the dedicated LoginPage
  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      {/* Top Navigation with locked Portal indicator, Language Switcher & User Profile */}
      <Navbar
        currentRole={currentRole}
        currentUser={currentUser}
        onLogout={handleLogout}
        onSwitchUser={handleLogin}
      />

      {/* Main Body Layout: Sidebar + Active Module Content */}
      <div className="flex-1 flex w-full">
        <Sidebar
          currentModule={currentModule}
          onSelectModule={handleNavigate}
          currentRole={currentRole}
          currentUser={currentUser}
          pendingGradingCount={pendingGradingCount}
          crmSubView={crmSubView}
          onSelectCrmSubView={(sub) => {
            setCrmSubView(sub);
            setCurrentModule('crm');
          }}
        />

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {/* Mobile Navigation Pills */}
          <div className="md:hidden flex overflow-x-auto gap-2 pb-3 mb-4 scrollbar-none">
            {getMobileNavPills().map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  currentModule === item.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-slate-600 border border-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* RBAC Route Guard: Block Disallowed Modules */}
          {!(ROLE_ALLOWED_MODULES[currentRole] || []).includes(currentModule) ? (
            <div className="bg-white rounded-3xl p-8 max-w-lg mx-auto my-12 text-center shadow-lg border border-rose-200 space-y-4 animate-in fade-in zoom-in-95">
              <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Access Restricted
              </h2>
              <p className="text-slate-600 text-xs leading-relaxed">
                You are currently logged in under{' '}
                <strong className="text-slate-900">
                  {currentRole === 'TUTOR' ? 'Teacher Portal' : currentRole === 'STUDENT' ? 'Student Portal' : 'Admin Portal'}
                </strong>{' '}
                as <em>{currentUser.firstName} {currentUser.lastName}</em> ({currentUser.email}).
                Your role does not have authorization to access the requested module.
              </p>
              <button
                onClick={() => setCurrentModule('dashboard')}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition"
              >
                Return to {currentRole === 'TUTOR' ? 'Teacher Desk' : currentRole === 'STUDENT' ? 'Student Hub' : 'Admin Dashboard'}
              </button>
            </div>
          ) : (
            <>
              {/* Module Router View */}
              {currentModule === 'dashboard' && (
                 <DashboardModule
                  currentRole={currentRole}
                  currentUser={currentUser}
                  students={students}
                  classes={currentRole === 'STUDENT' ? studentEnrolledClasses : classes}
                  submissions={submissions}
                  materials={materials}
                  invoices={invoices}
                  onNavigate={handleNavigate}
                />
              )}

              {/* Student Dedicated Calendar View */}
              {currentModule === 'calendar' && (
                <StudentCalendarView
                  classes={studentEnrolledClasses}
                  onNavigate={handleNavigate}
                />
              )}

              {/* Student Dedicated My Classes View */}
              {currentModule === 'classes' && (
                <StudentClassesView
                  currentUser={currentUser}
                  studentProfile={currentStudentProfile}
                  classes={studentEnrolledClasses}
                  materials={materials}
                  submissions={submissions}
                  onNavigate={handleNavigate}
                />
              )}

              {/* Student Dedicated Replays View */}
              {currentModule === 'replays' && (
                <StudentReplaysView
                  classes={studentEnrolledClasses}
                  onNavigate={handleNavigate}
                />
              )}

              {/* Student Game Center */}
              {currentModule === 'gamecenter' && (
                <StudentGameCenterView />
              )}

              {/* Student Marketplace */}
              {currentModule === 'marketplace' && (
                <StudentMarketplaceView />
              )}

              {/* Student Discussion Forum */}
              {currentModule === 'discussion' && (
                <StudentDiscussionView
                  onOpenMessenger={(topic, teacher) => {
                    setMessengerTopic(topic);
                    setMessengerTeacher(teacher);
                    setCurrentModule('messenger');
                  }}
                />
              )}

              {/* Student Private Messenger Support */}
              {currentModule === 'messenger' && (
                <StudentMessengerView
                  initialTopicTitle={messengerTopic}
                  initialTeacherName={messengerTeacher}
                  onClose={() => setCurrentModule('discussion')}
                />
              )}

              {/* Homework View */}
              {currentModule === 'homework' && (
                currentRole === 'STUDENT' ? (
                  <StudentHomeworkView
                    currentUser={currentUser}
                    studentProfile={currentStudentProfile}
                    assignments={assignments}
                    submissions={submissions}
                    onAddSubmission={handleAddSubmission}
                    onUpdateSubmission={handleUpdateSubmission}
                  />
                ) : (
                  <HomeworkModule
                    currentRole={currentRole}
                    assignments={assignments}
                    submissions={submissions}
                    classes={classes}
                    onAddAssignment={handleAddAssignment}
                    onAddSubmission={handleAddSubmission}
                    onUpdateSubmission={handleUpdateSubmission}
                  />
                )
              )}

              {currentModule === 'attendance' && currentRole !== 'STUDENT' && (
                <AttendanceModule
                  classes={classes}
                  students={students}
                  initialAttendance={attendance}
                />
              )}

              {currentModule === 'crm' && currentRole === 'SUPER_ADMIN' && (
                <StudentCRMModule
                  currentRole={currentRole}
                  students={students}
                  classes={classes}
                  invoices={invoices}
                  onAddStudent={handleAddStudent}
                  onUpdateStudent={handleUpdateStudent}
                  onDeleteStudent={handleDeleteStudent}
                  onSyncStudents={handleSyncGoogleSheetStudents}
                  onAddClass={handleAddClass}
                  onUpdateClass={handleUpdateClass}
                  onNavigateToBilling={(_stdId) => setCurrentModule('billing')}
                  activeSubView={crmSubView}
                  onSubViewChange={setCrmSubView}
                />
              )}

              {currentModule === 'timetable' && (
                <TimetableModule
                  currentRole={currentRole}
                  classes={classes}
                  students={students}
                  onAddClass={handleAddClass}
                  onUpdateClass={handleUpdateClass}
                  onDeleteClass={handleDeleteClass}
                  onUpdateStudent={handleUpdateStudent}
                  onTakeAttendance={(_clsId) => {
                    if (currentRole !== 'STUDENT') {
                      setCurrentModule('attendance');
                    }
                  }}
                />
              )}

              {currentModule === 'billing' && currentRole !== 'TUTOR' && (
                <BillingModule
                  currentRole={currentRole}
                  invoices={invoices}
                  students={students}
                  onAddInvoice={handleAddInvoice}
                  onBatchAddInvoices={handleBatchAddInvoices}
                  onUpdateInvoice={handleUpdateInvoice}
                  onDeleteInvoice={handleDeleteInvoice}
                  onMarkPaid={handleMarkInvoicePaid}
                />
              )}

              {currentModule === 'materials' && (
                <MaterialsModule
                  currentRole={currentRole}
                  materials={materials}
                  classes={classes}
                  students={students}
                  studentProfile={currentStudentProfile}
                  onAddMaterial={handleAddMaterial}
                  onNavigateHomework={() => handleNavigate('homework')}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <I18nProvider>
      <MainApplication />
    </I18nProvider>
  );
}
