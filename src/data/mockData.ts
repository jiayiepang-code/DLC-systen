import {
  StudentProfile,
  ClassItem,
  AttendanceEntry,
  InvoiceRecord,
  MaterialItem,
  AssignmentItem,
  HomeworkSubmissionItem,
  User,
} from '../types';

export interface DemoAccount {
  user: User;
  password: string;
  roleDescription: string;
  badgeColor: string;
}

// Realistic SVG Data URIs representing student handwritten homework worksheets
export const SAMPLE_HOMEWORK_PAGE_1 = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200" style="background:#ffffff; font-family:'Segoe UI', sans-serif;">
  <!-- Paper Border & Grid -->
  <rect width="900" height="1200" fill="#fcfcfc" stroke="#e2e8f0" stroke-width="2"/>
  <rect x="40" y="40" width="820" height="1120" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" rx="8"/>
  
  <!-- Header -->
  <rect x="40" y="40" width="820" height="110" fill="#f8fafc" rx="8 8 0 0"/>
  <text x="70" y="75" font-size="20" font-weight="bold" fill="#1e293b">DREAM LEARNING CENTER</text>
  <text x="70" y="100" font-size="14" fill="#64748b">Primary 6 Mathematics (SJKC Syllabus) • Unit 4: Speed and Ratio Practice Paper</text>
  <text x="70" y="125" font-size="13" font-weight="600" fill="#3b82f6">Student: Tan Wei Lun (DLC-2026-0042) | Class: P6 Advanced Maths A | Page 1 of 2</text>
  <line x1="40" y1="150" x2="860" y2="150" stroke="#e2e8f0" stroke-width="1.5"/>

  <!-- Question 1 -->
  <text x="70" y="185" font-size="16" font-weight="bold" fill="#0f172a">Q1. (4 Marks)</text>
  <text x="70" y="210" font-size="15" fill="#334155">A car travels a distance of 180 km from Ipoh to Kuala Lumpur in 2 hours and 15 minutes.</text>
  <text x="70" y="235" font-size="15" fill="#334155">Calculate the average speed of the car in km/h.</text>

  <!-- Student handwritten response Q1 -->
  <rect x="70" y="255" width="760" height="130" fill="#f8fafc" stroke="#94a3b8" stroke-dasharray="4" rx="6"/>
  <text x="90" y="285" font-size="14" fill="#64748b">[Student Solution / 学生作答区]:</text>
  <text x="110" y="320" font-size="18" font-family="'Comic Sans MS', cursive" fill="#1e3a8a">Time = 2 hours 15 min = 2.25 hours</text>
  <text x="110" y="355" font-size="18" font-family="'Comic Sans MS', cursive" fill="#1e3a8a">Average Speed = 180 km ÷ 2.25 h = 80 km/h</text>

  <!-- Question 2 -->
  <text x="70" y="425" font-size="16" font-weight="bold" fill="#0f172a">Q2. (5 Marks)</text>
  <text x="70" y="450" font-size="15" fill="#334155">The ratio of boys to girls in Dream Learning Center P6 class is 3 : 5.</text>
  <text x="70" y="475" font-size="15" fill="#334155">If there are 30 girls, how many total students are there in the class?</text>

  <!-- Student handwritten response Q2 -->
  <rect x="70" y="495" width="760" height="140" fill="#f8fafc" stroke="#94a3b8" stroke-dasharray="4" rx="6"/>
  <text x="90" y="525" font-size="14" fill="#64748b">[Student Solution / 学生作答区]:</text>
  <text x="110" y="560" font-size="18" font-family="'Comic Sans MS', cursive" fill="#1e3a8a">5 units = 30 girls  ==> 1 unit = 30 ÷ 5 = 6</text>
  <text x="110" y="595" font-size="18" font-family="'Comic Sans MS', cursive" fill="#1e3a8a">Boys = 3 × 6 = 18</text>
  <text x="110" y="625" font-size="18" font-family="'Comic Sans MS', cursive" fill="#1e3a8a">Total students = 18 + 30 = 48 students</text>

  <!-- Question 3 -->
  <text x="70" y="680" font-size="16" font-weight="bold" fill="#0f172a">Q3. (6 Marks)</text>
  <text x="70" y="705" font-size="15" fill="#334155">The diagram below shows a right-angled triangle ABC with Base AB = 12 cm and Height BC = 9 cm.</text>
  <text x="70" y="730" font-size="15" fill="#334155">(a) Find the area of the triangle. (b) If length AC is 15 cm, find the perimeter.</text>

  <!-- Diagram -->
  <polygon points="120,860 120,770 240,860" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>
  <text x="100" y="815" font-size="14" font-weight="bold" fill="#0369a1">9 cm</text>
  <text x="170" y="885" font-size="14" font-weight="bold" fill="#0369a1">12 cm</text>
  <text x="195" y="810" font-size="14" font-weight="bold" fill="#0369a1">15 cm</text>
  <text x="110" y="765" font-size="14" font-weight="bold" fill="#0f172a">A</text>
  <text x="105" y="875" font-size="14" font-weight="bold" fill="#0f172a">B</text>
  <text x="245" y="875" font-size="14" font-weight="bold" fill="#0f172a">C</text>

  <!-- Student handwritten response Q3 -->
  <rect x="290" y="750" width="540" height="150" fill="#f8fafc" stroke="#94a3b8" stroke-dasharray="4" rx="6"/>
  <text x="310" y="780" font-size="14" fill="#64748b">[Student Solution / 学生作答区]:</text>
  <text x="320" y="815" font-size="18" font-family="'Comic Sans MS', cursive" fill="#1e3a8a">(a) Area = 12 × 9 = 108 cm²</text>
  <text x="320" y="855" font-size="18" font-family="'Comic Sans MS', cursive" fill="#1e3a8a">(b) Perimeter = 12 + 9 + 15 = 36 cm</text>

  <!-- Footer Watermark -->
  <line x1="70" y1="1100" x2="830" y2="1100" stroke="#e2e8f0" stroke-width="1"/>
  <text x="70" y="1130" font-size="13" fill="#94a3b8">DLC Learning Management System • Verified Paperless Homework Pipeline 2026</text>
</svg>
`)}`;

export const SAMPLE_HOMEWORK_PAGE_2 = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200" style="background:#ffffff; font-family:'Segoe UI', sans-serif;">
  <rect width="900" height="1200" fill="#fcfcfc" stroke="#e2e8f0" stroke-width="2"/>
  <rect x="40" y="40" width="820" height="1120" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" rx="8"/>
  
  <rect x="40" y="40" width="820" height="110" fill="#f8fafc" rx="8 8 0 0"/>
  <text x="70" y="75" font-size="20" font-weight="bold" fill="#1e293b">DREAM LEARNING CENTER</text>
  <text x="70" y="100" font-size="14" fill="#64748b">Primary 6 Mathematics (SJKC Syllabus) • Unit 4: Word Problems</text>
  <text x="70" y="125" font-size="13" font-weight="600" fill="#3b82f6">Student: Tan Wei Lun (DLC-2026-0042) | Class: P6 Advanced Maths A | Page 2 of 2</text>
  <line x1="40" y1="150" x2="860" y2="150" stroke="#e2e8f0" stroke-width="1.5"/>

  <!-- Question 4 -->
  <text x="70" y="190" font-size="16" font-weight="bold" fill="#0f172a">Q4. (5 Marks) Applied Financial Problem</text>
  <text x="70" y="220" font-size="15" fill="#334155">A book originally costs RM 80. During the Year-End Promotion, a discount of 25% is given.</text>
  <text x="70" y="245" font-size="15" fill="#334155">How much did Mei Ling pay for the book after the discount?</text>

  <rect x="70" y="270" width="760" height="160" fill="#f8fafc" stroke="#94a3b8" stroke-dasharray="4" rx="6"/>
  <text x="90" y="300" font-size="14" fill="#64748b">[Student Solution]:</text>
  <text x="110" y="340" font-size="18" font-family="'Comic Sans MS', cursive" fill="#1e3a8a">Discount = 25% of RM 80 = 25/100 × 80 = RM 20</text>
  <text x="110" y="380" font-size="18" font-family="'Comic Sans MS', cursive" fill="#1e3a8a">Selling Price = RM 80 - RM 20 = RM 60</text>
  <text x="110" y="415" font-size="18" font-family="'Comic Sans MS', cursive" fill="#1e3a8a">Mei Ling paid RM 60.</text>

  <!-- Question 5 -->
  <text x="70" y="475" font-size="16" font-weight="bold" fill="#0f172a">Q5. (5 Marks) Mixed Fraction Operations</text>
  <text x="70" y="505" font-size="15" fill="#334155">Evaluate:  3 1/4 + 2 2/3 - 1 1/6</text>

  <rect x="70" y="530" width="760" height="190" fill="#f8fafc" stroke="#94a3b8" stroke-dasharray="4" rx="6"/>
  <text x="90" y="560" font-size="14" fill="#64748b">[Student Solution]:</text>
  <text x="110" y="600" font-size="18" font-family="'Comic Sans MS', cursive" fill="#1e3a8a">Common denominator = 12</text>
  <text x="110" y="635" font-size="18" font-family="'Comic Sans MS', cursive" fill="#1e3a8a">= 3 3/12 + 2 8/12 - 1 2/12</text>
  <text x="110" y="670" font-size="18" font-family="'Comic Sans MS', cursive" fill="#1e3a8a">= (3 + 2 - 1) + (3 + 8 - 2)/12 = 4 + 9/12</text>
  <text x="110" y="705" font-size="18" font-family="'Comic Sans MS', cursive" fill="#1e3a8a">= 4 3/4</text>

  <line x1="70" y1="1100" x2="830" y2="1100" stroke="#e2e8f0" stroke-width="1"/>
  <text x="70" y="1130" font-size="13" fill="#94a3b8">End of Paper • Dream Learning Center Academic Excellence Pipeline</text>
</svg>
`)}`;

// Initial Students CRM Data
export const INITIAL_STUDENTS: StudentProfile[] = [
  {
    id: 'std-emma',
    userId: 'u-std-emma',
    user: {
      id: 'u-std-emma',
      email: 'emma.wong@dlc.edu.my',
      role: 'STUDENT',
      firstName: 'Emma',
      lastName: 'Wong',
      phoneNumber: '+60 12-445 8990',
      preferredLang: 'en',
    },
    studentCode: 'S24-0003',
    idCardNo: 'S24-0003',
    alternateName: '黄晓敏',
    icOrPassport: '180127-01-4768',
    dob: '27/01/2018',
    gender: 'FEMALE',
    race: 'Chinese',
    religion: 'Buddhist',
    joinDate: '27/06/2024',
    leaveDate: '-',
    studentGroup: '-',
    agent: '-',
    schoolName: 'St. Renaud Kindergarten',
    level: 'TADIKA_6YO',
    syllabus: 'TADIKA',
    addressLine1: 'No. 70, Jasmine Street 2',
    addressLine2: 'Spring Residence',
    city: 'Johor Bahru',
    postcode: '81100',
    country: 'Malaysia',
    area: 'Tebrau',
    parentId: 'p-emma',
    parentName: 'Mr. Wong Teck Lim (黄德林)',
    parentPhone: '+60 12-888 9900',
    relationship: 'Father',
    enrolledClasses: ['cls-5'],
    packageId: 'pkg-single',
    enrolledSubjects: ['bc'],
    preferredTimeSlot: '10:00 - 12:00',
    startDate: '2026-10-12',
    attendanceRate: 100,
    monthlyFee: 300,
    unpaidTuition: 300,
    status: 'Active',
  },
  {
    id: 'std-abu',
    userId: 'u-std-abu',
    user: {
      id: 'u-std-abu',
      email: 'abu.ali@dlc.edu.my',
      role: 'STUDENT',
      firstName: 'Abu',
      lastName: 'Bin Ali',
      phoneNumber: '+60 19-332 1122',
      preferredLang: 'ms',
    },
    studentCode: 'S24-0001',
    idCardNo: 'S24-0001',
    alternateName: '-',
    icOrPassport: '140315-10-6621',
    dob: '15/03/2014',
    gender: 'MALE',
    race: 'Malay',
    religion: 'Islam',
    joinDate: '10/01/2024',
    leaveDate: '-',
    studentGroup: 'Group Alpha',
    agent: '-',
    schoolName: 'SK Taman Melawati',
    level: 'PRIMARY_6',
    syllabus: 'SK',
    addressLine1: 'No. 12, Jalan Melati 4',
    addressLine2: 'Taman Melawati',
    city: 'Kuala Lumpur',
    postcode: '53100',
    country: 'Malaysia',
    area: 'Ulu Klang',
    parentId: 'p-abu',
    parentName: 'Encik Ali bin Hassan',
    parentPhone: '+60 19-556 7788',
    relationship: 'Father',
    enrolledClasses: ['cls-6'],
    packageId: 'pkg-sk-full',
    attendanceRate: 97,
    monthlyFee: 360,
    unpaidTuition: 0,
    status: 'Active',
  },
  {
    id: 'std-lisa',
    userId: 'u-std-lisa',
    user: {
      id: 'u-std-lisa',
      email: 'lisa.chen@dlc.edu.my',
      role: 'STUDENT',
      firstName: 'Lisa',
      lastName: 'Chen',
      phoneNumber: '+60 17-662 3344',
      preferredLang: 'en',
    },
    studentCode: 'S24-0004',
    idCardNo: 'S24-0004',
    alternateName: '陈丽莎',
    icOrPassport: '110908-10-8812',
    dob: '08/09/2011',
    gender: 'FEMALE',
    race: 'Chinese',
    religion: 'Christian',
    joinDate: '15/03/2024',
    leaveDate: '-',
    studentGroup: '-',
    agent: '-',
    schoolName: 'SMK Damansara Utama',
    level: 'FORM_3',
    syllabus: 'SMK',
    addressLine1: 'A-12-08, Palm Spring Damansara',
    addressLine2: 'Jalan PJU 3/29, Kota Damansara',
    city: 'Petaling Jaya',
    postcode: '47810',
    country: 'Malaysia',
    area: 'Petaling',
    parentId: 'p-lisa',
    parentName: 'Mdm. Grace Tan (陈秀恩)',
    parentPhone: '+60 12-334 5566',
    relationship: 'Mother',
    enrolledClasses: ['cls-4'],
    attendanceRate: 94,
    monthlyFee: 180,
    unpaidTuition: 180,
    status: 'Active',
  },
  {
    id: 'std-peter',
    userId: 'u-std-peter',
    user: {
      id: 'u-std-peter',
      email: 'peter.chong@dlc.edu.my',
      role: 'STUDENT',
      firstName: 'Peter',
      lastName: 'Ad. Chong',
      phoneNumber: '+60 18-992 4433',
      preferredLang: 'en',
    },
    studentCode: 'S24-0005',
    idCardNo: 'S24-0005',
    alternateName: '张彼得',
    icOrPassport: '180812-14-5511',
    dob: '12/08/2018',
    gender: 'MALE',
    race: 'Chinese',
    religion: 'Christian',
    joinDate: '01/07/2024',
    leaveDate: '-',
    studentGroup: '-',
    agent: '-',
    schoolName: 'Little Caliphs Kindergarten',
    level: 'TADIKA_6YO',
    syllabus: 'TADIKA',
    addressLine1: 'No. 45, Jalan Anggerik 5',
    addressLine2: 'Bandar Botanic',
    city: 'Klang',
    postcode: '41200',
    country: 'Malaysia',
    area: 'Klang',
    parentId: 'p-peter',
    parentName: 'Mr. Chong Kai Shen (张凯森)',
    parentPhone: '+60 18-223 9988',
    relationship: 'Father',
    enrolledClasses: ['cls-5'],
    attendanceRate: 98,
    monthlyFee: 260,
    unpaidTuition: 0,
    status: 'Active',
  },
  {
    id: 'std-1',
    userId: 'u-std-1',
    user: {
      id: 'u-std-1',
      email: 'tan.weilun@dlc.edu.my',
      role: 'STUDENT',
      firstName: 'Wei Lun',
      lastName: 'Tan (陈伟伦)',
      phoneNumber: '+60 12-345 6789',
      preferredLang: 'zh-CN',
    },
    studentCode: 'DLC-2026-0042',
    idCardNo: 'DLC-2026-0042',
    alternateName: '陈伟伦',
    icOrPassport: '140512-10-5231',
    dob: '12/05/2014',
    gender: 'MALE',
    race: 'Chinese',
    religion: 'Buddhist',
    joinDate: '02/01/2024',
    leaveDate: '-',
    studentGroup: 'P6 Elite',
    agent: '-',
    schoolName: 'SJK (C) Puay Chai 2',
    level: 'PRIMARY_6',
    syllabus: 'SJKC',
    addressLine1: 'No. 88, Jalan SS 2/64',
    addressLine2: 'SS 2',
    city: 'Petaling Jaya',
    postcode: '47300',
    country: 'Malaysia',
    area: 'Petaling',
    parentId: 'p-1',
    parentName: 'Mr. Tan Hock Seng (陈福成)',
    parentPhone: '+60 19-882 1234',
    relationship: 'Father',
    enrolledClasses: ['cls-1', 'cls-2', 'cls-mon-bc-1', 'cls-tue-bm-1', 'cls-wed-bi-1', 'cls-thu-math-1', 'cls-fri-sci-1'],
    packageId: 'pkg-sjkc-full',
    enrolledSubjects: ['bc', 'bm', 'bi', 'math', 'sci'],
    preferredTimeSlot: '09:00 - 11:00',
    startDate: '2026-10-12',
    scheduledDateSessions: [
      {
        id: 'sess-1-1',
        studentId: 'std-1',
        studentName: 'Tan Wei Lun',
        packageId: 'pkg-sjkc-full',
        subjectId: 'bc',
        subjectName: 'Bahasa Cina Chinese (BC)',
        specificDate: '2026-10-12',
        dayOfWeek: 1,
        dayName: 'Monday',
        timeSlot: '09:00 - 11:00',
        startTime: '09:00',
        endTime: '11:00',
        classroom: 'Room Confucius (A-101)',
        tutorName: 'Teacher Cindy Wong (黄老师)',
        status: 'SCHEDULED',
        classId: 'cls-mon-bc-1',
      },
      {
        id: 'sess-1-2',
        studentId: 'std-1',
        studentName: 'Tan Wei Lun',
        packageId: 'pkg-sjkc-full',
        subjectId: 'bm',
        subjectName: 'Bahasa Melayu Malay (BM)',
        specificDate: '2026-10-13',
        dayOfWeek: 2,
        dayName: 'Tuesday',
        timeSlot: '09:00 - 11:00',
        startTime: '09:00',
        endTime: '11:00',
        classroom: 'Room Hang Tuah (A-102)',
        tutorName: 'Cikgu Farah Nadia',
        status: 'SCHEDULED',
        classId: 'cls-tue-bm-1',
      },
      {
        id: 'sess-1-3',
        studentId: 'std-1',
        studentName: 'Tan Wei Lun',
        packageId: 'pkg-sjkc-full',
        subjectId: 'bi',
        subjectName: 'Bahasa Inggeris English (BI)',
        specificDate: '2026-10-14',
        dayOfWeek: 3,
        dayName: 'Wednesday',
        timeSlot: '09:00 - 11:00',
        startTime: '09:00',
        endTime: '11:00',
        classroom: 'Room Shakespeare (B-201)',
        tutorName: 'Teacher Jennifer Smith',
        status: 'SCHEDULED',
        classId: 'cls-wed-bi-1',
      },
      {
        id: 'sess-1-4',
        studentId: 'std-1',
        studentName: 'Tan Wei Lun',
        packageId: 'pkg-sjkc-full',
        subjectId: 'math',
        subjectName: 'Matematik Mathematics (Maths)',
        specificDate: '2026-10-15',
        dayOfWeek: 4,
        dayName: 'Thursday',
        timeSlot: '09:00 - 11:00',
        startTime: '09:00',
        endTime: '11:00',
        classroom: 'Room Newton (A-101)',
        tutorName: 'Teacher Lily Ong (王老师)',
        status: 'SCHEDULED',
        classId: 'cls-thu-math-1',
      },
      {
        id: 'sess-1-5',
        studentId: 'std-1',
        studentName: 'Tan Wei Lun',
        packageId: 'pkg-sjkc-full',
        subjectId: 'sci',
        subjectName: 'Sains Science (Science)',
        specificDate: '2026-10-16',
        dayOfWeek: 5,
        dayName: 'Friday',
        timeSlot: '09:00 - 11:00',
        startTime: '09:00',
        endTime: '11:00',
        classroom: 'Room Edison (Lab-2)',
        tutorName: 'Mr. David Tan (陈老师)',
        status: 'SCHEDULED',
        classId: 'cls-fri-sci-1',
      },
    ],
    attendanceRate: 98,
    monthlyFee: 450,
  },
  {
    id: 'std-2',
    userId: 'u-std-2',
    user: {
      id: 'u-std-2',
      email: 'chong.meixin@dlc.edu.my',
      role: 'STUDENT',
      firstName: 'Mei Xin',
      lastName: 'Chong (张美欣)',
      phoneNumber: '+60 17-223 9988',
      preferredLang: 'en',
    },
    studentCode: 'DLC-2026-0043',
    icOrPassport: '140822-14-6102',
    gender: 'FEMALE',
    schoolName: 'SJK (C) Kuen Cheng 1',
    level: 'PRIMARY_6',
    syllabus: 'SJKC',
    parentId: 'p-2',
    parentName: 'Mdm. Lee Siew Ling (李秀玲)',
    parentPhone: '+60 12-991 4321',
    enrolledClasses: ['cls-1', 'cls-3'],
    attendanceRate: 95,
    monthlyFee: 320,
  },
  {
    id: 'std-3',
    userId: 'u-std-3',
    user: {
      id: 'u-std-3',
      email: 'hafiz.irfan@dlc.edu.my',
      role: 'STUDENT',
      firstName: 'Hafiz',
      lastName: 'bin Irfan',
      phoneNumber: '+60 16-778 1122',
      preferredLang: 'ms',
    },
    studentCode: 'DLC-2026-0055',
    icOrPassport: '110309-10-8877',
    gender: 'MALE',
    schoolName: 'SMK Damansara Utama',
    level: 'FORM_3',
    syllabus: 'SMK',
    parentId: 'p-3',
    parentName: 'Encik Irfan bin Zakaria',
    parentPhone: '+60 13-332 5566',
    enrolledClasses: ['cls-4'],
    attendanceRate: 92,
    monthlyFee: 180,
  },
  {
    id: 'std-4',
    userId: 'u-std-4',
    user: {
      id: 'u-std-4',
      email: 'lim.ziqing@dlc.edu.my',
      role: 'STUDENT',
      firstName: 'Zi Qing',
      lastName: 'Lim (林芷晴)',
      phoneNumber: '+60 11-4029 8811',
      preferredLang: 'zh-CN',
    },
    studentCode: 'DLC-2026-0060',
    icOrPassport: '141103-10-7744',
    gender: 'FEMALE',
    schoolName: 'SJK (C) Yuk Chai',
    level: 'PRIMARY_6',
    syllabus: 'SJKC',
    parentId: 'p-1', // Sibling of Tan Wei Lun
    parentName: 'Mr. Tan Hock Seng (陈福成)',
    parentPhone: '+60 19-882 1234',
    enrolledClasses: ['cls-1', 'cls-2'],
    attendanceRate: 100,
    monthlyFee: 290, // Discounted sibling fee
  },
  {
    id: 'std-5',
    userId: 'u-std-5',
    user: {
      id: 'u-std-5',
      email: 'khoo.xuanxuan@dlc.edu.my',
      role: 'STUDENT',
      firstName: 'Xuan Xuan',
      lastName: 'Khoo (邱萱萱)',
      phoneNumber: '+60 12-771 9090',
      preferredLang: 'zh-CN',
    },
    studentCode: 'DLC-2026-0071',
    icOrPassport: '200412-10-1122',
    gender: 'FEMALE',
    schoolName: 'Tadika Star Kids Preschool (蒲种幼教)',
    level: 'TADIKA_6YO',
    syllabus: 'TADIKA',
    parentId: 'p-5',
    parentName: 'Mdm. Joanne Tan (陈妈妈)',
    parentPhone: '+60 12-771 9090',
    enrolledClasses: ['cls-5'],
    attendanceRate: 100,
    monthlyFee: 150,
  },
  {
    id: 'std-6',
    userId: 'u-std-6',
    user: {
      id: 'u-std-6',
      email: 'danish.danial@dlc.edu.my',
      role: 'STUDENT',
      firstName: 'Ahmad Danish',
      lastName: 'bin Danial',
      phoneNumber: '+60 18-990 4321',
      preferredLang: 'ms',
    },
    studentCode: 'DLC-2026-0075',
    icOrPassport: '160819-10-3344',
    gender: 'MALE',
    schoolName: 'SK Damansara Jaya',
    level: 'PRIMARY_4',
    syllabus: 'SK',
    parentId: 'p-6',
    parentName: 'Encik Danial Hakim',
    parentPhone: '+60 18-990 4321',
    enrolledClasses: ['cls-6'],
    attendanceRate: 96,
    monthlyFee: 160,
  },
];

// Official Tuition Packages & Pricing
export interface CoursePackage {
  id: string;
  name: string;
  nameMalay: string;
  frequency: string;
  duration: string;
  monthlyFeeMYR: number;
  description: string;
}

export const OFFICIAL_COURSE_PACKAGES: CoursePackage[] = [
  {
    id: 'pkg-single',
    name: 'Primary Single Subject (group tuition)',
    nameMalay: 'Pakej 1 Subjek (Tuisyen Berkumpulan)',
    frequency: '1 week 1 time, 4 times a month',
    duration: '1 session = 2 hours',
    monthlyFeeMYR: 100,
    description: '1 subject (Bahasa Cina / Bahasa Melayu / Bahasa Inggeris / Matematik / Sains)',
  },
  {
    id: 'pkg-sk-full',
    name: 'SK Primary Full Subjects (group tuition)',
    nameMalay: 'Pakej Penuh Subjek SK Sekolah Kebangsaan',
    frequency: 'Full weekly syllabus',
    duration: '2 hours per session',
    monthlyFeeMYR: 360,
    description: 'All core subjects for SK syllabus students',
  },
  {
    id: 'pkg-sjkc-full',
    name: 'SJKC Primary Full Subjects (group tuition)',
    nameMalay: 'Pakej Penuh Subjek SJKC Sekolah Jenis Kebangsaan Cina',
    frequency: 'Full weekly syllabus',
    duration: '2 hours per session',
    monthlyFeeMYR: 450,
    description: 'All 5 core subjects: BC, BM, BI, Matematik, Sains',
  },
];

export const OFFICIAL_SUBJECTS = [
  { id: 'bc', name: 'Bahasa Cina Chinese (BC)', shortName: 'Bahasa Cina', day: 'Monday (Isnin)', dayOfWeek: 1, color: '#3B82F6' },
  { id: 'bm', name: 'Bahasa Melayu Malay (BM)', shortName: 'Bahasa Melayu', day: 'Tuesday (Selasa)', dayOfWeek: 2, color: '#10B981' },
  { id: 'bi', name: 'Bahasa Inggeris English (BI)', shortName: 'Bahasa Inggeris', day: 'Wednesday (Rabu)', dayOfWeek: 3, color: '#8B5CF6' },
  { id: 'math', name: 'Matematik Mathematics (Maths)', shortName: 'Matematik', day: 'Thursday (Khamis)', dayOfWeek: 4, color: '#F59E0B' },
  { id: 'sci', name: 'Sains Science (Science)', shortName: 'Sains', day: 'Friday (Jumaat)', dayOfWeek: 5, color: '#EC4899' },
  { id: 'sat', name: 'Saturday Consultation (Confirm: 011-6861 9946)', shortName: 'Saturday Special', day: 'Saturday (Sabtu)', dayOfWeek: 6, color: '#06B6D4' },
];

export const OFFICIAL_TIME_SLOTS = [
  { id: 'slot-1', label: '9:00 AM - 11:00 AM (9AM-11AM)', startTime: '09:00', endTime: '11:00' },
  { id: 'slot-2', label: '11:00 AM - 1:00 PM (11AM-1PM)', startTime: '11:00', endTime: '13:00' },
  { id: 'slot-3', label: '1:00 PM - 3:00 PM (1PM-3PM)', startTime: '13:00', endTime: '15:00' },
  { id: 'slot-4', label: '3:00 PM - 5:00 PM (3PM-5PM)', startTime: '15:00', endTime: '17:00' },
];

// Classes & Timetable (Aligned with Official Center Schedule)
export const INITIAL_CLASSES: ClassItem[] = [
  // Monday: Bahasa Cina BC
  {
    id: 'cls-mon-bc-1',
    code: 'MON-BC-0900',
    name: 'Isnin Monday - Bahasa Cina BC (Morning Slot 1)',
    subject: 'Bahasa Cina Chinese (BC)',
    syllabus: 'SJKC',
    level: 'PRIMARY_6',
    tutorId: 'tut-1',
    tutorName: 'Teacher Cindy Wong (黄老师)',
    classroom: 'Room Confucius (A-101)',
    dayOfWeek: 1,
    dayName: 'Monday',
    startTime: '09:00',
    endTime: '11:00',
    maxCapacity: 20,
    enrolledCount: 16,
    monthlyFeeMYR: 100,
    colorCode: '#3B82F6',
  },
  {
    id: 'cls-mon-bc-2',
    code: 'MON-BC-1500',
    name: 'Isnin Monday - Bahasa Cina BC (Afternoon Slot 4)',
    subject: 'Bahasa Cina Chinese (BC)',
    syllabus: 'SJKC',
    level: 'PRIMARY_5',
    tutorId: 'tut-1',
    tutorName: 'Teacher Cindy Wong (黄老师)',
    classroom: 'Room Confucius (A-101)',
    dayOfWeek: 1,
    dayName: 'Monday',
    startTime: '15:00',
    endTime: '17:00',
    maxCapacity: 20,
    enrolledCount: 18,
    monthlyFeeMYR: 100,
    colorCode: '#3B82F6',
  },

  // Tuesday: Bahasa Melayu BM
  {
    id: 'cls-tue-bm-1',
    code: 'TUE-BM-0900',
    name: 'Selasa Tuesday - Bahasa Melayu BM (Morning Slot 1)',
    subject: 'Bahasa Melayu Malay (BM)',
    syllabus: 'SJKC',
    level: 'PRIMARY_6',
    tutorId: 'tut-3',
    tutorName: 'Cikgu Farah Nadia',
    classroom: 'Room Hang Tuah (A-102)',
    dayOfWeek: 2,
    dayName: 'Tuesday',
    startTime: '09:00',
    endTime: '11:00',
    maxCapacity: 20,
    enrolledCount: 15,
    monthlyFeeMYR: 100,
    colorCode: '#10B981',
  },
  {
    id: 'cls-tue-bm-2',
    code: 'TUE-BM-1500',
    name: 'Selasa Tuesday - Bahasa Melayu BM (Afternoon Slot 4)',
    subject: 'Bahasa Melayu Malay (BM)',
    syllabus: 'SK',
    level: 'PRIMARY_4',
    tutorId: 'tut-3',
    tutorName: 'Cikgu Farah Nadia',
    classroom: 'Room Hang Tuah (A-102)',
    dayOfWeek: 2,
    dayName: 'Tuesday',
    startTime: '15:00',
    endTime: '17:00',
    maxCapacity: 20,
    enrolledCount: 14,
    monthlyFeeMYR: 100,
    colorCode: '#10B981',
  },

  // Wednesday: Bahasa Inggeris BI
  {
    id: 'cls-wed-bi-1',
    code: 'WED-BI-0900',
    name: 'Rabu Wednesday - Bahasa Inggeris BI (Morning Slot 1)',
    subject: 'Bahasa Inggeris English (BI)',
    syllabus: 'SJKC',
    level: 'PRIMARY_6',
    tutorId: 'tut-2',
    tutorName: 'Teacher Jennifer Smith',
    classroom: 'Room Shakespeare (B-201)',
    dayOfWeek: 3,
    dayName: 'Wednesday',
    startTime: '09:00',
    endTime: '11:00',
    maxCapacity: 20,
    enrolledCount: 17,
    monthlyFeeMYR: 100,
    colorCode: '#8B5CF6',
  },
  {
    id: 'cls-wed-bi-2',
    code: 'WED-BI-1500',
    name: 'Rabu Wednesday - Bahasa Inggeris BI (Afternoon Slot 4)',
    subject: 'Bahasa Inggeris English (BI)',
    syllabus: 'SK',
    level: 'PRIMARY_5',
    tutorId: 'tut-2',
    tutorName: 'Teacher Jennifer Smith',
    classroom: 'Room Shakespeare (B-201)',
    dayOfWeek: 3,
    dayName: 'Wednesday',
    startTime: '15:00',
    endTime: '17:00',
    maxCapacity: 20,
    enrolledCount: 16,
    monthlyFeeMYR: 100,
    colorCode: '#8B5CF6',
  },

  // Thursday: Matematik Maths
  {
    id: 'cls-thu-math-1',
    code: 'THU-MATH-0900',
    name: 'Khamis Thursday - Matematik Maths (Morning Slot 1)',
    subject: 'Matematik Mathematics (Maths)',
    syllabus: 'SJKC',
    level: 'PRIMARY_6',
    tutorId: 'tut-1',
    tutorName: 'Teacher Cindy Wong (黄老师)',
    classroom: 'Room Newton (A-101)',
    dayOfWeek: 4,
    dayName: 'Thursday',
    startTime: '09:00',
    endTime: '11:00',
    maxCapacity: 20,
    enrolledCount: 19,
    monthlyFeeMYR: 100,
    colorCode: '#F59E0B',
  },
  {
    id: 'cls-thu-math-2',
    code: 'THU-MATH-1500',
    name: 'Khamis Thursday - Matematik Maths (Afternoon Slot 4)',
    subject: 'Matematik Mathematics (Maths)',
    syllabus: 'SJKC',
    level: 'PRIMARY_5',
    tutorId: 'tut-1',
    tutorName: 'Teacher Cindy Wong (黄老师)',
    classroom: 'Room Newton (A-101)',
    dayOfWeek: 4,
    dayName: 'Thursday',
    startTime: '15:00',
    endTime: '17:00',
    maxCapacity: 20,
    enrolledCount: 18,
    monthlyFeeMYR: 100,
    colorCode: '#F59E0B',
  },

  // Friday: Sains Science
  {
    id: 'cls-fri-sci-1',
    code: 'FRI-SCI-0900',
    name: 'Jumaat Friday - Sains Science (Morning Slot 1)',
    subject: 'Sains Science (Science)',
    syllabus: 'SJKC',
    level: 'PRIMARY_6',
    tutorId: 'tut-2',
    tutorName: 'Master Kenji Koh (许老师)',
    classroom: 'Room Galileo (B-201)',
    dayOfWeek: 5,
    dayName: 'Friday',
    startTime: '09:00',
    endTime: '11:00',
    maxCapacity: 20,
    enrolledCount: 16,
    monthlyFeeMYR: 100,
    colorCode: '#EC4899',
  },
  {
    id: 'cls-fri-sci-2',
    code: 'FRI-SCI-1500',
    name: 'Jumaat Friday - Sains Science (Afternoon Slot 4)',
    subject: 'Sains Science (Science)',
    syllabus: 'SK',
    level: 'PRIMARY_4',
    tutorId: 'tut-2',
    tutorName: 'Master Kenji Koh (许老师)',
    classroom: 'Room Galileo (B-201)',
    dayOfWeek: 5,
    dayName: 'Friday',
    startTime: '15:00',
    endTime: '17:00',
    maxCapacity: 20,
    enrolledCount: 15,
    monthlyFeeMYR: 100,
    colorCode: '#EC4899',
  },

  // Saturday: Special / Confirmation
  {
    id: 'cls-sat-conf-1',
    code: 'SAT-CUSTOM-0900',
    name: 'Sabtu Saturday - Custom Subject (Contact 011-6861 9946 to confirm)',
    subject: 'Saturday Special Consultation',
    syllabus: 'SJKC',
    level: 'PRIMARY_6',
    tutorId: 'tut-1',
    tutorName: 'Dream Learning Center Tutor Team',
    classroom: 'Room Eureka (Main Hall)',
    dayOfWeek: 6,
    dayName: 'Saturday',
    startTime: '09:00',
    endTime: '11:00',
    maxCapacity: 25,
    enrolledCount: 12,
    monthlyFeeMYR: 100,
    colorCode: '#06B6D4',
  },
];

// Attendance Mock Entries for Class 1 Today
export const INITIAL_ATTENDANCE: AttendanceEntry[] = [
  {
    id: 'att-1',
    classId: 'cls-1',
    studentId: 'std-1',
    studentName: 'Tan Wei Lun (陈伟伦)',
    studentCode: 'DLC-2026-0042',
    lessonDate: '2026-10-08',
    status: 'PRESENT',
  },
  {
    id: 'att-2',
    classId: 'cls-1',
    studentId: 'std-2',
    studentName: 'Mei Xin Chong (张美欣)',
    studentCode: 'DLC-2026-0043',
    lessonDate: '2026-10-08',
    status: 'PRESENT',
  },
  {
    id: 'att-3',
    classId: 'cls-1',
    studentId: 'std-4',
    studentName: 'Zi Qing Lim (林芷晴)',
    studentCode: 'DLC-2026-0060',
    lessonDate: '2026-10-08',
    status: 'ABSENT',
    remarks: 'Sick leave (MC pending)',
  },
];

// Invoices & Receipts
export const INITIAL_INVOICES: InvoiceRecord[] = [
  {
    id: 'inv-emma-1',
    invoiceNumber: 'DLC-INV-2026-05',
    studentId: 'std-emma',
    studentName: 'Emma Wong (黄晓敏)',
    parentName: 'Mr. Wong Teck Lim (黄德林)',
    parentPhone: '+60 12-888 9900',
    billingMonth: 'October 2026',
    issueDate: '2026-10-01',
    dueDate: '2026-10-15',
    subtotalAmount: 300.0,
    discountAmount: 0.0,
    taxAmount: 0.0,
    totalAmount: 300.0,
    status: 'PENDING',
    items: [
      {
        id: 'item-e1',
        title: 'Kindergarten Phonics & Literacy (K1)',
        quantity: 1,
        unitPrice: 300.0,
        totalPrice: 300.0,
      },
    ],
  },
  {
    id: 'inv-1',
    invoiceNumber: 'DLC-INV-2026-01',
    studentId: 'std-1',
    studentName: 'Tan Wei Lun (陈伟伦)',
    parentName: 'Mr. Tan Hock Seng (陈福成)',
    parentPhone: '+60 19-882 1234',
    billingMonth: 'October 2026',
    issueDate: '2026-10-01',
    dueDate: '2026-10-10',
    subtotalAmount: 320.0,
    discountAmount: 0.0,
    taxAmount: 0.0,
    totalAmount: 320.0,
    status: 'PAID',
    paymentMethod: 'FPX_ONLINE_BANKING',
    paidAt: '2026-10-04 14:28:10',
    receiptNumber: 'DLC-2026-01',
    referenceId: 'REF-20261004-8821',
    payerName: 'Mr. Tan Hock Seng (陈福成)',
    recipientAccount: '71200326568',
    recipientBank: 'Maybank',
    notes: 'Tuition fees for October 2026. Paid in full via Maybank online transfer.',
    items: [
      {
        id: 'item-1',
        title: 'P6 SJKC Advanced Mathematics (Alpha)',
        quantity: 1,
        unitPrice: 160.0,
        totalPrice: 160.0,
      },
      {
        id: 'item-2',
        title: 'P6 SJKC Science & Experiments',
        quantity: 1,
        unitPrice: 160.0,
        totalPrice: 160.0,
      },
    ],
  },
  {
    id: 'inv-2',
    invoiceNumber: 'DLC-INV-2026-02',
    studentId: 'std-2',
    studentName: 'Mei Xin Chong (张美欣)',
    parentName: 'Mdm. Lee Siew Ling (李秀玲)',
    parentPhone: '+60 12-991 4321',
    billingMonth: 'October 2026',
    issueDate: '2026-10-01',
    dueDate: '2026-10-10',
    subtotalAmount: 320.0,
    discountAmount: 0.0,
    taxAmount: 0.0,
    totalAmount: 320.0,
    status: 'ISSUED',
    receiptNumber: 'DLC-2026-02',
    referenceId: 'REF-20261001-3419',
    payerName: 'Mdm. Lee Siew Ling (李秀玲)',
    notes: '',
    items: [
      {
        id: 'item-3',
        title: 'P6 SJKC Advanced Mathematics (Alpha) - October',
        quantity: 1,
        unitPrice: 160.0,
        totalPrice: 160.0,
      },
      {
        id: 'item-4',
        title: 'P6 Bahasa Melayu & Tatabahasa Express - October',
        quantity: 1,
        unitPrice: 160.0,
        totalPrice: 160.0,
      },
    ],
  },
  {
    id: 'inv-3',
    invoiceNumber: 'DLC-INV-2026-03',
    studentId: 'std-3',
    studentName: 'Hafiz bin Irfan',
    parentName: 'Encik Irfan bin Zakaria',
    parentPhone: '+60 13-332 5566',
    billingMonth: 'October 2026',
    issueDate: '2026-10-01',
    dueDate: '2026-10-10',
    subtotalAmount: 180.0,
    discountAmount: 0.0,
    taxAmount: 0.0,
    totalAmount: 180.0,
    status: 'OVERDUE',
    receiptNumber: 'DLC-2026-03',
    referenceId: 'REF-20261001-9012',
    payerName: 'Encik Irfan bin Zakaria',
    notes: '',
    items: [
      {
        id: 'item-5',
        title: 'Form 3 PT3 Mathematics & Problem Solving - October',
        quantity: 1,
        unitPrice: 180.0,
        totalPrice: 180.0,
      },
    ],
  },
];

// LMS Materials
export const INITIAL_MATERIALS: MaterialItem[] = [
  {
    id: 'mat-1',
    classId: 'cls-1',
    className: 'P6 SJKC Advanced Mathematics',
    subject: 'Mathematics',
    title: 'Unit 4 Speed & Ratio Mastery Notes & Model Questions',
    chapter: 'Chapter 4: Speed and Ratio',
    weekNumber: 40,
    type: 'PDF_WORKSHEET',
    fileSize: '2.4 MB',
    downloadUrl: '#',
    releaseDate: '2026-10-01',
    isLocked: false,
  },
  {
    id: 'mat-2',
    classId: 'cls-1',
    className: 'P6 SJKC Advanced Mathematics',
    subject: 'Mathematics',
    title: 'Lecture Slides: Geometry, Angles & 2D Shapes Step-by-Step',
    chapter: 'Chapter 5: Geometry & Angles',
    weekNumber: 41,
    type: 'SLIDES_PPT',
    fileSize: '8.1 MB',
    downloadUrl: '#',
    releaseDate: '2026-10-12',
    isLocked: true,
  },
  {
    id: 'mat-3',
    classId: 'cls-2',
    className: 'P6 SJKC Science & Experiments',
    subject: 'Science',
    title: 'Laboratory Video: Reflection and Refraction of Light Phenomena',
    chapter: 'Theme 3: Physical Science',
    weekNumber: 40,
    type: 'VIDEO_RECORDING',
    fileSize: '45.2 MB',
    downloadUrl: '#',
    releaseDate: '2026-10-05',
    isLocked: false,
  },
];

// Homework Assignments
export const INITIAL_ASSIGNMENTS: AssignmentItem[] = [
  {
    id: 'asg-1',
    classId: 'cls-1',
    className: 'P6 SJKC Advanced Mathematics',
    tutorName: 'Teacher Cindy Wong (黄老师)',
    title: 'Unit 4: Speed, Ratio & Applied Geometry Practice Paper',
    instructions:
      'Please solve Questions 1 to 5 clearly with full working steps. Take clear top-down photos with your phone camera, reorder pages if needed, and submit via the portal before Saturday.',
    dueDate: '2026-10-10 23:59',
    maxScore: 100,
    worksheetUrl: '#',
    submissionsCount: 12,
    totalStudents: 16,
  },
];

// Initial Submissions
export const INITIAL_SUBMISSIONS: HomeworkSubmissionItem[] = [
  {
    id: 'sub-1',
    assignmentId: 'asg-1',
    assignmentTitle: 'Unit 4: Speed, Ratio & Applied Geometry Practice Paper',
    studentId: 'std-1',
    studentName: 'Tan Wei Lun (陈伟伦)',
    studentCode: 'DLC-2026-0042',
    submittedAt: '2026-10-07 19:42',
    status: 'SUBMITTED',
    maxScore: 100,
    studentNotes:
      'Teacher Cindy, for Question 3(a) I calculated the area, but I was not sure if I should have used 1/2 × base × height.',
    pages: [
      {
        id: 'p-1',
        pageIndex: 0,
        originalName: 'IMG_20261007_01.jpg',
        originalUrl: SAMPLE_HOMEWORK_PAGE_1,
        compressedSizeKb: 482,
        originalSizeKb: 6840,
      },
      {
        id: 'p-2',
        pageIndex: 1,
        originalName: 'IMG_20261007_02.jpg',
        originalUrl: SAMPLE_HOMEWORK_PAGE_2,
        compressedSizeKb: 512,
        originalSizeKb: 7210,
      },
    ],
  },
  {
    id: 'sub-2',
    assignmentId: 'asg-1',
    assignmentTitle: 'Unit 4: Speed, Ratio & Applied Geometry Practice Paper',
    studentId: 'std-2',
    studentName: 'Mei Xin Chong (张美欣)',
    studentCode: 'DLC-2026-0043',
    submittedAt: '2026-10-06 21:15',
    status: 'GRADED',
    score: 95,
    maxScore: 100,
    tutorFeedback:
      '🌟 Excellent performance, Mei Xin! Your handwriting and step-by-step solutions are very neat. Keep up the high standard!',
    studentNotes: 'Completed all 5 questions.',
    pages: [
      {
        id: 'p-3',
        pageIndex: 0,
        originalName: 'Homework_Page1.jpg',
        originalUrl: SAMPLE_HOMEWORK_PAGE_1,
        compressedSizeKb: 490,
        originalSizeKb: 6500,
        pageScore: 48,
      },
      {
        id: 'p-4',
        pageIndex: 1,
        originalName: 'Homework_Page2.jpg',
        originalUrl: SAMPLE_HOMEWORK_PAGE_2,
        compressedSizeKb: 505,
        originalSizeKb: 6800,
        pageScore: 47,
      },
    ],
  },
];

// Pre-configured official demo accounts for quick 1-click testing
export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    user: {
      id: 'usr-admin-1',
      email: 'admin@dlc.edu.my',
      role: 'SUPER_ADMIN',
      firstName: 'Kuan Yew',
      lastName: 'Principal Lim (林校长)',
      phoneNumber: '+60 12-888 9900',
      preferredLang: 'zh-CN',
    },
    password: 'admin123',
    roleDescription: 'Super Admin • Full Financial & Operational Oversight',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  {
    user: {
      id: 'usr-tutor-1',
      email: 'cindy.wong@dlc.edu.my',
      role: 'TUTOR',
      firstName: 'Cindy',
      lastName: 'Teacher Wong (黄老师)',
      phoneNumber: '+60 17-555 4321',
      preferredLang: 'en',
    },
    password: 'tutor123',
    roleDescription: 'Tutor • Courseware LMS & Homework Canvas Grading',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  {
    user: {
      id: 'usr-student-1',
      email: 'tan.weilun@dlc.edu.my',
      role: 'STUDENT',
      firstName: 'Wei Lun',
      lastName: 'Tan (陈伟伦)',
      phoneNumber: '+60 19-882 1234',
      preferredLang: 'zh-CN',
    },
    password: 'student123',
    roleDescription: 'Student / Parent • Upload Homework & View Courseware',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
];

// Student Portal Discussions (SimTrain Eco Style with DLC Branding)
export const INITIAL_DISCUSSIONS: import('../types').DiscussionTopic[] = [
  {
    id: 'disc-1',
    title: 'Biodiversity questions',
    classroomName: 'SPM FORM 5 BIOLOGY (MON,TUE,WED,THU,FRI)',
    centerName: 'Dream Learning Center HQ',
    category: 'General topic',
    authorName: 'Hana SIMIT',
    unreadCount: 1,
    repliesCount: 1,
    lastReplyText: 'Tropical rainforests have year-round constant warmth and precipitation...',
    createdAt: '23 Sept 2026 · 11:05 AM',
    lastReplyAt: '23 Sept 2026 · 11:30 AM',
    helpfulCount: 2,
    isOpen: true,
    isBookmarked: false,
    replies: [
      {
        id: 'rep-1',
        authorName: 'Nur Farahana Ramlan SIMIT',
        authorRole: 'TUTOR',
        content: 'Tropical rainforests receive consistent solar energy and abundant rainfall throughout the year, supporting high primary productivity and diverse ecological niches compared to temperate regions.',
        createdAt: '23 Sept 2026 · 11:30 AM',
        helpfulCount: 2,
      },
    ],
  },
  {
    id: 'disc-2',
    title: 'Chapter 8 Biodiversity revision',
    classroomName: 'SPM FORM 5 BIOLOGY (MON,TUE,WED,THU,FRI)',
    centerName: 'Dream Learning Center HQ',
    category: 'General topic',
    authorName: 'Hana SIMIT',
    unreadCount: 1,
    repliesCount: 0,
    createdAt: '23 Sept 2026 · 11:20 AM',
    helpfulCount: 0,
    isOpen: true,
    isBookmarked: true,
    replies: [],
  },
  {
    id: 'disc-3',
    title: 'Differences between Halophytes and Hydrophytes?',
    classroomName: 'SPM FORM 5 BIOLOGY (MON,TUE,WED,THU,FRI)',
    centerName: 'Dream Learning Center HQ',
    category: 'General topic',
    authorName: 'Hana SIMIT',
    unreadCount: 0,
    repliesCount: 0,
    createdAt: '23 Sept 2026 · 11:00 AM',
    helpfulCount: 0,
    isOpen: true,
    isBookmarked: false,
    replies: [],
  },
  {
    id: 'disc-4',
    title: 'P6 SJKC Mathematics Speed & Distance Formula shortcut?',
    classroomName: 'P6 SJKC Advanced Mathematics (Alpha)',
    centerName: 'Dream Learning Center HQ',
    category: 'Homework help',
    authorName: 'Tan Wei Lun (陈伟伦)',
    unreadCount: 0,
    repliesCount: 2,
    lastReplyText: 'Remember the D-S-T triangle: Distance at top, Speed and Time at bottom!',
    createdAt: '11 Oct 2026 · 09:15 AM',
    lastReplyAt: '11 Oct 2026 · 10:45 AM',
    helpfulCount: 4,
    isOpen: true,
    isBookmarked: true,
    replies: [
      {
        id: 'rep-2',
        authorName: 'Cindy Teacher Wong (黄老师)',
        authorRole: 'TUTOR',
        content: 'Remember the D-S-T pyramid! Distance = Speed × Time. If finding Speed, cover Speed: Distance ÷ Time. Make sure units match (km/h vs m/s)!',
        createdAt: '11 Oct 2026 · 10:45 AM',
        helpfulCount: 4,
      },
    ],
  },
];

// Student Portal Messenger Conversations
export const INITIAL_CONVERSATIONS: import('../types').PrivateConversation[] = [
  {
    id: 'conv-1',
    teacherName: 'Nur Farahana Ramlan SIMIT',
    teacherAvatar: 'NF',
    teacherRole: 'Teacher • SPM Biology Specialist',
    subjectClass: 'SPM FORM 5 BIOLOGY (MON,TUE,WED,THU,FRI)',
    centerName: 'Dream Learning Center HQ',
    topicTitle: 'Can I request to extend my homework before midnight instead?',
    messages: [
      {
        id: 'msg-1',
        sender: 'STUDENT',
        senderName: 'Hana SIMIT',
        text: 'Can I request to extend my homework before midnight instead?',
        timestamp: '23 Sep 2026 · 11:11 AM',
        read: true,
      },
      {
        id: 'msg-2',
        sender: 'TEACHER',
        senderName: 'Nur Farahana Ramlan SIMIT',
        senderAvatar: 'NF',
        text: 'sure, please submit your homework right before midnight, else your submission will be rejected',
        timestamp: '23 Sep 2026 · 11:25 AM',
        read: true,
      },
    ],
  },
  {
    id: 'conv-2',
    teacherName: 'Cindy Teacher Wong (黄老师)',
    teacherAvatar: 'CW',
    teacherRole: 'Lead Tutor • Primary 6 Mathematics',
    subjectClass: 'P6 SJKC Advanced Mathematics (Alpha)',
    centerName: 'Dream Learning Center HQ',
    topicTitle: 'Question regarding Chapter 4 Speed and Ratio Unit Test',
    messages: [
      {
        id: 'msg-3',
        sender: 'STUDENT',
        senderName: 'Tan Wei Lun (陈伟伦)',
        text: 'Teacher Cindy, question 4 on page 12 of the worksheet has two cars moving towards each other. Do we add their speeds?',
        timestamp: 'Yesterday · 04:30 PM',
        read: true,
      },
      {
        id: 'msg-4',
        sender: 'TEACHER',
        senderName: 'Cindy Teacher Wong (黄老师)',
        senderAvatar: 'CW',
        text: 'Yes Wei Lun! When two objects move towards each other, their relative speed is the sum of both speeds (S1 + S2). Great observation!',
        timestamp: 'Yesterday · 04:42 PM',
        read: true,
      },
    ],
  },
];
