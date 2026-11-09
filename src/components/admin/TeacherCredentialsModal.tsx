import React, { useState, useEffect } from 'react';
import {
  KeyRound,
  Copy,
  Check,
  Edit2,
  Plus,
  X,
  Eye,
  EyeOff,
  Shield,
  UserCheck,
  Mail,
  Lock,
  Sparkles,
  AlertCircle,
  GraduationCap,
} from 'lucide-react';
import {
  getAdminTeacherCredentials,
  updateTeacherPresetCredential,
  createTeacherPresetByAdmin,
  type StoredAccount,
} from '../../services/authService';

interface TeacherCredentialsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TeacherCredentialsModal: React.FC<TeacherCredentialsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [teachers, setTeachers] = useState<StoredAccount[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showPasswordIds, setShowPasswordIds] = useState<Record<string, boolean>>({});

  // Editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPassword, setEditPassword] = useState('');
  const [editEmail, setEditEmail] = useState('');

  // Add new teacher state
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const reload = async () => {
    try { setTeachers(await getAdminTeacherCredentials()); } catch (error) { setErrorMsg(error instanceof Error ? error.message : 'Cannot load teachers'); }
  };

  useEffect(() => {
    if (isOpen) {
      reload();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopyDetails = (teacher: StoredAccount) => {
    const text = `Dream Learning Centre (DLC) - Teacher Portal Login\nTeacher: ${teacher.user.lastName} ${teacher.user.firstName}\nEmail: ${teacher.user.email}\nPassword: Contact the administrator for your preset password\nPortal Link: ${window.location.origin}`;
    navigator.clipboard.writeText(text);
    setCopiedId(teacher.user.id);
    setSuccessToast(`Copied login credentials for ${teacher.user.lastName}!`);
    setTimeout(() => {
      setCopiedId(null);
      setSuccessToast(null);
    }, 2500);
  };

  const toggleShowPassword = (id: string) => {
    setShowPasswordIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleStartEdit = (t: StoredAccount) => {
    setEditingId(t.user.id);
    setEditPassword('');
    setEditEmail(t.user.email);
    setErrorMsg(null);
  };

  const handleSaveEdit = async (userId: string) => {
    if (editPassword && editPassword.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }
    const result = await updateTeacherPresetCredential(userId, {
      email: editEmail,
      password: editPassword || undefined,
    });
    if (!result.success) { setErrorMsg(result.error || 'Update failed'); return; }
    setEditingId(null);
    reload();
    setSuccessToast('Teacher credentials updated successfully!');
    setTimeout(() => setSuccessToast(null), 2500);
  };

  const handleAddNewTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (newPassword.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }

    const res = await createTeacherPresetByAdmin({
      fullName: newName,
      email: newEmail,
      password: newPassword,
      subject: newSubject,
    });

    if (res.success) {
      setIsAddingNew(false);
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNewSubject('');
      reload();
      setSuccessToast('New teacher account created with pre-set credentials!');
      setTimeout(() => setSuccessToast(null), 3000);
    } else {
      setErrorMsg(res.error || 'Failed to create teacher account.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-600 flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-base text-slate-900 tracking-tight flex items-center gap-2">
                <span>Teacher & Staff Pre-Set Credentials</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-blue-100 text-[#0f2b5c] font-bold">
                  Admin Only
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                Staff accounts cannot self-register. Administration pre-configures their logins here.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-700 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Success / Error Notification */}
        {successToast && (
          <div className="mx-5 mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between animate-in fade-in">
            <span>✅ {successToast}</span>
          </div>
        )}
        {errorMsg && (
          <div className="mx-5 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Content Body */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">
              Active Pre-Configured Tutors ({teachers.length})
            </span>
            <button
              onClick={() => {
                setIsAddingNew(!isAddingNew);
                setErrorMsg(null);
              }}
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Teacher Login</span>
            </button>
          </div>

          {/* Add New Teacher Form */}
          {isAddingNew && (
            <form
              onSubmit={handleAddNewTeacher}
              className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 animate-in fade-in"
            >
              <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>Pre-Set New Teacher Account Credentials</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Teacher Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Teacher Alice Tan"
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Subject / Department
                  </label>
                  <input
                    type="text"
                    required
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    placeholder="e.g. Science / Biology"
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Login Email
                  </label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="alice.tan@dlc.edu.my"
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Pre-set Password
                  </label>
                  <input
                    type="text"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="e.g. tutor123"
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="px-3 py-1 text-xs text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  Create & Save Credentials
                </button>
              </div>
            </form>
          )}

          {/* Teachers Credentials List */}
          <div className="space-y-2">
            {teachers.map((t) => {
              const isEditing = editingId === t.user.id;
              const isCopied = copiedId === t.user.id;
              const isPasswordVisible = showPasswordIds[t.user.id];

              return (
                <div
                  key={t.user.id}
                  className="p-3.5 rounded-2xl border border-slate-200/80 bg-white hover:border-slate-300 transition shadow-2xs space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center font-bold text-sm">
                        <GraduationCap className="w-5 h-5 text-blue-700" />
                      </div>
                      <div>
                        <div className="font-extrabold text-xs text-slate-900">
                          {t.user.lastName} {t.user.firstName}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {t.gradeOrSubject || t.roleDescription}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleCopyDetails(t)}
                        title="Copy login credentials for WhatsApp/Email"
                        className={`px-2.5 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                          isCopied
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{isCopied ? 'Copied!' : 'Copy'}</span>
                      </button>

                      <button
                        onClick={() => handleStartEdit(t)}
                        title="Edit credentials"
                        className="p-1 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Credentials Row or In-line Edit */}
                  {isEditing ? (
                    <div className="p-3 bg-slate-50 border border-blue-200 rounded-xl space-y-2 mt-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Email</label>
                          <input
                            type="email"
                            value={editEmail}
                            onChange={(e) => setEditEmail(e.target.value)}
                            className="w-full px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5">New password (leave blank to keep)</label>
                          <input
                            type="text"
                            value={editPassword}
                            onChange={(e) => setEditPassword(e.target.value)}
                            className="w-full px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-2.5 py-1 text-xs text-slate-500 hover:text-slate-800"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(t.user.id)}
                          className="px-3 py-1 rounded-lg bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 shadow-xs cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                      <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100 font-mono text-[11px] text-slate-700 truncate">
                        <Mail className="w-3 h-3 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{t.user.email}</span>
                      </div>
                      <div className="flex items-center justify-between bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100 font-mono text-[11px] text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <Lock className="w-3 h-3 text-slate-400 flex-shrink-0" />
                          <span>Password hidden; admin can reset it.</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleShowPassword(t.user.id)}
                          className="text-slate-400 hover:text-slate-700 ml-1"
                        >
                          {isPasswordVisible ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between text-xs text-slate-500">
          <span>Tutors can log in at the main smart login screen with these credentials.</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
