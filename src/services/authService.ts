import type { User } from '../types';
import { supabase, isSupabaseConfigured } from './supabaseClient';
export interface StoredAccount { user: User; password: string; roleDescription: string; gradeOrSubject?: string; }
const setupError = 'Login is not configured. Ask the administrator to complete the Supabase setup.';
export async function getAuthenticatedUser(): Promise<User | null> {
  if (!isSupabaseConfigured()) return null;
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  const { data, error: profileError } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  if (profileError || !data || !['SUPER_ADMIN','TUTOR','STUDENT','PARENT'].includes(data.role)) return null;
  return { id: user.id, email: user.email || '', role: data.role, firstName: data.first_name || '', lastName: data.last_name || '', phoneNumber: data.phone_number || '', preferredLang: 'en' };
}
export async function authenticateUser(email: string, password: string) {
  if (!isSupabaseConfigured()) return { success: false, error: setupError };
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) return { success: false, error: error.message };
  const user = await getAuthenticatedUser();
  if (!user) { await supabase.auth.signOut(); return { success: false, error: 'Account profile is missing. Contact the administrator.' }; }
  return { success: true, user };
}
export async function registerStudentAccount(data: { fullName: string; email: string; phoneNumber: string; gradeLevel: string; password: string }) {
  if (!isSupabaseConfigured()) return { success: false, error: setupError };
  const { error } = await supabase.auth.signUp({ email: data.email.trim(), password: data.password, options: { data: { full_name: data.fullName, phone_number: data.phoneNumber, grade_level: data.gradeLevel } } });
  if (error) return { success: false, error: error.message };
  const user = await getAuthenticatedUser();
  return user ? { success: true, user } : { success: false, error: 'Account created. Check your email to confirm your account, then sign in.' };
}
export async function requestPasswordReset(email: string) {
  if (!isSupabaseConfigured()) return { success: false, error: setupError };
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
  return { success: !error, error: error?.message };
}
let recoveryVerified = false;
export async function verifyResetCode(email: string, code: string) {
  const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'recovery' });
  recoveryVerified = !error;
  return { success: !error, error: error?.message };
}
export async function completePasswordReset(_email: string, password: string) {
  if (!recoveryVerified) return { success: false, error: 'Verify your recovery code first.' };
  const { error } = await supabase.auth.updateUser({ password });
  if (!error) { recoveryVerified = false; await supabase.auth.signOut(); }
  return { success: !error, error: error?.message };
}
export const getStoredAccounts = (): StoredAccount[] => [];
export async function getAdminTeacherCredentials(): Promise<StoredAccount[]> {
  const { data, error } = await supabase.functions.invoke('manage-teachers', { body: { action: 'list' } });
  if (error || data?.error) throw new Error(data?.error || error?.message || 'Cannot load teachers');
  return data.accounts;
}
export async function updateTeacherPresetCredential(userId: string, updates: { email?: string; password?: string }) {
  const { data, error } = await supabase.functions.invoke('manage-teachers', { body: { action: 'update', userId, ...updates } });
  return { success: !error && !data?.error, error: data?.error || error?.message };
}
export async function createTeacherPresetByAdmin(teacher: { fullName: string; email: string; password: string; subject: string; phone?: string }) {
  const { data, error } = await supabase.functions.invoke('manage-teachers', { body: { action: 'create', ...teacher } });
  return { success: !error && !data?.error, error: data?.error || error?.message };
}
