BEGIN;
-- DLC Tuition Management System Schema
-- Run this script in the Supabase SQL Editor (SQL Editor -> New Query -> Run)

-- 1. Students Table
CREATE TABLE IF NOT EXISTS public.students (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  first_name TEXT NOT NULL,
  last_name TEXT DEFAULT '',
  email TEXT,
  phone_number TEXT,
  student_code TEXT,
  ic_number TEXT,
  gender TEXT DEFAULT 'FEMALE',
  school_name TEXT,
  level TEXT DEFAULT 'PRIMARY_6',
  syllabus TEXT DEFAULT 'SJKC',
  parent_name TEXT,
  parent_phone TEXT,
  enrolled_classes JSONB DEFAULT '[]'::jsonb,
  enrolled_subjects JSONB DEFAULT '[]'::jsonb,
  attendance_rate NUMERIC DEFAULT 100,
  monthly_fee NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'Active',
  preferred_time_slot TEXT,
  package_id TEXT,
  join_date TEXT,
  address_line1 TEXT,
  city TEXT,
  area TEXT,
  postcode TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2. Classes Table
CREATE TABLE IF NOT EXISTS public.classes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  subject TEXT NOT NULL,
  syllabus TEXT NOT NULL,
  level TEXT NOT NULL,
  tutor_name TEXT,
  day_of_week INT DEFAULT 1,
  start_time TEXT,
  end_time TEXT,
  room TEXT,
  monthly_fee_myr NUMERIC DEFAULT 160,
  max_capacity INT DEFAULT 30,
  enrolled_count INT DEFAULT 0,
  color_code TEXT DEFAULT '#3B82F6',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 3. Invoices Table
CREATE TABLE IF NOT EXISTS public.invoices (
  id TEXT PRIMARY KEY,
  invoice_number TEXT NOT NULL,
  student_id TEXT NOT NULL,
  student_name TEXT NOT NULL,
  parent_name TEXT,
  parent_phone TEXT,
  billing_month TEXT NOT NULL,
  total_amount_myr NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'PENDING',
  issue_date TEXT,
  due_date TEXT,
  payment_method TEXT,
  receipt_number TEXT,
  items JSONB DEFAULT '[]'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 4. Attendance Table
CREATE TABLE IF NOT EXISTS public.attendance (
  id TEXT PRIMARY KEY,
  class_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  date TEXT NOT NULL,
  status TEXT DEFAULT 'PRESENT',
  check_in_time TEXT,
  remarks TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 5. Materials Table
CREATE TABLE IF NOT EXISTS public.materials (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  syllabus TEXT NOT NULL,
  level TEXT NOT NULL,
  category TEXT DEFAULT 'NOTES',
  file_url TEXT,
  file_type TEXT,
  file_size TEXT,
  description TEXT,
  upload_date TEXT,
  teacher_name TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 6. Assignments & Submissions Table
CREATE TABLE IF NOT EXISTS public.assignments (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  level TEXT NOT NULL,
  syllabus TEXT NOT NULL,
  due_date TEXT,
  points NUMERIC DEFAULT 100,
  description TEXT,
  teacher_name TEXT,
  status TEXT DEFAULT 'ACTIVE',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.submissions (
  id TEXT PRIMARY KEY,
  assignment_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  student_name TEXT NOT NULL,
  submitted_at TEXT,
  status TEXT DEFAULT 'PENDING',
  score NUMERIC,
  feedback TEXT,
  content TEXT,
  file_url TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);


-- Compatible with existing installations; no business records are removed.
ALTER TABLE public.students ADD COLUMN IF NOT EXISTS details jsonb DEFAULT '{}';
ALTER TABLE public.classes ADD COLUMN IF NOT EXISTS details jsonb DEFAULT '{}';
ALTER TABLE public.invoices ADD COLUMN IF NOT EXISTS details jsonb DEFAULT '{}';
ALTER TABLE public.classes ADD COLUMN IF NOT EXISTS code text;
ALTER TABLE public.classes ADD COLUMN IF NOT EXISTS tutor_id text;
ALTER TABLE public.classes ADD COLUMN IF NOT EXISTS classroom text;
ALTER TABLE public.classes ADD COLUMN IF NOT EXISTS day_name text;
ALTER TABLE public.invoices ADD COLUMN IF NOT EXISTS subtotal_amount numeric;
ALTER TABLE public.invoices ADD COLUMN IF NOT EXISTS discount_amount numeric DEFAULT 0;
ALTER TABLE public.invoices ADD COLUMN IF NOT EXISTS tax_amount numeric DEFAULT 0;
ALTER TABLE public.invoices ADD COLUMN IF NOT EXISTS total_amount numeric;
ALTER TABLE public.invoices ADD COLUMN IF NOT EXISTS paid_at text;
UPDATE public.invoices SET total_amount = total_amount_myr WHERE total_amount IS NULL;
CREATE TABLE IF NOT EXISTS public.profiles (
 id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 role text NOT NULL DEFAULT 'STUDENT' CHECK(role IN ('SUPER_ADMIN','TUTOR','STUDENT','PARENT')),
 first_name text NOT NULL DEFAULT '', last_name text NOT NULL DEFAULT '',
 phone_number text DEFAULT '', subject text DEFAULT ''
);
CREATE OR REPLACE FUNCTION public.dlc_role() RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT role FROM public.profiles WHERE id = auth.uid() $$;
REVOKE ALL ON FUNCTION public.dlc_role() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.dlc_role() TO authenticated;
CREATE OR REPLACE FUNCTION public.dlc_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 INSERT INTO public.profiles(id, first_name, phone_number)
 VALUES(NEW.id, coalesce(NEW.raw_user_meta_data->>'full_name',''), coalesce(NEW.raw_user_meta_data->>'phone_number',''));
 INSERT INTO public.students(id,user_id,first_name,email,phone_number,level)
 VALUES('std-'||NEW.id::text,NEW.id::text,coalesce(NEW.raw_user_meta_data->>'full_name',''),NEW.email,coalesce(NEW.raw_user_meta_data->>'phone_number',''),'PRIMARY_6');
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS dlc_auth_user_created ON auth.users;
CREATE TRIGGER dlc_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.dlc_new_user();
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS profiles_read ON public.profiles;
CREATE POLICY profiles_read ON public.profiles FOR SELECT TO authenticated USING(id=auth.uid() OR public.dlc_role()='SUPER_ADMIN');
-- Profiles have no client write policy: users cannot promote themselves.

ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public full access to students" ON public.students;
DROP POLICY IF EXISTS dlc_admin ON public.students;
CREATE POLICY dlc_admin ON public.students FOR ALL TO authenticated USING(public.dlc_role()='SUPER_ADMIN') WITH CHECK(public.dlc_role()='SUPER_ADMIN');
DROP POLICY IF EXISTS dlc_read ON public.students;
CREATE POLICY dlc_read ON public.students FOR SELECT TO authenticated USING(public.dlc_role()='TUTOR' OR (user_id=auth.uid()::text));

ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public full access to classes" ON public.classes;
DROP POLICY IF EXISTS dlc_admin ON public.classes;
CREATE POLICY dlc_admin ON public.classes FOR ALL TO authenticated USING(public.dlc_role()='SUPER_ADMIN') WITH CHECK(public.dlc_role()='SUPER_ADMIN');
DROP POLICY IF EXISTS dlc_read ON public.classes;
CREATE POLICY dlc_read ON public.classes FOR SELECT TO authenticated USING(public.dlc_role()='TUTOR' OR (true));

ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public full access to invoices" ON public.invoices;
DROP POLICY IF EXISTS dlc_admin ON public.invoices;
CREATE POLICY dlc_admin ON public.invoices FOR ALL TO authenticated USING(public.dlc_role()='SUPER_ADMIN') WITH CHECK(public.dlc_role()='SUPER_ADMIN');
DROP POLICY IF EXISTS dlc_read ON public.invoices;
CREATE POLICY dlc_read ON public.invoices FOR SELECT TO authenticated USING((EXISTS(SELECT 1 FROM public.students s WHERE s.id=student_id AND s.user_id=auth.uid()::text)));

ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public full access to attendance" ON public.attendance;
DROP POLICY IF EXISTS dlc_admin ON public.attendance;
CREATE POLICY dlc_admin ON public.attendance FOR ALL TO authenticated USING(public.dlc_role()='SUPER_ADMIN') WITH CHECK(public.dlc_role()='SUPER_ADMIN');
DROP POLICY IF EXISTS dlc_read ON public.attendance;
CREATE POLICY dlc_read ON public.attendance FOR SELECT TO authenticated USING(public.dlc_role()='TUTOR' OR (EXISTS(SELECT 1 FROM public.students s WHERE s.id=student_id AND s.user_id=auth.uid()::text)));

ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public full access to materials" ON public.materials;
DROP POLICY IF EXISTS dlc_admin ON public.materials;
CREATE POLICY dlc_admin ON public.materials FOR ALL TO authenticated USING(public.dlc_role()='SUPER_ADMIN') WITH CHECK(public.dlc_role()='SUPER_ADMIN');
DROP POLICY IF EXISTS dlc_read ON public.materials;
CREATE POLICY dlc_read ON public.materials FOR SELECT TO authenticated USING(public.dlc_role()='TUTOR' OR (true));

ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public full access to assignments" ON public.assignments;
DROP POLICY IF EXISTS dlc_admin ON public.assignments;
CREATE POLICY dlc_admin ON public.assignments FOR ALL TO authenticated USING(public.dlc_role()='SUPER_ADMIN') WITH CHECK(public.dlc_role()='SUPER_ADMIN');
DROP POLICY IF EXISTS dlc_read ON public.assignments;
CREATE POLICY dlc_read ON public.assignments FOR SELECT TO authenticated USING(public.dlc_role()='TUTOR' OR (true));

ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public full access to submissions" ON public.submissions;
DROP POLICY IF EXISTS dlc_admin ON public.submissions;
CREATE POLICY dlc_admin ON public.submissions FOR ALL TO authenticated USING(public.dlc_role()='SUPER_ADMIN') WITH CHECK(public.dlc_role()='SUPER_ADMIN');
DROP POLICY IF EXISTS dlc_read ON public.submissions;
CREATE POLICY dlc_read ON public.submissions FOR SELECT TO authenticated USING(public.dlc_role()='TUTOR' OR (EXISTS(SELECT 1 FROM public.students s WHERE s.id=student_id AND s.user_id=auth.uid()::text)));

COMMIT;
