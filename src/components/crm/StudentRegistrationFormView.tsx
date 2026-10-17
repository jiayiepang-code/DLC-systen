import React, { useState } from 'react';
import {
  UserPlus,
  School,
  Phone,
  User,
  CreditCard,
  Building,
  Globe,
  BookOpen,
  CheckCircle,
  FileSpreadsheet,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import type { ClassItem, EducationLevel, SyllabusType, StudentProfile } from '../../types';
import { OFFICIAL_COURSE_PACKAGES } from '../../data/mockData';

interface StudentRegistrationFormViewProps {
  classes: ClassItem[];
  existingStudentCount: number;
  onRegisterStudent: (newStudent: StudentProfile) => void;
  onCancel: () => void;
}

export const StudentRegistrationFormView: React.FC<StudentRegistrationFormViewProps> = ({
  classes,
  existingStudentCount,
  onRegisterStudent,
  onCancel,
}) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [ic, setIc] = useState('');
  const [gender, setGender] = useState<'MALE' | 'FEMALE'>('FEMALE');
  const [level, setLevel] = useState<EducationLevel>('PRIMARY_4');
  const [syllabus, setSyllabus] = useState<SyllabusType>('SJKC');
  const [school, setSchool] = useState('');
  const [tuitionMode, setTuitionMode] = useState<'PHYSICAL' | 'ONLINE'>('PHYSICAL');
  const [packageId, setPackageId] = useState<string>('pkg-sjkc-full');
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [parentName, setParentName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [email, setEmail] = useState('');

  // Auto filter classes according to syllabus / mode
  const relevantClasses = classes.filter((c) => {
    if (tuitionMode === 'ONLINE') {
      return c.classroom.includes('Online') || c.classroom.includes('VooV');
    }
    return !c.classroom.includes('Online') && !c.classroom.includes('VooV');
  });

  // Calculate monthly fee
  const calculatedFee = (() => {
    const matchedPkg = OFFICIAL_COURSE_PACKAGES.find((p) => p.id === packageId);
    if (matchedPkg) return matchedPkg.monthlyFeeMYR;
    const targetClasses = classes.filter((c) => selectedClasses.includes(c.id));
    return targetClasses.reduce((sum, c) => sum + c.monthlyFeeMYR, 0) || 100;
  })();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim()) return;

    const studentCode = `DLC-2026-${String(existingStudentCount + 20).padStart(4, '0')}`;
    const cleanFirstName = firstName.trim().toUpperCase();
    const cleanLastName = lastName.trim().toUpperCase();

    const newStudent: StudentProfile = {
      id: `std-reg-${Date.now()}`,
      userId: `u-std-reg-${Date.now()}`,
      user: {
        id: `u-std-reg-${Date.now()}`,
        email: email.trim() || `${cleanFirstName.toLowerCase().replace(/[^a-z0-9]/g, '')}@dlc.edu.my`,
        role: 'STUDENT',
        firstName: cleanFirstName,
        lastName: cleanLastName,
        phoneNumber: parentPhone.trim(),
        preferredLang: 'zh-CN',
      },
      studentCode,
      idCardNo: studentCode,
      icOrPassport: ic.trim() || `160000-12-${String(existingStudentCount + 20).padStart(4, '0')}`,
      gender,
      schoolName: school.trim() || 'SJK(C) Primary School',
      level,
      syllabus,
      tuitionMode,
      packageId,
      parentName: parentName.trim() || `Parent of ${cleanFirstName}`,
      parentPhone: parentPhone.trim(),
      enrolledClasses: selectedClasses.length > 0 ? selectedClasses : ['cls-1'],
      attendanceRate: 100,
      monthlyFee: calculatedFee,
      status: 'Active',
      joinDate: new Date().toISOString().split('T')[0],
    };

    onRegisterStudent(newStudent);
  };

  return (
    <div className="space-y-6 animate-in fade-in max-w-4xl mx-auto">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
            title="Back to Students Directory"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-lg font-black text-slate-900">
              New Student Registration Form (新生快速报名)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Fill in student details, assign tuition package & classes, and instantly enroll into DLC directory.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
        >
          Cancel
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* SECTION 1: Student Particulars */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900">1. Student Information (学员基本资料)</h3>
              <p className="text-[11px] text-slate-400">Official student name, IC, and gender</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Student Full Name (English / In Capital Letters) *
              </label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="e.g. ARA MARJORIE"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-[#0f2b5c] bg-slate-50 uppercase font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Chinese Name / Suffix (Optional)
              </label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="e.g. (林美玲)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-[#0f2b5c] bg-slate-50"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                IC / Passport / Birth Cert No.
              </label>
              <input
                type="text"
                value={ic}
                onChange={(e) => setIc(e.target.value)}
                placeholder="e.g. 160415-12-0014"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-[#0f2b5c] bg-slate-50 font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Gender *</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setGender('FEMALE')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    gender === 'FEMALE'
                      ? 'bg-pink-50 border-pink-300 text-pink-700 shadow-2xs font-black'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span>♀ Female (女)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGender('MALE')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    gender === 'MALE'
                      ? 'bg-blue-50 border-blue-300 text-blue-700 shadow-2xs font-black'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span>♂ Male (男)</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: School & Tuition Mode */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
              <School className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900">2. School, Level & Tuition Mode (就读学校与班别)</h3>
              <p className="text-[11px] text-slate-400">School, grade level, and physical vs online tuition</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Education Level *</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as EducationLevel)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50 outline-none font-bold"
              >
                <optgroup label="Tadika (幼儿园)">
                  <option value="TADIKA_4YO">Tadika 4yo (幼中班)</option>
                  <option value="TADIKA_5YO">Tadika 5yo (幼高班)</option>
                  <option value="TADIKA_6YO">Tadika 6yo / K2 (学前启蒙班)</option>
                </optgroup>
                <optgroup label="Primary (小学)">
                  <option value="PRIMARY_1">Primary 1 (一年级)</option>
                  <option value="PRIMARY_2">Primary 2 (二年级)</option>
                  <option value="PRIMARY_3">Primary 3 (三年级)</option>
                  <option value="PRIMARY_4">Primary 4 (四年级)</option>
                  <option value="PRIMARY_5">Primary 5 (五年级)</option>
                  <option value="PRIMARY_6">Primary 6 (六年级)</option>
                </optgroup>
                <optgroup label="Secondary (中学)">
                  <option value="FORM_1">Form 1 (初一)</option>
                  <option value="FORM_2">Form 2 (初二)</option>
                  <option value="FORM_3">Form 3 (初三)</option>
                </optgroup>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Syllabus Type *</label>
              <select
                value={syllabus}
                onChange={(e) => setSyllabus(e.target.value as SyllabusType)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50 outline-none font-bold"
              >
                <option value="SJKC">SJKC (华小课程)</option>
                <option value="SK">SK (国小课程)</option>
                <option value="TADIKA">TADIKA (幼教)</option>
                <option value="SMK">SMK (中学)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Tuition Mode (上课模式) *</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTuitionMode('PHYSICAL')}
                  className={`py-2 px-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                    tuitionMode === 'PHYSICAL'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-2xs font-black'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Building className="w-3.5 h-3.5" />
                  <span>Physical (实体)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTuitionMode('ONLINE')}
                  className={`py-2 px-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                    tuitionMode === 'ONLINE'
                      ? 'bg-purple-600 text-white border-purple-600 shadow-2xs font-black'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Online (网课)</span>
                </button>
              </div>
            </div>

            <div className="sm:col-span-3">
              <label className="block font-bold text-slate-700 mb-1">
                Current School Name (就读学校) *
              </label>
              <input
                type="text"
                required
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                placeholder="e.g. SJKC Good Shepherd / SK St Agnes (M) Likas"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-[#0f2b5c] bg-slate-50 font-medium"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: Parent Contact */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <Phone className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900">3. Parent / Guardian Contact (家长联络资料)</h3>
              <p className="text-[11px] text-slate-400">Emergency phone & WhatsApp for tuition notifications</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Parent / Guardian Name *
              </label>
              <input
                type="text"
                required
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                placeholder="e.g. EASTHER JUNA"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-[#0f2b5c] bg-slate-50 uppercase font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Parent WhatsApp Contact Number *
              </label>
              <input
                type="text"
                required
                value={parentPhone}
                onChange={(e) => setParentPhone(e.target.value)}
                placeholder="e.g. 017-817 1200"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-[#0f2b5c] bg-slate-50 font-mono font-bold"
              />
            </div>
          </div>
        </div>

        {/* SECTION 4: Package & Initial Class Enrolment */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">4. Tuition Package & Classes (学费配套与班别)</h3>
                <p className="text-[11px] text-slate-400">Select course package and initial class schedule</p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-slate-400 font-bold block uppercase">Monthly Tuition</span>
              <span className="text-lg font-black text-blue-900 font-mono">
                RM {calculatedFee}
              </span>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Select Tuition Package *</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {OFFICIAL_COURSE_PACKAGES.map((pkg) => (
                  <label
                    key={pkg.id}
                    className={`p-3 rounded-xl border cursor-pointer transition flex flex-col justify-between ${
                      packageId === pkg.id
                        ? 'border-[#0f2b5c] bg-blue-50/70 shadow-2xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 text-xs">{pkg.name}</span>
                      <input
                        type="radio"
                        name="tuitionPackage"
                        value={pkg.id}
                        checked={packageId === pkg.id}
                        onChange={(e) => setPackageId(e.target.value)}
                        className="text-[#0f2b5c]"
                      />
                    </div>
                    <span className="text-sm font-black text-blue-950 font-mono mt-2 block">
                      RM {pkg.monthlyFeeMYR} / mo
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Assign Class Schedule ({tuitionMode === 'ONLINE' ? 'Online VooV Meeting' : 'DLC HQ Classroom'})
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1">
                {relevantClasses.map((cls) => (
                  <label
                    key={cls.id}
                    className={`p-2.5 rounded-xl border cursor-pointer transition flex items-center justify-between gap-2 ${
                      selectedClasses.includes(cls.id)
                        ? 'border-blue-600 bg-blue-50/80 shadow-2xs'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-slate-900 text-xs">{cls.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {cls.dayName} {cls.startTime} - {cls.endTime}
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={selectedClasses.includes(cls.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedClasses((prev) => [...prev, cls.id]);
                        } else {
                          setSelectedClasses((prev) => prev.filter((id) => id !== cls.id));
                        }
                      }}
                      className="rounded text-[#0f2b5c]"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#0f2b5c] hover:bg-blue-900 text-white rounded-xl text-xs font-black shadow-md transition flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <UserPlus className="w-4 h-4 text-amber-400" />
            <span>Complete Registration &amp; Enroll</span>
          </button>
        </div>
      </form>
    </div>
  );
};
