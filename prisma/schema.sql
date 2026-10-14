-- ============================================================================
-- Dream Learning Center - Production SQL DDL Schema (PostgreSQL / Supabase)
-- ============================================================================

-- Create Enums
CREATE TYPE user_role AS ENUM ('SUPER_ADMIN', 'TUTOR', 'STUDENT', 'PARENT');
CREATE TYPE gender_type AS ENUM ('MALE', 'FEMALE', 'OTHER');
CREATE TYPE syllabus_type AS ENUM ('SJKC', 'SMK', 'IGCSE', 'UEC', 'OTHER');
CREATE TYPE attendance_status AS ENUM ('PRESENT', 'ABSENT', 'LATE', 'EXCUSED');
CREATE TYPE invoice_status AS ENUM ('DRAFT', 'ISSUED', 'PAID', 'OVERDUE', 'CANCELLED');
CREATE TYPE payment_method AS ENUM ('FPX_ONLINE_BANKING', 'CREDIT_CARD', 'DUITNOW_QR', 'BANK_TRANSFER_MANUAL', 'CASH');
CREATE TYPE assignment_status AS ENUM ('DRAFT', 'PUBLISHED', 'CLOSED');
CREATE TYPE submission_status AS ENUM ('PENDING', 'SUBMITTED', 'LATE', 'GRADING_IN_PROGRESS', 'GRADED', 'RETURNED_FOR_REVISION');
CREATE TYPE material_type AS ENUM ('SLIDES_PPT', 'PDF_WORKSHEET', 'VIDEO_RECORDING', 'EXTERNAL_LINK', 'DOCUMENT');

-- 1. Users Table
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'STUDENT',
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(50),
    avatar_url TEXT,
    preferred_lang VARCHAR(10) NOT NULL DEFAULT 'en',
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- 2. Parents Table
CREATE TABLE parents (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    occupation VARCHAR(100),
    emergency_contact VARCHAR(100),
    billing_address TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- 3. Students Table
CREATE TABLE students (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    student_code VARCHAR(50) UNIQUE NOT NULL,
    ic_or_passport VARCHAR(50),
    date_of_birth DATE,
    gender gender_type NOT NULL DEFAULT 'MALE',
    school_name VARCHAR(150),
    level VARCHAR(50) NOT NULL DEFAULT 'PRIMARY_6',
    syllabus syllabus_type NOT NULL DEFAULT 'SJKC',
    medical_notes TEXT,
    emergency_phone VARCHAR(50),
    parent_id VARCHAR(36) REFERENCES parents(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- 4. Tutors Table
CREATE TABLE tutors (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tutor_code VARCHAR(50) UNIQUE NOT NULL,
    specialization TEXT[],
    hourly_rate NUMERIC(10, 2),
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- 5. Subjects & Classrooms
CREATE TABLE subjects (
    id VARCHAR(36) PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    syllabus syllabus_type NOT NULL DEFAULT 'SJKC',
    level VARCHAR(50) NOT NULL DEFAULT 'PRIMARY_6',
    color_code VARCHAR(20) NOT NULL DEFAULT '#3B82F6',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE classrooms (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    capacity INT NOT NULL DEFAULT 20,
    has_projector BOOLEAN NOT NULL DEFAULT true,
    is_online BOOLEAN NOT NULL DEFAULT false,
    meeting_link TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- 6. Classes
CREATE TABLE classes (
    id VARCHAR(36) PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    subject_id VARCHAR(36) NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
    tutor_id VARCHAR(36) NOT NULL REFERENCES tutors(id) ON DELETE RESTRICT,
    classroom_id VARCHAR(36) REFERENCES classrooms(id) ON DELETE SET NULL,
    day_of_week INT NOT NULL, -- 1=Monday .. 7=Sunday
    start_time VARCHAR(10) NOT NULL, -- "14:30"
    end_time VARCHAR(10) NOT NULL,   -- "16:00"
    start_date DATE NOT NULL,
    end_date DATE,
    max_capacity INT NOT NULL DEFAULT 25,
    monthly_fee_myr NUMERIC(10, 2) NOT NULL DEFAULT 160.00,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- 7. Enrollments
CREATE TABLE class_enrollments (
    id VARCHAR(36) PRIMARY KEY,
    student_id VARCHAR(36) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    class_id VARCHAR(36) NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    enrolled_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    is_active BOOLEAN NOT NULL DEFAULT true,
    custom_fee NUMERIC(10, 2),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_student_class UNIQUE(student_id, class_id)
);

-- 8. Attendance Tracking
CREATE TABLE attendance_records (
    id VARCHAR(36) PRIMARY KEY,
    class_id VARCHAR(36) NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    student_id VARCHAR(36) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    lesson_date DATE NOT NULL,
    status attendance_status NOT NULL DEFAULT 'PRESENT',
    remarks TEXT,
    recorded_by_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_class_student_date UNIQUE(class_id, student_id, lesson_date)
);

-- 9. Invoices & Invoice Items
CREATE TABLE invoices (
    id VARCHAR(36) PRIMARY KEY,
    invoice_number VARCHAR(100) UNIQUE NOT NULL,
    student_id VARCHAR(36) NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
    parent_id VARCHAR(36) REFERENCES parents(id) ON DELETE SET NULL,
    billing_month VARCHAR(10) NOT NULL, -- "2026-10"
    issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date DATE NOT NULL,
    subtotal_amount NUMERIC(10, 2) NOT NULL,
    discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    tax_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    total_amount NUMERIC(10, 2) NOT NULL,
    status invoice_status NOT NULL DEFAULT 'ISSUED',
    notes TEXT DEFAULT 'Dream Learning Center Official Tuition Invoice',
    issued_by_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    payment_method payment_method,
    paid_at TIMESTAMP WITH TIME ZONE,
    receipt_number VARCHAR(100) UNIQUE,
    payment_ref_code VARCHAR(150),
    slip_receipt_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE invoice_items (
    id VARCHAR(36) PRIMARY KEY,
    invoice_id VARCHAR(36) NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price NUMERIC(10, 2) NOT NULL,
    total_price NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- 10. Teaching Materials (LMS)
CREATE TABLE learning_materials (
    id VARCHAR(36) PRIMARY KEY,
    class_id VARCHAR(36) NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    tutor_id VARCHAR(36) NOT NULL REFERENCES tutors(id) ON DELETE RESTRICT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    type material_type NOT NULL DEFAULT 'PDF_WORKSHEET',
    file_url TEXT NOT NULL,
    file_size_bytes BIGINT,
    week_number INT,
    chapter_name VARCHAR(150),
    release_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    is_locked BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- 11. Assignments
CREATE TABLE assignments (
    id VARCHAR(36) PRIMARY KEY,
    class_id VARCHAR(36) NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    tutor_id VARCHAR(36) NOT NULL REFERENCES tutors(id) ON DELETE RESTRICT,
    title VARCHAR(255) NOT NULL,
    instructions TEXT,
    max_score NUMERIC(5, 2) NOT NULL DEFAULT 100.00,
    due_date TIMESTAMP WITH TIME ZONE NOT NULL,
    status assignment_status NOT NULL DEFAULT 'PUBLISHED',
    worksheet_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- 12. Homework Submissions
CREATE TABLE homework_submissions (
    id VARCHAR(36) PRIMARY KEY,
    assignment_id VARCHAR(36) NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
    student_id VARCHAR(36) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    status submission_status NOT NULL DEFAULT 'SUBMITTED',
    submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    student_notes TEXT,
    graded_by_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    graded_at TIMESTAMP WITH TIME ZONE,
    score NUMERIC(5, 2),
    tutor_feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_assignment_student UNIQUE(assignment_id, student_id)
);

-- 13. Submission Files (Multi-photo & Fabric.js annotations)
CREATE TABLE submission_files (
    id VARCHAR(36) PRIMARY KEY,
    submission_id VARCHAR(36) NOT NULL REFERENCES homework_submissions(id) ON DELETE CASCADE,
    page_index INT NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    original_file_url TEXT NOT NULL,
    file_size_bytes INT NOT NULL,
    mime_type VARCHAR(100) NOT NULL DEFAULT 'image/jpeg',
    annotated_file_url TEXT,
    annotation_json TEXT, -- Serialized Fabric.js object graph
    page_score NUMERIC(5, 2),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_submission_page UNIQUE(submission_id, page_index)
);

-- Indices for performance
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_students_parent ON students(parent_id);
CREATE INDEX idx_classes_tutor ON classes(tutor_id);
CREATE INDEX idx_classes_schedule ON classes(day_of_week, start_time);
CREATE INDEX idx_attendance_query ON attendance_records(class_id, lesson_date);
CREATE INDEX idx_invoices_student ON invoices(student_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_materials_class ON learning_materials(class_id);
CREATE INDEX idx_assignments_class ON assignments(class_id);
CREATE INDEX idx_submissions_status ON homework_submissions(status);
