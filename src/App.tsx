import { getAuthenticatedUser } from './services/authService';
import { supabase } from './services/supabaseClient';
import React, { useState, useEffect } from 'react';
import { I18nProvider, useI18n } from './i18n/I18nContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { LoginPage } from './components/auth/LoginPage';
import { DashboardModule } from './components/management/Dashboard';
import { Students } from './components/management/Students';
import './components/management/management.css';
import { HomeworkModule } from './components/homework/HomeworkModule';
import { AttendanceModule } from './components/attendance/AttendanceModule';
import { StudentCRMModule } from './components/crm/StudentCRMModule';
import { TimetableModule } from './components/management/Schedule';
import { BillingModule } from './components/management/Billing';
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
  deduplicateStudents,
  ensureXiaobaiStudent,
  isOnlineStudentName,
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
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  useEffect(() => {
    let active = true;
    getAuthenticatedUser().then(user => { if (active) setCurrentUser(user); }).catch(() => { if (active) setCurrentUser(null); }).finally(() => { if (active) setAuthReady(true); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') { setCurrentUser(null); setStudents([]); setClasses([]); setInvoices([]); }
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  // Active Role is strictly locked to the authenticated user's role (Strict RBAC)
  const currentRole: UserRole = currentUser ? currentUser.role : 'SUPER_ADMIN';

  // Active Navigation Module
  const [billingStudentId, setBillingStudentId] = useState<string | undefined>();
  const [savingCount, setSavingCount] = useState(0);
  const [currentModule, setCurrentModule] = useState<string>('dashboard');
  const [crmSubView, setCrmSubView] = useState<'directory' | 'sheets_sync' | 'registration'>('directory');

  // Core Reactive Data Store with LocalStorage Persistence
  const [students, setStudents] = useState<StudentProfile[]>(() => []);
  const [classes, setClasses] = useState<ClassItem[]>(() => []);
  const [attendance, setAttendance] = useState<AttendanceEntry[]>(() => loadStoredAttendance());
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(() => []);
  const [materials, setMaterials] = useState<MaterialItem[]>(() => loadStoredMaterials());
  const [assignments, setAssignments] = useState<AssignmentItem[]>(() => loadStoredAssignments());
  const [submissions, setSubmissions] = useState<HomeworkSubmissionItem[]>(() => loadStoredSubmissions());

  const [syncError, setSyncError] = useState<string | null>(null);
  const [dataReady, setDataReady] = useState(false);
  useEffect(() => {
    setDataReady(false);
    if (!currentUser) return;
    let active = true;
    Promise.all([dbSync.fetchStudents(), dbSync.fetchClasses(), dbSync.fetchInvoices()]).then(([ss, cc, ii]) => {
      if (!active) return;
      if (ss === null || cc === null || ii === null) { setSyncError('Cloud data could not be loaded. Reload after checking your connection and database setup.'); return; }
      setStudents(ss); setClasses(cc); setInvoices(ii); setSyncError(null); setDataReady(true);
    });
    return () => { active = false; };
  }, [currentUser?.id]);
  const mutate = async (task: () => Promise<boolean>, refresh: () => Promise<void>) => {
    if (!dataReady || currentRole !== 'SUPER_ADMIN') throw new Error('Admin access and loaded cloud records are required.');
    setSavingCount(count => count + 1);
    try {
      if (!await task()) throw new Error('Cloud save failed. Check the connection and updated database setup, then try again.');
      await refresh();
      setSyncError(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Cloud change failed.';
      setSyncError(message);
      throw new Error(message);
    } finally { setSavingCount(count => count - 1); }
  };
  const refreshStudents = async () => { const rows = await dbSync.fetchStudents(); if (!rows) throw new Error('Saved data could not be reloaded. Retry or reload the page.'); setStudents(rows); };
  const refreshClasses = async () => { const rows = await dbSync.fetchClasses(); if (!rows) throw new Error('Saved classes could not be reloaded.'); setClasses(rows); };
  const refreshInvoices = async () => { const rows = await dbSync.fetchInvoices(); if (!rows) throw new Error('Saved invoices could not be reloaded.'); setInvoices(rows); };
  useEffect(() => { if (currentUser) saveStoredAttendance(attendance); }, [attendance]);
  useEffect(() => { if (currentUser) saveStoredMaterials(materials); }, [materials]);
  useEffect(() => { if (currentUser) saveStoredAssignments(assignments); }, [assignments]);
  useEffect(() => { if (currentUser) saveStoredSubmissions(submissions); }, [submissions]);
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

  };

  const handleLogout = () => {
    void supabase.auth.signOut();
    setStudents([]); setClasses([]); setInvoices([]);
    setCurrentUser(null);
    setCurrentModule('dashboard');
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (e) {
      console.error(e);
    }
  };

  const handleNavigate = (targetModule: string) => {
    if (targetModule === 'billing') setBillingStudentId(undefined);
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

  const handleAddStudent = async (student: StudentProfile) => { await mutate(() => dbSync.saveStudents([student]), refreshStudents); };
  const handleUpdateStudent = async (student: StudentProfile) => { await mutate(() => dbSync.saveStudents([student]), refreshStudents); };
  const handleDeleteStudent = async (id: string) => { await mutate(() => dbSync.deleteRecord('students', id), async () => { await refreshStudents(); await refreshClasses(); }); };
  const handleSyncGoogleSheetStudents = async (rows: StudentProfile[]) => { await mutate(() => dbSync.saveStudents(rows), refreshStudents); };
  const handleMarkInvoicePaid = async (id: string) => { const item = invoices.find(row => row.id === id); if (item) await mutate(() => dbSync.saveInvoices([{ ...item, status: 'PAID', paidAt: new Date().toISOString() }]), refreshInvoices); };
  const handleAddInvoice = async (item: InvoiceRecord) => { await mutate(() => dbSync.saveInvoices([item]), refreshInvoices); };
  const handleBatchAddInvoices = async (rows: InvoiceRecord[]) => { await mutate(() => dbSync.saveInvoices(rows), refreshInvoices); };
  const handleUpdateInvoice = async (item: InvoiceRecord) => { await mutate(() => dbSync.saveInvoices([item]), refreshInvoices); };
  const handleDeleteInvoice = async (id: string) => { await mutate(() => dbSync.deleteRecord('invoices', id), refreshInvoices); };
  const handleAddClass = async (item: ClassItem) => { await mutate(() => dbSync.saveClasses([item]), refreshClasses); };
  const handleUpdateClass = async (item: ClassItem) => { await mutate(() => dbSync.saveClasses([item]), refreshClasses); };
  const handleDeleteClass = async (id: string) => { await mutate(() => dbSync.deleteRecord('classes', id), async () => { await refreshClasses(); await refreshStudents(); }); };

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
  if (!authReady) return <div className="p-8">Checking your session…</div>;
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
          {savingCount > 0 && <div role="status" className="p-3 mb-4 bg-slate-100 text-slate-800">Saving changes…</div>}
          {syncError && <div role="alert" className="p-4 mb-4 bg-red-50 text-red-800">{syncError}</div>}
          {!dataReady && !syncError && <p>Loading cloud records…</p>}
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

              {currentModule === 'crm' && currentRole === 'SUPER_ADMIN' && crmSubView !== 'sheets_sync' && (<Students students={students} classes={classes} invoices={invoices} onAddStudent={handleAddStudent} onUpdateStudent={handleUpdateStudent} onDeleteStudent={handleDeleteStudent} onNavigateToBilling={id => { setBillingStudentId(id); setCurrentModule('billing'); }} />)}
              {currentModule === 'crm' && currentRole === 'SUPER_ADMIN' && crmSubView === 'sheets_sync' && (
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
                  onNavigateToBilling={id => { setBillingStudentId(id); setCurrentModule('billing'); }}
                  activeSubView={crmSubView}
                  onSubViewChange={setCrmSubView}
                />
              )}

              {currentModule === 'timetable' && (
                <TimetableModule
                  currentUser={currentUser}
                  currentRole={currentRole}
                  classes={currentRole === 'STUDENT' ? studentEnrolledClasses : classes}
                  students={currentRole === 'STUDENT' ? students.filter(item => item.id === currentStudentProfile?.id) : students}
                  onAddClass={handleAddClass}
                  onUpdateClass={handleUpdateClass}
                  onDeleteClass={handleDeleteClass}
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
                  initialStudentId={billingStudentId}
                  studentId={currentStudentProfile?.id}
                  invoices={currentRole === 'STUDENT' ? invoices.filter(i => i.studentId === currentStudentProfile?.id) : invoices}
                  students={currentRole === 'STUDENT' ? students.filter(s => s.id === currentStudentProfile?.id) : students}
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
