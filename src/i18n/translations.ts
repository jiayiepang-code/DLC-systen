// ============================================================================
// Dream Learning Center - Multi-Language i18n Dictionaries
// Supported: English (en), Simplified Chinese (zh-CN), Bahasa Melayu (ms)
// ============================================================================

export type LanguageCode = 'en' | 'zh-CN' | 'ms';

export interface TranslationDictionary {
  brand: {
    name: string;
    tagline: string;
    subtitle: string;
  };
  roles: {
    superAdmin: string;
    tutor: string;
    student: string;
    parent: string;
    switchRole: string;
  };
  nav: {
    dashboard: string;
    studentsCRM: string;
    timetable: string;
    attendance: string;
    billing: string;
    materials: string;
    homework: string;
    gradingCanvas: string;
    reports: string;
    settings: string;
  };
  dashboard: {
    welcome: string;
    overview: string;
    activeStudents: string;
    monthlyRevenue: string;
    pendingGrading: string;
    weeklySessions: string;
    attendanceRate: string;
    todayClasses: string;
    upcomingDeadlines: string;
    quickActions: string;
    markAttendance: string;
    uploadMaterial: string;
    createInvoice: string;
    newAssignment: string;
    systemNotice: string;
  };
  crm: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterSyllabus: string;
    filterLevel: string;
    addStudent: string;
    studentCode: string;
    fullName: string;
    parentGuardian: string;
    emergencyContact: string;
    enrolledSubjects: string;
    syllabus: string;
    actions: string;
    viewProfile: string;
    edit: string;
    allSyllabus: string;
  };
  attendance: {
    title: string;
    subtitle: string;
    selectClass: string;
    selectDate: string;
    todayDate: string;
    present: string;
    absent: string;
    late: string;
    excused: string;
    markAllPresent: string;
    saveAttendance: string;
    savedSuccess: string;
    absenceAlertNotice: string;
    totalRoster: string;
    presentCount: string;
    absentCount: string;
  };
  billing: {
    title: string;
    subtitle: string;
    invoicesList: string;
    newInvoice: string;
    invoiceNo: string;
    student: string;
    billingPeriod: string;
    amount: string;
    dueDate: string;
    status: string;
    paymentMethod: string;
    paid: string;
    issued: string;
    overdue: string;
    draft: string;
    printReceipt: string;
    payNow: string;
    bankTransfer: string;
    fpxOnline: string;
    duitNowQr: string;
    officialReceipt: string;
    subtotal: string;
    discount: string;
    total: string;
  };
  materials: {
    title: string;
    subtitle: string;
    allSubjects: string;
    uploadNew: string;
    week: string;
    chapter: string;
    fileType: string;
    releaseDate: string;
    download: string;
    lockedUntil: string;
    unlocked: string;
  };
  homework: {
    title: string;
    subtitle: string;
    myAssignments: string;
    tutorGradingQueue: string;
    submitWork: string;
    uploadInstructions: string;
    dragDropText: string;
    browsePhotos: string;
    takeCameraPhoto: string;
    reorderNotice: string;
    compressionNotice: string;
    pagesUploaded: string;
    studentNotesPlaceholder: string;
    submitButton: string;
    submitting: string;
    submissionSuccess: string;
    statusPending: string;
    statusSubmitted: string;
    statusGraded: string;
    statusRevision: string;
    scoreAchieved: string;
    viewFeedback: string;
    originalSize: string;
    compressedSize: string;
    bandwidthSaved: string;
  };
  grading: {
    title: string;
    subtitle: string;
    selectStudent: string;
    pageOf: string;
    tools: {
      redPen: string;
      strokeSize: string;
      tickStamp: string;
      crossStamp: string;
      textComment: string;
      eraser: string;
      undo: string;
      redo: string;
      clearCanvas: string;
    };
    evaluationScore: string;
    maxScore: string;
    teacherFeedback: string;
    feedbackPlaceholder: string;
    quickRemarks: string;
    saveGrading: string;
    returnForRevision: string;
    exportAnnotatedPdf: string;
    gradeSavedMessage: string;
    quickExcellent: string;
    quickGoodWork: string;
    quickCheckFormula: string;
    quickShowSteps: string;
  };
  common: {
    save: string;
    cancel: string;
    delete: string;
    view: string;
    filter: string;
    search: string;
    export: string;
    loading: string;
    success: string;
    error: string;
    language: string;
    close: string;
    all: string;
  };
}

export const translations: Record<LanguageCode, TranslationDictionary> = {
  // --------------------------------------------------------------------------
  // English (Default)
  // --------------------------------------------------------------------------
  en: {
    brand: {
      name: 'Dream Learning Center',
      tagline: 'Empowering Potential, Igniting Excellence',
      subtitle: 'All-in-One Tuition Center Management System',
    },
    roles: {
      superAdmin: 'Super Admin (Principal)',
      tutor: 'Tutor / Teacher',
      student: 'Student / Parent Portal',
      parent: 'Parent View',
      switchRole: 'Switch Role Simulation:',
    },
    nav: {
      dashboard: 'Dashboard',
      studentsCRM: 'Student Records',
      timetable: 'Teacher Schedule & Calendar',
      attendance: 'Attendance',
      billing: 'Tuition & Invoicing',
      materials: 'Courseware & LMS',
      homework: 'Homework Hub',
      gradingCanvas: 'Digital Grading Canvas',
      reports: 'Academic Reports',
      settings: 'Center Settings',
    },
    dashboard: {
      welcome: 'Welcome back to Dream Learning Center Portal',
      overview: 'Here is what is happening across your tuition branches today.',
      activeStudents: 'Active Enrolled Students',
      monthlyRevenue: 'Monthly Tuition Collected',
      pendingGrading: 'Homework Pending Grading',
      weeklySessions: 'Weekly Active Sessions',
      attendanceRate: 'Center Attendance Rate',
      todayClasses: "Today's Scheduled Classes",
      upcomingDeadlines: 'Pending Assignments & Milestones',
      quickActions: 'Quick Operations',
      markAttendance: '1-Click Attendance',
      uploadMaterial: 'Upload Slide / Material',
      createInvoice: 'Issue Monthly Invoices',
      newAssignment: 'Publish Homework',
      systemNotice: 'Official SJKC & SMK Exam Syllabus Review 2026 is now live in LMS.',
    },
    crm: {
      title: 'Student & Parent CRM Directory',
      subtitle: 'Manage student biodata, multiple child-to-parent mappings, and syllabus profiles.',
      searchPlaceholder: 'Search by student name, code, IC or parent phone...',
      filterSyllabus: 'Filter Syllabus',
      filterLevel: 'Filter Standard / Form',
      addStudent: '+ Register New Student',
      studentCode: 'Student ID',
      fullName: 'Student Name',
      parentGuardian: 'Parent / Guardian',
      emergencyContact: 'Emergency Contact',
      enrolledSubjects: 'Enrolled Classes',
      syllabus: 'Syllabus',
      actions: 'Actions',
      viewProfile: 'Full Profile',
      edit: 'Edit Records',
      allSyllabus: 'All Syllabuses',
    },
    attendance: {
      title: 'Daily Attendance Checklist',
      subtitle: 'Fast 1-click roster roll-call with automated notification triggers for absences.',
      selectClass: 'Select Class Session',
      selectDate: 'Session Date',
      todayDate: 'Today',
      present: 'Present',
      absent: 'Absent',
      late: 'Late',
      excused: 'Excused (MC)',
      markAllPresent: 'Mark All Present',
      saveAttendance: 'Save & Submit Roll Call',
      savedSuccess: 'Attendance records successfully logged to database!',
      absenceAlertNotice: 'Automated WhatsApp/SMS alerts are sent to parents of absent students.',
      totalRoster: 'Total In Roster',
      presentCount: 'Present',
      absentCount: 'Absent / Unexcused',
    },
    billing: {
      title: 'Tuition Billing, Invoices & Receipts',
      subtitle: 'Generate branded PDF receipts, monitor FPX/ToyyibPay/QR receipts & manual bank transfers.',
      invoicesList: 'Tuition Invoices',
      newInvoice: '+ Generate Receipt',
      invoiceNo: 'Invoice #',
      student: 'Student & Parent',
      billingPeriod: 'Billing Month',
      amount: 'Amount (MYR)',
      dueDate: 'Due Date',
      status: 'Status',
      paymentMethod: 'Payment Channel',
      paid: 'Paid',
      issued: 'Pending Payment',
      overdue: 'Overdue',
      draft: 'Draft',
      printReceipt: 'Download Official Receipt',
      payNow: 'Pay Online (FPX / Card)',
      bankTransfer: 'Bank Transfer / DuitNow',
      fpxOnline: 'FPX Online Banking (ToyyibPay/Billplz)',
      duitNowQr: 'DuitNow QR Instant Pay',
      officialReceipt: 'DREAM LEARNING CENTER OFFICIAL RECEIPT',
      subtotal: 'Subtotal',
      discount: 'Sibling / Early Discount',
      total: 'Total Due (MYR)',
    },
    materials: {
      title: 'Teaching Materials & Courseware (LMS)',
      subtitle: 'Organized by Subject, Week, and Chapter with scheduled release triggers.',
      allSubjects: 'All Subjects',
      uploadNew: 'Upload Courseware File',
      week: 'Week',
      chapter: 'Chapter / Unit',
      fileType: 'Format',
      releaseDate: 'Release Date',
      download: 'Download / View',
      lockedUntil: 'Scheduled Unlock',
      unlocked: 'Available',
    },
    homework: {
      title: 'Paperless Homework Submission Pipeline',
      subtitle: 'Upload multi-page workbook photos, reorder pages, with automatic Web Worker compression (8MB → 600KB).',
      myAssignments: 'My Assigned Homework',
      tutorGradingQueue: 'Submissions Awaiting Grading',
      submitWork: 'Submit Homework',
      uploadInstructions: 'Take photos with your phone camera or select images/PDFs from your gallery.',
      dragDropText: 'Drop your homework photo files here or click to choose',
      browsePhotos: 'Choose Photos',
      takeCameraPhoto: 'Camera Snap',
      reorderNotice: 'Drag or click arrows to reorder pages in correct sequential order.',
      compressionNotice: 'Client-side compression active: Images optimized before upload to save data.',
      pagesUploaded: 'Pages Attached',
      studentNotesPlaceholder: 'Add any remarks for your teacher (e.g., Question 4 was challenging)...',
      submitButton: 'Upload & Submit Homework',
      submitting: 'Compressing & Submitting...',
      submissionSuccess: 'Homework successfully submitted! Tutor notified.',
      statusPending: 'Awaiting Submission',
      statusSubmitted: 'Submitted (Pending Grading)',
      statusGraded: 'Graded & Returned',
      statusRevision: 'Revision Requested',
      scoreAchieved: 'Score Achieved',
      viewFeedback: 'View Graded Annotations',
      originalSize: 'Original Size',
      compressedSize: 'Compressed Size',
      bandwidthSaved: 'Bandwidth Saved',
    },
    grading: {
      title: 'Digital Grading & Vector Canvas Annotation',
      subtitle: 'Interactive red-pen markup workspace with stamps, comments, and immediate score return.',
      selectStudent: 'Select Submission to Grade',
      pageOf: 'Page',
      tools: {
        redPen: 'Red Pen',
        strokeSize: 'Pen Thickness',
        tickStamp: 'Tick (✓)',
        crossStamp: 'Cross (✗)',
        textComment: 'Text Remark',
        eraser: 'Eraser',
        undo: 'Undo',
        redo: 'Redo',
        clearCanvas: 'Clear Marks',
      },
      evaluationScore: 'Evaluation Score (/100)',
      maxScore: 'Max Points',
      teacherFeedback: 'Tutor Feedback & Diagnostic Evaluation',
      feedbackPlaceholder: 'Provide constructive feedback, praise strong areas, and highlight errors...',
      quickRemarks: 'Quick Feedback Templates:',
      saveGrading: 'Complete & Save Graded Work',
      returnForRevision: 'Request Student Revision',
      exportAnnotatedPdf: 'Export Annotated Work',
      gradeSavedMessage: 'Grading published! Student and parents can now view annotated feedback.',
      quickExcellent: '🌟 Excellent work! Neat calculation and accurate solution.',
      quickGoodWork: '👍 Good attempt! Review question 3 carefully.',
      quickCheckFormula: '⚠️ Remember the formula: Area = 1/2 × Base × Height.',
      quickShowSteps: '📝 Please write down full intermediate steps for full marks.',
    },
    common: {
      save: 'Save Changes',
      cancel: 'Cancel',
      delete: 'Delete',
      view: 'View Details',
      filter: 'Filter',
      search: 'Search...',
      export: 'Export Data',
      loading: 'Loading...',
      success: 'Success',
      error: 'Error',
      language: 'Language',
      close: 'Close',
      all: 'All',
    },
  },

  // --------------------------------------------------------------------------
  // Simplified Chinese (zh-CN / 简体中文)
  // --------------------------------------------------------------------------
  'zh-CN': {
    brand: {
      name: 'Dream Learning Center 梦想补习中心',
      tagline: '启发潜能 · 筑梦卓越',
      subtitle: '全方位一站式补习学院管理及教学系统',
    },
    roles: {
      superAdmin: '超级管理员 (院长/校长)',
      tutor: '任课导师 / 教师',
      student: '学员 / 家长门户',
      parent: '家长视角',
      switchRole: '切换身份角色模拟：',
    },
    nav: {
      dashboard: '系统仪表盘',
      studentsCRM: '学员档案管理 (CRM)',
      timetable: '教师课表与排课日历',
      attendance: '考勤点名',
      billing: '学费账单与收据',
      materials: '教材库与课件 LMS',
      homework: '作业提交中心',
      gradingCanvas: '电子红笔批改画板',
      reports: '学术成绩报告',
      settings: '分院中心设置',
    },
    dashboard: {
      welcome: '欢迎回到梦想补习中心管理系统',
      overview: '以下是本中心今日的教学与运营概览数据。',
      activeStudents: '在读在籍学员总数',
      monthlyRevenue: '本月实收学费总额',
      pendingGrading: '待批改作业总数',
      weeklySessions: '每周有效班次课程',
      attendanceRate: '全中心学员出勤率',
      todayClasses: '今日开课班级排期',
      upcomingDeadlines: '待办事项与作业截期',
      quickActions: '快捷操作流程',
      markAttendance: '一键课堂点名',
      uploadMaterial: '发布讲义课件',
      createInvoice: '批量生成学费账单',
      newAssignment: '布置新作业',
      systemNotice: '2026年最新华小SJKC与SMK国中会考教学大纲已同步上传至课件库。',
    },
    crm: {
      title: '学员与家长 CRM 档案库',
      subtitle: '管理学生学籍档案、单亲多子女家庭关联，以及SJKC/SMK课程体系标签。',
      searchPlaceholder: '输入学生姓名、学号、身份证或家长电话搜索...',
      filterSyllabus: '筛选课程体系',
      filterLevel: '筛选年级/年段',
      addStudent: '+ 登记新学员',
      studentCode: '学号',
      fullName: '学生姓名',
      parentGuardian: '家长 / 监护人',
      emergencyContact: '紧急联络电话',
      enrolledSubjects: '报读班级科目',
      syllabus: '课程源',
      actions: '操作',
      viewProfile: '完整档案',
      edit: '编辑学籍',
      allSyllabus: '全部课程体系',
    },
    attendance: {
      title: '每日课堂快速点名考勤',
      subtitle: '1键快速点名（出席、缺席、迟到、请假），缺席自动触发家长通知。',
      selectClass: '选择上课班级',
      selectDate: '上课日期',
      todayDate: '今日',
      present: '出席 (Present)',
      absent: '缺席 (Absent)',
      late: '迟到 (Late)',
      excused: '病假/事假 (MC)',
      markAllPresent: '全员标为出席',
      saveAttendance: '保存并提交点名册',
      savedSuccess: '点名记录已成功保存入库！',
      absenceAlertNotice: '系统将自动向无故缺席学生的家长发送 WhatsApp / SMS 出勤提醒通知。',
      totalRoster: '班级总人数',
      presentCount: '实到人数',
      absentCount: '缺席人数',
    },
    billing: {
      title: '学费账单、发票与收款收据',
      subtitle: '支持官方抬头格式PDF收据导出、ToyyibPay/FPX网银支付对接及转账凭证审核。',
      invoicesList: '学费账单列表',
      newInvoice: '+ 开具正式收据 (Generate Receipt)',
      invoiceNo: '账单编号',
      student: '学员与家长',
      billingPeriod: '收费月份',
      amount: '金额 (MYR)',
      dueDate: '缴费截止日',
      status: '支付状态',
      paymentMethod: '支付渠道',
      paid: '已缴清',
      issued: '等待付款',
      overdue: '已逾期',
      draft: '草稿',
      printReceipt: '下载正式盖章收据',
      payNow: '在线支付 (FPX / 信用卡)',
      bankTransfer: '银行转账 / DuitNow',
      fpxOnline: 'FPX 在线网银 (ToyyibPay/Billplz)',
      duitNowQr: 'DuitNow QR 快速扫码',
      officialReceipt: 'DREAM LEARNING CENTER 正式收据',
      subtotal: '学费小计',
      discount: '多子女/早鸟优惠',
      total: '应付总额 (MYR)',
    },
    materials: {
      title: '教学课件与讲义库 (LMS)',
      subtitle: '按科目、教学周次与章节目录分类存储，支持预定解锁时间自动开放。',
      allSubjects: '全部科目',
      uploadNew: '上传新课件教材',
      week: '教学周',
      chapter: '章节 / 单元',
      fileType: '文件格式',
      releaseDate: '发布生效时间',
      download: '下载查看',
      lockedUntil: '定时锁定中',
      unlocked: '已开放下载',
    },
    homework: {
      title: '无纸化智能作业提交系统',
      subtitle: '手机拍照多图上传、自由拖拽排序、Web Worker端智能图像压缩（8MB → 600KB 节省带宽流量）。',
      myAssignments: '待完成家庭作业',
      tutorGradingQueue: '待批改作业队列',
      submitWork: '提交作业照片',
      uploadInstructions: '直接用手机拍照或从相册中选择作业书面多页照片。',
      dragDropText: '将作业照片拖放至此处，或点击浏览上传',
      browsePhotos: '选择照片',
      takeCameraPhoto: '相机即时拍照',
      reorderNotice: '可拖拽或点击箭头调整页面顺序，确保页码准确无误。',
      compressionNotice: '前端图片压缩引擎已启用：上传前自动优化，极速上传并不占网速。',
      pagesUploaded: '已添加页数',
      studentNotesPlaceholder: '可填写备注留言给老师（例如：第4题公式不确定怎么运用）...',
      submitButton: '确认并提交作业',
      submitting: '正在高压缩处理并上传...',
      submissionSuccess: '作业提交成功！已自动通知授课老师批改。',
      statusPending: '待学生提交',
      statusSubmitted: '已提交（等待老师批改）',
      statusGraded: '已批改完成',
      statusRevision: '已被退回复查订正',
      scoreAchieved: '获得得分',
      viewFeedback: '查看红笔批改与评语',
      originalSize: '原图大小',
      compressedSize: '压缩后大小',
      bandwidthSaved: '节省流量',
    },
    grading: {
      title: '在线电子红笔批改与矢量画板',
      subtitle: '分层 Canvas 画布工作台：学生原图底图 + 矢量图层（红笔勾画、对号/叉号图章、批注评论）。',
      selectStudent: '选择待批改作业',
      pageOf: '页码',
      tools: {
        redPen: '经典红笔',
        strokeSize: '笔触粗细',
        tickStamp: '对号印章 (✓)',
        crossStamp: '叉号印章 (✗)',
        textComment: '文字批注',
        eraser: '橡皮擦',
        undo: '撤销 (Undo)',
        redo: '重做 (Redo)',
        clearCanvas: '清除本页标记',
      },
      evaluationScore: '最终评分 (/100)',
      maxScore: '满分基准',
      teacherFeedback: '教师综合评语与学习诊断',
      feedbackPlaceholder: '输入给学生的鼓励评语、薄弱知识点分析或订正指导建议...',
      quickRemarks: '常用快捷评语：',
      saveGrading: '完成批改并发布给学生',
      returnForRevision: '退回让学生订正重写',
      exportAnnotatedPdf: '导出批改后带痕迹PDF',
      gradeSavedMessage: '批改成果已发布！学生及家长可在门户即时查阅红笔原件与得分。',
      quickExcellent: '🌟 做得非常棒！字迹工整，解题思路清晰完整！',
      quickGoodWork: '👍 整体不错！注意第三小题计算步骤再仔细一些。',
      quickCheckFormula: '⚠️ 务必牢记三角形面积公式：底 × 高 ÷ 2。',
      quickShowSteps: '📝 运算题请完整写出解题推导步骤，以便拿满分。',
    },
    common: {
      save: '保存修改',
      cancel: '取消',
      delete: '删除',
      view: '查看详情',
      filter: '筛选',
      search: '搜索关键字...',
      export: '导出数据',
      loading: '加载中...',
      success: '操作成功',
      error: '操作失败',
      language: '界面语言',
      close: '关闭',
      all: '全部',
    },
  },

  // --------------------------------------------------------------------------
  // Bahasa Melayu (ms / Melayu)
  // --------------------------------------------------------------------------
  ms: {
    brand: {
      name: 'Pusat Tuisyen Dream (Dream Learning Center)',
      tagline: 'Memperkasa Potensi, Menyemarakkan Kecemerlangan',
      subtitle: 'Sistem Pengurusan Pusat Tuisyen & LMS Bersepadu',
    },
    roles: {
      superAdmin: 'Pentadbir Utama (Pengetua)',
      tutor: 'Tutor / Guru',
      student: 'Portal Pelajar / Ibu Bapa',
      parent: 'Pandangan Ibu Bapa',
      switchRole: 'Simulasi Peranan Pengguna:',
    },
    nav: {
      dashboard: 'Papan Pemuka',
      studentsCRM: 'Rekod & Profil Pelajar',
      timetable: 'Jadual Guru & Kalendar',
      attendance: 'Kehadiran Harian',
      billing: 'Yuran & Invois',
      materials: 'Bahan Kursus & LMS',
      homework: 'Pusat Kerja Rumah',
      gradingCanvas: 'Kanvas Penandaan Digital',
      reports: 'Laporan Akademik',
      settings: 'Tetapan Pusat',
    },
    dashboard: {
      welcome: 'Selamat kembali ke Portal Dream Learning Center',
      overview: 'Ringkasan operasi dan aktiviti pembelajaran pusat tuisyen hari ini.',
      activeStudents: 'Jumlah Pelajar Aktif',
      monthlyRevenue: 'Kutipan Yuran Bulanan',
      pendingGrading: 'Tugasan Menunggu Semakan',
      weeklySessions: 'Sesi Kelas Mingguan',
      attendanceRate: 'Kadar Kehadiran Pelajar',
      todayClasses: 'Jadual Kelas Hari Ini',
      upcomingDeadlines: 'Tarikh Akhir & Tugasan',
      quickActions: 'Tindakan Pantas',
      markAttendance: '1-Klik Rekod Kehadiran',
      uploadMaterial: 'Muat Naik Bahan Nota',
      createInvoice: 'Jana Invois Yuran',
      newAssignment: 'Cipta Tugasan Baharu',
      systemNotice: 'Sukatan pelajaran SJKC dan SMK 2026 kini telah dikemaskini dalam repositori LMS.',
    },
    crm: {
      title: 'Direktori CRM Pelajar & Ibu Bapa',
      subtitle: 'Urus profil pelajar, pemetaan ibu bapa dengan beberapa anak, dan sukatan pelajaran.',
      searchPlaceholder: 'Cari mengikut nama pelajar, kod, no IC atau telefon ibu bapa...',
      filterSyllabus: 'Tapis Sukatan Pelajaran',
      filterLevel: 'Tapis Tahun / Tingkatan',
      addStudent: '+ Daftar Pelajar Baharu',
      studentCode: 'ID Pelajar',
      fullName: 'Nama Pelajar',
      parentGuardian: 'Ibu Bapa / Penjaga',
      emergencyContact: 'Nombor Kecemasan',
      enrolledSubjects: 'Kelas Yang Didaftarkan',
      syllabus: 'Sukatan',
      actions: 'Tindakan',
      viewProfile: 'Profil Penuh',
      edit: 'Kemaskini',
      allSyllabus: 'Semua Sukatan Pelajaran',
    },
    attendance: {
      title: 'Senarai Semak Kehadiran Harian',
      subtitle: 'Panggilan nama 1-klik pantas dengan amaran automatik bagi pelajar yang tidak hadir.',
      selectClass: 'Pilih Sesi Kelas',
      selectDate: 'Tarikh Sesi',
      todayDate: 'Hari Ini',
      present: 'Hadir',
      absent: 'Tidak Hadir',
      late: 'Lewat',
      excused: 'Cuti Sakit (MC)',
      markAllPresent: 'Tandakan Semua Hadir',
      saveAttendance: 'Simpan Rekod Kehadiran',
      savedSuccess: 'Rekod kehadiran berjaya disimpan ke dalam pangkalan data!',
      absenceAlertNotice: 'Amaran WhatsApp/SMS automatik dihantar kepada ibu bapa bagi pelajar yang tidak hadir.',
      totalRoster: 'Jumlah Pelajar',
      presentCount: 'Hadir',
      absentCount: 'Tidak Hadir',
    },
    billing: {
      title: 'Invois Yuran, Bil & Resit Rasmi',
      subtitle: 'Jana resit PDF rasmi, semak pembayaran FPX/ToyyibPay/QR dan pengesahan slip bank.',
      invoicesList: 'Senarai Invois Yuran',
      newInvoice: '+ Jana Resit Rasmi',
      invoiceNo: 'No. Invois',
      student: 'Pelajar & Ibu Bapa',
      billingPeriod: 'Bulan Bil',
      amount: 'Jumlah (MYR)',
      dueDate: 'Tarikh Akhir',
      status: 'Status',
      paymentMethod: 'Saluran Bayaran',
      paid: 'Telah Bayar',
      issued: 'Menunggu Bayaran',
      overdue: 'Tertunggak',
      draft: 'Draf',
      printReceipt: 'Muat Turun Resit Rasmi',
      payNow: 'Bayar Atas Talian (FPX/Kad)',
      bankTransfer: 'Pindahan Bank / DuitNow',
      fpxOnline: 'Perbankan Internet FPX (ToyyibPay)',
      duitNowQr: 'Imbasan Segera DuitNow QR',
      officialReceipt: 'RESIT RASMI DREAM LEARNING CENTER',
      subtotal: 'Jumlah Kecil',
      discount: 'Diskaun Adik-beradik / Awal',
      total: 'Jumlah Perlu Dibayar (MYR)',
    },
    materials: {
      title: 'Bahan Pengajaran & Sukatan Kursus (LMS)',
      subtitle: 'Disusun mengikut Subjek, Minggu dan Bab dengan tetapan jadual pelepasan automatik.',
      allSubjects: 'Semua Subjek',
      uploadNew: 'Muat Naik Bahan Pembelajaran',
      week: 'Minggu',
      chapter: 'Bab / Unit',
      fileType: 'Format Fail',
      releaseDate: 'Tarikh Pelepasan',
      download: 'Muat Turun / Papar',
      lockedUntil: 'Terkunci Sehingga',
      unlocked: 'Boleh Diakses',
    },
    homework: {
      title: 'Penghantaran Kerja Rumah Digital Tanpa Kertas',
      subtitle: 'Muat naik foto latihan berbilang muka surat, susun semula gambar, mampatan pintar (8MB → 600KB).',
      myAssignments: 'Tugasan Kerja Rumah Saya',
      tutorGradingQueue: 'Senarai Menunggu Penandaan Tutor',
      submitWork: 'Hantar Kerja Rumah',
      uploadInstructions: 'Tangkap gambar melalui kamera telefon pintar atau pilih foto dari galeri.',
      dragDropText: 'Letakkan foto kerja rumah di sini atau klik untuk memilih',
      browsePhotos: 'Pilih Foto',
      takeCameraPhoto: 'Tangkap Kamera',
      reorderNotice: 'Seret atau klik anak panah untuk menyusun muka surat mengikut turutan yang betul.',
      compressionNotice: 'Mampatan sisi klien aktif: Imej dioptimumkan sebelum muat naik untuk jimat kuota data.',
      pagesUploaded: 'Muka Surat Disertakan',
      studentNotesPlaceholder: 'Tulis sebarang nota untuk guru anda (contoh: Soalan 4 sukar difahami)...',
      submitButton: 'Muat Naik & Hantar Tugasan',
      submitting: 'Sedang Memampat & Menghantar...',
      submissionSuccess: 'Kerja rumah berjaya dihantar! Tutor telah dimaklumkan.',
      statusPending: 'Menunggu Penghantaran',
      statusSubmitted: 'Telah Dihantar (Menunggu Semakan)',
      statusGraded: 'Selesai Disemak & Dinilai',
      statusRevision: 'Perlu Pembetulan Semula',
      scoreAchieved: 'Markah Diperoleh',
      viewFeedback: 'Lihat Catatan & Penandaan Pen Merah',
      originalSize: 'Saiz Asal',
      compressedSize: 'Saiz Termampat',
      bandwidthSaved: 'Data Dijimatkan',
    },
    grading: {
      title: 'Penandaan Digital & Kanvas Vektor Pen Merah',
      subtitle: 'Ruang kerja penandaan interaktif berlapisan: Imej asal pelajar + lapisan vektor pen merah dan cop.',
      selectStudent: 'Pilih Tugasan Untuk Ditanda',
      pageOf: 'Muka Surat',
      tools: {
        redPen: 'Pen Merah',
        strokeSize: 'Ketebalan Pen',
        tickStamp: 'Tanda Betul (✓)',
        crossStamp: 'Tanda Salah (✗)',
        textComment: 'Komen Teks',
        eraser: 'Pemadam',
        undo: 'Undur (Undo)',
        redo: 'Maju Semula (Redo)',
        clearCanvas: 'Padam Semua Tandaan',
      },
      evaluationScore: 'Markah Penilaian (/100)',
      maxScore: 'Markah Penuh',
      teacherFeedback: 'Maklum Balas & Ulasan Tutor',
      feedbackPlaceholder: 'Berikan ulasan membina, dorongan positif serta panduan pembetulan soalan...',
      quickRemarks: 'Templat Ulasan Pantas:',
      saveGrading: 'Selesai & Terbitkan Penandaan',
      returnForRevision: 'Minta Pelajar Buat Pembetulan',
      exportAnnotatedPdf: 'Eksport Kerja Bertanda',
      gradeSavedMessage: 'Penilaian berjaya diterbitkan! Pelajar dan ibu bapa kini boleh menyemak anotasi pen merah.',
      quickExcellent: '🌟 Kerja yang sangat cemerlang! Langkah pengiraan kemas dan tepat.',
      quickGoodWork: '👍 Percubaan yang baik! Sila semak semula soalan 3.',
      quickCheckFormula: '⚠️ Ingat rumus matematik: Luas = 1/2 × Tapak × Tinggi.',
      quickShowSteps: '📝 Sila tulis jalan kerja yang lengkap untuk mendapatkan markah penuh.',
    },
    common: {
      save: 'Simpan Perubahan',
      cancel: 'Batal',
      delete: 'Padam',
      view: 'Lihat Butiran',
      filter: 'Tapis',
      search: 'Cari kata kunci...',
      export: 'Eksport Data',
      loading: 'Memuatkan...',
      success: 'Berjaya',
      error: 'Ralat',
      language: 'Bahasa',
      close: 'Tutup',
      all: 'Semua',
    },
  },
};
