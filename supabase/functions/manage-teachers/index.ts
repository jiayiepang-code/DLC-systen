import { createClient } from 'npm:@supabase/supabase-js@2';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
Deno.serve(async req => {
 const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
 if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
 if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
 try {
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
  const token = req.headers.get('Authorization')?.replace(/^Bearer /i, '') || '';
  const { data: { user }, error: authError } = await db.auth.getUser(token);
  if (authError || !user) return reply({ error: 'Sign in first' }, 401);
  const { data: actor } = await db.from('profiles').select('role').eq('id', user.id).single();
  if (actor?.role !== 'SUPER_ADMIN') return reply({ error: 'Admin access required' }, 403);
  const body = await req.json();
  if (body.action === 'list') {
   const { data, error } = await db.from('profiles').select('*').eq('role','TUTOR');
   if (error) throw error;
   const accounts = [];
   for (const p of data || []) {
    const { data: account, error } = await db.auth.admin.getUserById(p.id);
    if (error) throw error;
    accounts.push({ user: { id:p.id, email:account.user.email, role:'TUTOR', firstName:p.first_name, lastName:p.last_name, preferredLang:'en' }, password:'', roleDescription:'Tutor', gradeOrSubject:p.subject });
   }
   return reply({ accounts });
  }
  if (body.password && (typeof body.password !== 'string' || body.password.length < 8)) return reply({error:'Password must contain at least 8 characters'},400);
  if (typeof body.email !== 'string' || !body.email.includes('@')) return reply({error:'A valid email is required'},400);
  if (body.action === 'create') {
   if (!body.password || !body.fullName?.trim()) return reply({error:'Name and preset password required'},400);
   const { data, error } = await db.auth.admin.createUser({ email:body.email.trim(), password:body.password, email_confirm:true, user_metadata:{full_name:body.fullName} });
   if (error) throw error;
   const { error: profileError } = await db.from('profiles').update({role:'TUTOR',first_name:body.fullName,subject:body.subject || ''}).eq('id',data.user.id);
   if (profileError) { await db.auth.admin.deleteUser(data.user.id); throw profileError; }
   await db.from('students').delete().eq('user_id',data.user.id);
   return reply({success:true});
  }
  if (body.action === 'update') {
   const {data: target} = await db.from('profiles').select('role').eq('id',body.userId).single();
   if (target?.role !== 'TUTOR') return reply({error:'Teacher not found'},404);
   const {error} = await db.auth.admin.updateUserById(body.userId,{email:body.email.trim(), ...(body.password ? {password:body.password} : {})});
   if(error) throw error;
   return reply({success:true});
  }
  return reply({error:'Unknown action'},400);
 } catch(error) { return reply({error:error instanceof Error ? error.message : 'Request failed'},400); }
});
