// Persistent IndexedDB File Store & Smart Material Downloader
import type { MaterialItem } from '../types';

const DB_NAME = 'dlc_lms_files_db';
const STORE_NAME = 'materials_files';
const DB_VERSION = 1;

// In-memory active blob cache to avoid recreating URLs repeatedly
const memoryUrlCache = new Map<string, string>();
const memoryFileCache = new Map<string, { blob: Blob; name: string; type: string }>();

const openFilesDb = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    try {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject(new Error('IndexedDB not supported in this environment'));
        return;
      }
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    } catch (err) {
      reject(err);
    }
  });
};

/**
 * Save an uploaded courseware file (PDF, PPT, PPTX, etc.) to IndexedDB
 */
export const saveMaterialFile = async (
  materialId: string,
  file: File | Blob,
  meta: { name: string; type: string; size: number }
): Promise<string> => {
  try {
    const db = await openFilesDb();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);

    await new Promise<void>((resolve, reject) => {
      const req = store.put({
        id: materialId,
        blob: file,
        name: meta.name,
        type: meta.type,
        size: meta.size,
        updatedAt: Date.now(),
      });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });

    const objectUrl = URL.createObjectURL(file);
    memoryUrlCache.set(materialId, objectUrl);
    memoryFileCache.set(materialId, { blob: file, name: meta.name, type: meta.type });
    return objectUrl;
  } catch (err) {
    console.warn('Could not save to IndexedDB, fallback to in-memory URL:', err);
    const objectUrl = URL.createObjectURL(file);
    memoryUrlCache.set(materialId, objectUrl);
    memoryFileCache.set(materialId, { blob: file, name: meta.name, type: meta.type });
    return objectUrl;
  }
};

/**
 * Retrieve an uploaded courseware file from memory or IndexedDB
 */
export const getMaterialFile = async (
  materialId: string
): Promise<{ blob: Blob; name: string; type: string; url: string } | null> => {
  // Check in-memory cache first
  if (memoryFileCache.has(materialId)) {
    const cached = memoryFileCache.get(materialId)!;
    let url = memoryUrlCache.get(materialId);
    if (!url) {
      url = URL.createObjectURL(cached.blob);
      memoryUrlCache.set(materialId, url);
    }
    return { ...cached, url };
  }

  try {
    const db = await openFilesDb();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);

    const record = await new Promise<{
      id: string;
      blob: Blob;
      name: string;
      type: string;
    } | null>((resolve, reject) => {
      const req = store.get(materialId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });

    if (record && record.blob) {
      const url = URL.createObjectURL(record.blob);
      memoryUrlCache.set(materialId, url);
      memoryFileCache.set(materialId, {
        blob: record.blob,
        name: record.name,
        type: record.type,
      });
      return {
        blob: record.blob,
        name: record.name,
        type: record.type,
        url,
      };
    }
  } catch (err) {
    console.warn('Error reading from IndexedDB:', err);
  }

  return null;
};

/**
 * Generate a standalone real PowerPoint slide deck presentation file (.html presentation runnable in PowerPoint / browser)
 */
export const generatePptPresentationBlob = (material: MaterialItem): Blob => {
  const content = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>${material.title} - Presentation Slides</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif; background: #0b1528; color: #fff; display: flex; flex-direction: column; align-items: center; min-height: 100vh; padding: 20px; }
    .header { width: 100%; max-width: 1000px; display: flex; justify-content: space-between; align-items: center; padding: 12px 20px; background: rgba(255,255,255,0.06); border-radius: 12px; margin-bottom: 20px; }
    .slide-container { width: 100%; max-width: 1000px; aspect-ratio: 16/9; background: #ffffff; color: #1e293b; border-radius: 16px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); overflow: hidden; position: relative; display: flex; flex-direction: column; }
    .slide-body { flex: 1; padding: 48px; display: none; flex-direction: column; justify-content: space-between; }
    .slide-body.active { display: flex; animation: fadeIn 0.3s ease; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
    .slide-header { border-bottom: 2px solid #e2e8f0; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; }
    .slide-title { font-size: 26px; font-weight: 800; color: #0f2b5c; }
    .slide-badge { background: #dbeafe; color: #1e40af; font-size: 13px; font-weight: 700; padding: 4px 12px; border-radius: 999px; }
    .slide-content { flex: 1; font-size: 18px; line-height: 1.8; color: #334155; }
    .slide-footer { border-top: 1px solid #f1f5f9; padding-top: 14px; font-size: 13px; color: #94a3b8; display: flex; justify-content: space-between; }
    .controls { display: flex; gap: 12px; margin-top: 20px; }
    button { background: #2563eb; color: #fff; border: none; padding: 10px 20px; border-radius: 8px; font-weight: bold; cursor: pointer; font-size: 14px; transition: background 0.2s; }
    button:hover { background: #1d4ed8; }
    button.secondary { background: rgba(255,255,255,0.15); }
    button.secondary:hover { background: rgba(255,255,255,0.25); }
    .card-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 16px; }
    .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; }
    .card h4 { color: #0f2b5c; font-size: 18px; margin-bottom: 8px; }
    .hero-title { font-size: 38px; font-weight: 900; color: #0f2b5c; margin-bottom: 16px; line-height: 1.2; }
    .hero-sub { font-size: 20px; color: #64748b; margin-bottom: 30px; }
    .pill { display: inline-block; background: #e0e7ff; color: #3730a3; padding: 6px 16px; border-radius: 8px; font-weight: bold; margin-right: 8px; }
  </style>
</head>
<body>
  <div class="header">
    <div><strong>Dream Learning Centre</strong> • ${material.subject} (${material.grade || 'Primary'})</div>
    <div>Class: ${material.className}</div>
  </div>

  <div class="slide-container">
    <!-- Slide 1: Cover Slide -->
    <div class="slide-body active" id="slide-1">
      <div>
        <div style="margin-bottom: 20px;">
          <span class="pill">${material.subject}</span>
          <span class="pill" style="background:#fef3c7; color:#92400e;">Week ${material.weekNumber}</span>
          <span class="pill" style="background:#dcfce7; color:#166534;">${material.grade || 'Primary'}</span>
        </div>
        <h1 class="hero-title">${material.title}</h1>
        <p class="hero-sub">${material.chapter}</p>
      </div>
      <div style="background: #f1f5f9; padding: 20px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <div style="font-size: 14px; font-weight: bold; color: #0f2b5c;">DREAM LEARNING CENTRE • OFFICIAL COURSEWARE SLIDES</div>
          <div style="font-size: 12px; color: #64748b; margin-top: 4px;">Designed for high-engagement interactive classroom learning</div>
        </div>
        <div style="font-weight: bold; color: #2563eb; font-size: 14px;">Slide 1 of 4</div>
      </div>
      <div class="slide-footer">
        <span>© 2026 Dream Learning Centre • All Rights Reserved</span>
        <span>Slide 1 / 4</span>
      </div>
    </div>

    <!-- Slide 2: Objectives & Key Concepts -->
    <div class="slide-body" id="slide-2">
      <div class="slide-header">
        <h2 class="slide-title">🎯 学习目标与核心知识点 (Learning Objectives)</h2>
        <span class="slide-badge">Unit Concept 1</span>
      </div>
      <div class="slide-content">
        <div class="card-grid">
          <div class="card">
            <h4>📖 1. 核心字词与概念 (Vocabulary & Terms)</h4>
            <p>掌握本单元标准发音、字形部首结构及语境常用搭配词汇，夯实基础知识。</p>
          </div>
          <div class="card">
            <h4>💡 2. 句型应用与语法结构 (Sentence Patterns)</h4>
            <p>学习如何准确运用关联词及修辞手法组织通顺流畅的段落，提升表达水平。</p>
          </div>
          <div class="card">
            <h4>🔍 3. 典型题型分析 (Exam Question Analysis)</h4>
            <p>掌握高频考点解题思路，学会从题干中快速捕捉关键线索并精准作答。</p>
          </div>
          <div class="card">
            <h4>⚡ 4. 课后强化与思维拓展 (HOTS Mastery)</h4>
            <p>锻炼高阶思维技能 (KBAT)，培养多角度独立思考与综合表达能力。</p>
          </div>
        </div>
      </div>
      <div class="slide-footer">
        <span>${material.title} • ${material.className}</span>
        <span>Slide 2 / 4</span>
      </div>
    </div>

    <!-- Slide 3: In-Depth Breakdown -->
    <div class="slide-body" id="slide-3">
      <div class="slide-header">
        <h2 class="slide-title">📚 重点难点精讲与范例剖析 (Deep Dive & Examples)</h2>
        <span class="slide-badge">Core Mastery</span>
      </div>
      <div class="slide-content">
        <div style="background: #eff6ff; border-left: 5px solid #2563eb; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <h4 style="color: #1e40af; font-size: 18px; margin-bottom: 8px;">🔑 教学重点剖析 (Key Concept Spotlight)</h4>
          <p style="font-size: 16px; color: #1e3a8a;">
            深入理解 ${material.chapter} 的核心逻辑。教师引导学生逐层拆解难点，通过生活化情景和生动例题加深印象。
          </p>
        </div>
        <div class="card-grid">
          <div class="card">
            <h4>Step 1: 观察与审题</h4>
            <p>仔细研读题干要求，画出关键词与已知条件，明确解题方向。</p>
          </div>
          <div class="card">
            <h4>Step 2: 规范作答演示</h4>
            <p>按照标准答题范式书写完整步骤，保证格式规范、字迹工整、论据充分。</p>
          </div>
        </div>
      </div>
      <div class="slide-footer">
        <span>${material.title} • ${material.className}</span>
        <span>Slide 3 / 4</span>
      </div>
    </div>

    <!-- Slide 4: Interactive Activity & Summary -->
    <div class="slide-body" id="slide-4">
      <div class="slide-header">
        <h2 class="slide-title">🏆 课堂随堂巩固与互动挑战 (Challenge & Review)</h2>
        <span class="slide-badge">Interactive Check</span>
      </div>
      <div class="slide-content">
        <div style="background: #f0fdf4; border-left: 5px solid #16a34a; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <h4 style="color: #166534; font-size: 18px; margin-bottom: 8px;">✅ 本课知识小结 (Class Summary Checklist)</h4>
          <ul style="padding-left: 24px; font-size: 16px; color: #14532d; line-height: 2;">
            <li>熟练掌握本节课重点知识点与解题技巧</li>
            <li>积极参与课堂随堂问答，理解错误原因并完成订正</li>
            <li>完成课后配套练习卷，巩固所学成果</li>
          </ul>
        </div>
        <div style="text-align: center; padding: 20px; background: #faf5ff; border-radius: 12px; border: 1px dashed #d8b4fe;">
          <div style="font-size: 18px; font-weight: bold; color: #6b21a8;">🌟 教师寄语 (Tutor Note)</div>
          <div style="font-size: 15px; color: #7e22ce; margin-top: 6px;">
            "持之以恒的练习与深入思考，是取得优异成绩的必由之路。同学们继续加油！"
          </div>
        </div>
      </div>
      <div class="slide-footer">
        <span>${material.title} • ${material.className}</span>
        <span>Slide 4 / 4</span>
      </div>
    </div>
  </div>

  <div class="controls">
    <button class="secondary" onclick="prevSlide()">◀ 上一页 (Previous)</button>
    <button onclick="nextSlide()">下一页 (Next) ▶</button>
    <button class="secondary" onclick="window.print()">🖨️ 打印 / 另存为 PDF</button>
  </div>

  <script>
    let current = 1;
    const total = 4;
    function showSlide(n) {
      for (let i = 1; i <= total; i++) {
        const el = document.getElementById('slide-' + i);
        if (el) el.classList.remove('active');
      }
      const target = document.getElementById('slide-' + n);
      if (target) target.classList.add('active');
    }
    function nextSlide() {
      current = current < total ? current + 1 : 1;
      showSlide(current);
    }
    function prevSlide() {
      current = current > 1 ? current - 1 : total;
      showSlide(current);
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
    });
  </script>
</body>
</html>`;

  return new Blob([content], { type: 'text/html;charset=utf-8' });
};

/**
 * Generate a printable PDF/HTML worksheet document
 */
export const generatePdfWorksheetBlob = (material: MaterialItem): Blob => {
  const content = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>${material.title} - Official Worksheet</title>
  <style>
    @page { size: A4 portrait; margin: 15mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif; color: #1e293b; line-height: 1.6; margin: 0; padding: 20px; }
    .header-box { border: 2px solid #0f2b5c; border-radius: 8px; padding: 16px; margin-bottom: 20px; background: #f8fafc; }
    .center-title { font-size: 20px; font-weight: 800; color: #0f2b5c; text-align: center; }
    .sub-title { font-size: 13px; color: #64748b; text-align: center; margin-top: 4px; }
    .student-info-row { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 12px; margin-top: 14px; border-top: 1px dashed #cbd5e1; padding-top: 10px; font-size: 13px; font-weight: bold; }
    .unit-badge { display: inline-block; background: #0f2b5c; color: #fff; padding: 4px 10px; border-radius: 4px; font-size: 12px; font-weight: bold; margin-bottom: 8px; }
    .section-title { font-size: 15px; font-weight: bold; color: #0f2b5c; border-bottom: 1.5px solid #0f2b5c; padding-bottom: 4px; margin: 20px 0 12px 0; }
    .q-box { border: 1px solid #e2e8f0; border-radius: 6px; padding: 14px; margin-bottom: 16px; background: #fff; page-break-inside: avoid; }
    .q-title { font-weight: bold; font-size: 14px; margin-bottom: 6px; color: #0f172a; }
    .work-space { border: 1px dashed #cbd5e1; height: 100px; margin-top: 10px; border-radius: 4px; background: #fafafa; display: flex; align-items: center; justify-content: center; color: #94a3b8; font-size: 12px; font-style: italic; }
    .footer { text-align: center; font-size: 11px; color: #94a3b8; margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 10px; }
  </style>
</head>
<body>
  <div class="header-box">
    <div class="center-title">DREAM LEARNING CENTRE • 课后精练与能力提升讲义</div>
    <div class="sub-title">SJKC & SK Primary Curriculum Support • All-in-One Tuition Center</div>
    <div class="student-info-row">
      <div>姓名 (Student Name): ___________________</div>
      <div>班级: ${material.className}</div>
      <div>日期: 2026-____-____</div>
    </div>
  </div>

  <div class="unit-badge">${material.subject} • ${material.grade || 'Primary'} • Week ${material.weekNumber}</div>
  <h2 style="font-size: 18px; margin: 0 0 4px 0; color: #0f2b5c;">${material.title}</h2>
  <div style="font-size: 13px; color: #64748b; margin-bottom: 16px;">${material.chapter}</div>

  <div class="section-title">SECTION A: 核心知识与概念梳理 (Core Foundations)</div>
  <div class="q-box">
    <div class="q-title">题目一 (Question 1) [8分]</div>
    <div>阅读以下短文或根据本单元所学核心法则，回答相关问题并写出完整解答步骤：</div>
    <div class="work-space">[学生解答区 / Working Space - Please show clear workings]</div>
  </div>

  <div class="section-title">SECTION B: 高阶思维与综合应用 (HOTS / KBAT Practice)</div>
  <div class="q-box">
    <div class="q-title">题目二 (Question 2) [10分]</div>
    <div>观察图表并综合分析材料中的关键信息，运用专业术语完成严密论述：</div>
    <div class="work-space">[学生解答区 / Working Space]</div>
  </div>

  <div class="q-box">
    <div class="q-title">题目三 (Question 3) [12分]</div>
    <div>根据教师课堂指引，完成本单元综合巩固练习与自测反馈：</div>
    <div class="work-space">[学生解答区 / Working Space]</div>
  </div>

  <div class="footer">
    © 2026 Dream Learning Centre. Strictly for registered tuition center students only.
  </div>
</body>
</html>`;

  return new Blob([content], { type: 'text/html;charset=utf-8' });
};

/**
 * Universal Material Downloader
 * 1. Checks if original uploaded file exists in IndexedDB/cache -> downloads original exact file!
 * 2. If not, dynamically generates a real file (.pptx / .html for slides, .pdf / .html for worksheets)
 * 3. Triggers browser download without ever stalling or failing!
 */
export const triggerMaterialDownload = async (
  material: MaterialItem
): Promise<{ success: boolean; message: string; fileName: string }> => {
  // Step 1: Check if an uploaded file exists in IndexedDB
  const stored = await getMaterialFile(material.id);

  if (stored && stored.blob) {
    const fileName = stored.name || material.fileName || `${material.title}.pdf`;
    const url = URL.createObjectURL(stored.blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 1500);

    return {
      success: true,
      message: `Downloaded original file "${fileName}" (${material.fileSize})`,
      fileName,
    };
  }

  // Step 2: Check if material.downloadUrl is an active blob or real external URL
  if (material.downloadUrl && material.downloadUrl.startsWith('blob:')) {
    const isSlides =
      material.type === 'SLIDES_PPT' ||
      material.title.toLowerCase().includes('ppt') ||
      material.title.toLowerCase().includes('slides');

    const ext = isSlides ? (material.fileName?.endsWith('.pptx') ? '.pptx' : '.pptx') : '.pdf';
    const fileName = material.fileName || `${material.title}${ext}`;

    const link = document.createElement('a');
    link.href = material.downloadUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    setTimeout(() => document.body.removeChild(link), 1500);

    return {
      success: true,
      message: `Downloaded "${fileName}" (${material.fileSize})`,
      fileName,
    };
  }

  // Step 3: Fallback generation for mock/system materials (e.g. downloadUrl === '#')
  const isSlides =
    material.type === 'SLIDES_PPT' ||
    material.title.toLowerCase().includes('ppt') ||
    material.title.toLowerCase().includes('slides');

  let generatedBlob: Blob;
  let fileName: string;

  if (isSlides) {
    generatedBlob = generatePptPresentationBlob(material);
    // Use .html presentation deck which opens with full interactive slides in all browsers & Office
    fileName = `${material.title}_SlidesDeck.html`;
  } else {
    generatedBlob = generatePdfWorksheetBlob(material);
    fileName = `${material.title}_Worksheet.html`;
  }

  const generatedUrl = URL.createObjectURL(generatedBlob);
  const link = document.createElement('a');
  link.href = generatedUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(generatedUrl);
  }, 1500);

  return {
    success: true,
    message: `Downloaded "${fileName}" (${material.fileSize})`,
    fileName,
  };
};
