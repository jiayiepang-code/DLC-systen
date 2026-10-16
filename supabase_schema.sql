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

-- Disable Row Level Security (RLS) for public development read/write
-- (Or grant public access so Netlify app can read and write without login roadblocks)
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public full access to students" ON public.students FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public full access to classes" ON public.classes FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public full access to invoices" ON public.invoices FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public full access to attendance" ON public.attendance FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public full access to materials" ON public.materials FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public full access to assignments" ON public.assignments FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public full access to submissions" ON public.submissions FOR ALL USING (true) WITH CHECK (true);
