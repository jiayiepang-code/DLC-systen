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
import { useI18n } from '../../i18n/I18nContext';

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
  const { lText } = useI18n();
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
              {lText('New Student Registration Form', '新生快速报名')}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {lText('Fill in student details, assign tuition package & classes, and instantly enroll into DLC directory.', '填写学生信息、分配补习配套与班级，一键录入 DLC 系统。')}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
        >
          {lText('Cancel', '取消')}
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
              <h3 className="font-extrabold text-sm text-slate-900">{lText('1. Student Information', '1. 学员基本资料')}</h3>
              <p className="text-[11px] text-slate-400">{lText('Official student name, IC, and gender', '学员姓名、身份证号与性别')}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {lText('Student Full Name (English / In Capital Letters) *', '学生英文全名（大写字母）*')}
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
                {lText('Chinese Name / Suffix (Optional)', '中文姓名 / 备注（选填）')}
              </label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder={lText('e.g. Lin Mei Ling', '例如：林美玲')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-[#0f2b5c] bg-slate-50"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {lText('IC / Passport / Birth Cert No.', '身份证 / 护照 / 出生证号码')}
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
              <label className="block font-bold text-slate-700 mb-1">{lText('Gender *', '性别 *')}</label>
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
                  <span>{lText('♀ Female', '♀ 女')}</span>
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
                  <span>{lText('♂ Male', '♂ 男')}</span>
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
              <h3 className="font-extrabold text-sm text-slate-900">{lText('2. School, Level & Tuition Mode', '2. 就读学校与班别')}</h3>
              <p className="text-[11px] text-slate-400">{lText('School, grade level, and physical vs online tuition', '就读学校、年级、实体与网课补习模式')}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">{lText('Education Level *', '年级 *')}</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as EducationLevel)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50 outline-none font-bold"
              >
                <optgroup label={lText('Tadika', '幼儿园')}>
                  <option value="TADIKA_4YO">{lText('Tadika 4yo', '幼中班')}</option>
                  <option value="TADIKA_5YO">{lText('Tadika 5yo', '幼高班')}</option>
                  <option value="TADIKA_6YO">{lText('Tadika 6yo / K2', '学前启蒙班')}</option>
                </optgroup>
                <optgroup label={lText('Primary', '小学')}>
                  <option value="PRIMARY_1">{lText('Primary 1', '一年级')}</option>
                  <option value="PRIMARY_2">{lText('Primary 2', '二年级')}</option>
                  <option value="PRIMARY_3">{lText('Primary 3', '三年级')}</option>
                  <option value="PRIMARY_4">{lText('Primary 4', '四年级')}</option>
                  <option value="PRIMARY_5">{lText('Primary 5', '五年级')}</option>
                  <option value="PRIMARY_6">{lText('Primary 6', '六年级')}</option>
                </optgroup>
                <optgroup label={lText('Secondary', '中学')}>
                  <option value="FORM_1">{lText('Form 1', '初一')}</option>
                  <option value="FORM_2">{lText('Form 2', '初二')}</option>
                  <option value="FORM_3">{lText('Form 3', '初三')}</option>
                </optgroup>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">{lText('Syllabus Type *', '课程体系 *')}</label>
              <select
                value={syllabus}
                onChange={(e) => setSyllabus(e.target.value as SyllabusType)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50 outline-none font-bold"
              >
                <option value="SJKC">{lText('SJKC', '华小课程')}</option>
                <option value="SK">{lText('SK', '国小课程')}</option>
                <option value="TADIKA">{lText('TADIKA', '幼教')}</option>
                <option value="SMK">{lText('SMK', '中学')}</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">{lText('Tuition Mode *', '上课模式 *')}</label>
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
                  <span>{lText('Physical', '实体')}</span>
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
                  <span>{lText('Online', '网课')}</span>
                </button>
              </div>
            </div>

            <div className="sm:col-span-3">
              <label className="block font-bold text-slate-700 mb-1">
                {lText('Current School Name *', '就读学校 *')}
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
              <h3 className="font-extrabold text-sm text-slate-900">{lText('3. Parent / Guardian Contact', '3. 家长联络资料')}</h3>
              <p className="text-[11px] text-slate-400">{lText('Emergency phone & WhatsApp for tuition notifications', '紧急联络电话与 WhatsApp 缴费通知')}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {lText('Parent / Guardian Name *', '家长姓名 *')}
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
                {lText('Parent WhatsApp Contact Number *', '家长 WhatsApp 联络号码 *')}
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
                <h3 className="font-extrabold text-sm text-slate-900">{lText('4. Tuition Package & Classes', '4. 学费配套与班别')}</h3>
                <p className="text-[11px] text-slate-400">{lText('Select course package and initial class schedule', '选择配套与班级时间')}</p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-slate-400 font-bold block uppercase">{lText('Monthly Tuition', '每月学费')}</span>
              <span className="text-lg font-black text-blue-900 font-mono">
                RM {calculatedFee}
              </span>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">{lText('Select Tuition Package *', '选择补习配套 *')}</label>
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
                {tuitionMode === 'ONLINE'
                  ? lText('Assign Class Schedule (Online VooV Meeting)', '分配班级时间（线上腾讯会议）')
                  : lText('Assign Class Schedule (DLC HQ Classroom)', '分配班级时间（实体校区课室）')}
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
            {lText('Cancel', '取消')}
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#0f2b5c] hover:bg-blue-900 text-white rounded-xl text-xs font-black shadow-md transition flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <UserPlus className="w-4 h-4 text-amber-400" />
            <span>{lText('Complete Registration & Enroll', '完成报名并入册')}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
