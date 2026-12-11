/* ==========================================================================
   VibeAgent Lab — Interactive Behaviors
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_ROADMAP_KEY = 'vibeagent_roadmap_v1';
  const STORAGE_SPEC_KEY = 'vibeagent_spec_draft_v1';

  /* ------------------------------------------------------------------------
     Toast Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  async function copyText(text, successMsg = 'Đã copy vào bộ nhớ tạm!') {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      showToast(successMsg);
    } catch (err) {
      showToast('Không thể tự copy — hãy bôi đen và nhấn Ctrl+C.');
    }
  }

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById('navToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Hero Interactive "Từ mờ sang rõ" Tabs
     ------------------------------------------------------------------------ */
  const demoTabs = document.querySelectorAll('.demo-tab');
  const demoPanes = document.querySelectorAll('.demo-pane');

  demoTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      demoTabs.forEach((t) => {
        t.classList.toggle('is-active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      demoPanes.forEach((pane) => {
        pane.classList.toggle('is-active', pane.dataset.pane === target);
      });
    });
  });

  /* ------------------------------------------------------------------------
     3. Interactive Learning Roadmap + localStorage Progress
     ------------------------------------------------------------------------ */
  const roadmapTabs = document.querySelectorAll('.roadmap-tab');
  const roadmapPanels = document.querySelectorAll('.roadmap-panel');
  const progressText = document.getElementById('roadmapProgressText');
  const progressBar = document.getElementById('roadmapProgressBar');
  const roadmapChecks = document.querySelectorAll('.roadmap-check');

  roadmapTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const stage = tab.dataset.stage;
      roadmapTabs.forEach((t) => {
        t.classList.toggle('is-active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      roadmapPanels.forEach((panel) => {
        panel.classList.toggle('is-active', panel.dataset.stage === stage);
      });
    });
  });

  function loadRoadmapState() {
    try {
      const raw = localStorage.getItem(STORAGE_ROADMAP_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveRoadmapState(state) {
    try {
      localStorage.setItem(STORAGE_ROADMAP_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }

  function updateRoadmapProgress() {
    const total = roadmapChecks.length;
    let done = 0;
    roadmapChecks.forEach((cb) => {
      const parent = cb.closest('.check-item');
      if (cb.checked) {
        done += 1;
        if (parent) parent.classList.add('is-done');
      } else if (parent) {
        parent.classList.remove('is-done');
      }
    });
    const pct = total ? Math.round((done / total) * 100) : 0;
    if (progressText) progressText.textContent = `${done}/${total} bước (${pct}%)`;
    if (progressBar) progressBar.style.width = `${pct}%`;
  }

  const savedRoadmap = loadRoadmapState();
  roadmapChecks.forEach((cb) => {
    if (savedRoadmap[cb.dataset.id]) {
      cb.checked = true;
    }
    cb.addEventListener('change', () => {
      const state = loadRoadmapState();
      state[cb.dataset.id] = cb.checked;
      saveRoadmapState(state);
      updateRoadmapProgress();
    });
  });
  updateRoadmapProgress();

  /* ------------------------------------------------------------------------
     4. Blueprint Filters & Copy Buttons
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const blueprintCards = document.querySelectorAll('.blueprint-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      blueprintCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  document.querySelectorAll('.copy-blueprint-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.blueprint-card');
      const codeEl = card ? card.querySelector('.blueprint-code') : null;
      if (codeEl) {
        copyText(codeEl.innerText.trim(), 'Đã copy Blueprint — hãy thay các chỗ trong [ngoặc vuông]!');
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. Interactive 4-Step Spec Builder (Aligned with Quy-trinh (1).md)
     ------------------------------------------------------------------------ */
  const specProblem = document.getElementById('specProblem');
  const specOutput = document.getElementById('specOutput');
  const specInput = document.getElementById('specInput');
  const specSteps = document.getElementById('specSteps');
  const specPreview = document.getElementById('specPreview');

  const btnFillSample = document.getElementById('btnFillSample');
  const btnClearSpec = document.getElementById('btnClearSpec');
  const btnCopySpec = document.getElementById('btnCopySpec');
  const btnDownloadSpec = document.getElementById('btnDownloadSpec');

  const SAMPLE_SPEC = {
    problem:
      'Tôi muốn làm một trang web nhỏ giúp người mới tự tổng hợp các công thức nấu ăn nhanh dưới 15 phút từ nguyên liệu có sẵn trong tủ lạnh.',
    output:
      '1. Ô nhập nguyên liệu (VD: trứng, cà chua, hành)\n2. Danh sách món gợi ý kèm thời gian nấu\n3. Trang/thẻ xem chi tiết các bước làm gọn gàng\n4. Nút lưu món yêu thích vào trình duyệt (không cần đăng nhập)',
    input:
      '- Giao diện nền sáng, chữ to dễ đọc trên điện thoại khi đứng bếp\n- Chạy nhanh, dùng HTML/CSS/JS thuần, chưa cần kết nối cơ sở dữ liệu bên ngoài\n- Cách chấm điểm gợi ý món khi thiếu 1 nguyên liệu: chưa rõ — nhờ Agent đề xuất trước khi code',
    steps:
      '1. Dựng bộ dữ liệu mẫu 12 món ăn phổ biến\n-> Check 1: Mở web thấy đủ 12 món và thẻ thời gian nấu\n2. Làm thanh tìm kiếm theo nguyên liệu và lọc dưới 15 phút\n-> Check 2: Gõ "trứng" ra đúng các món có trứng\n3. Làm nút lưu yêu thích (localStorage) và kiểm tra màn hình điện thoại\n-> Check 3: F5 trình duyệt vẫn giữ món đã lưu, không tràn chữ trên mobile'
  };

  function formatNumberedLines(rawText, fallbackLines) {
    const clean = (rawText || '').trim();
    if (!clean) return fallbackLines;
    return clean;
  }

  function buildMarkdownSpec() {
    const p = (specProblem?.value || '').trim() || '[Chưa điền đề bài — ghi rõ bài toán cần giải quyết hoặc ghi "chưa rõ"]';
    const o = formatNumberedLines(
      specOutput?.value,
      '1. [Phần đầu ra 1]\n2. [Phần đầu ra 2]\n3. [Phần đầu ra 3]'
    );
    const i = formatNumberedLines(
      specInput?.value,
      '- [Quyết định, ràng buộc hoặc gu riêng mà Agent không tự biết]\n- [Ô nào mờ, ghi thẳng: "chưa rõ"]'
    );
    const s = formatNumberedLines(
      specSteps?.value,
      '1. [Bước triển khai 1]\n-> Check 1: [Cách kiểm tra bước 1]\n2. [Bước triển khai 2]\n-> Check 2: [Cách kiểm tra bước 2]'
    );

    return `# 🗺️ Quy Trình Làm Việc Với AI Agent

---
## 1. ĐỀ BÀI — *bài toán cần giải quyết*
${p}

## 2. Output — *Cái đích đó gồm những phần nào?*
${o}

## 3. Input — *Thông tin CHỈ TÔI biết mà Agent không tự biết*
${i}

## 4. Các bước triển khai — *Chia bước & Điểm kiểm tra*
${s}

---
> **Chỉ dẫn gửi AI Agent:**  
> Nhìn rõ rồi mới làm. Hãy đọc 4 phần trên. Nếu có mục nào tôi ghi **"chưa rõ"** hoặc còn mơ hồ, hãy hỏi lại tôi để chốt rõ trước khi bắt tay vào viết code. Làm xong bước nào, kiểm tra đúng Check của bước đó rồi mới đi tiếp.`;
  }

  function saveSpecDraft() {
    try {
      const draft = {
        problem: specProblem?.value || '',
        output: specOutput?.value || '',
        input: specInput?.value || '',
        steps: specSteps?.value || ''
      };
      localStorage.setItem(STORAGE_SPEC_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage errors
    }
  }

  function loadSpecDraft() {
    try {
      const raw = localStorage.getItem(STORAGE_SPEC_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (specProblem && draft.problem) specProblem.value = draft.problem;
      if (specOutput && draft.output) specOutput.value = draft.output;
      if (specInput && draft.input) specInput.value = draft.input;
      if (specSteps && draft.steps) specSteps.value = draft.steps;
    } catch {
      // Ignore parse errors
    }
  }

  function refreshSpecPreview() {
    if (specPreview) {
      specPreview.textContent = buildMarkdownSpec();
    }
    saveSpecDraft();
  }

  [specProblem, specOutput, specInput, specSteps].forEach((el) => {
    if (el) {
      el.addEventListener('input', refreshSpecPreview);
    }
  });

  document.querySelectorAll('.chip-unclear').forEach((chip) => {
    chip.addEventListener('click', () => {
      const targetId = chip.dataset.target;
      const field = document.getElementById(targetId);
      if (!field) return;
      const tag = 'chưa rõ — nhờ Agent hỏi lại tôi để làm rõ trước khi làm.';
      field.value = field.value.trim() ? `${field.value.trim()}\n- ${tag}` : tag;
      field.focus();
      refreshSpecPreview();
    });
  });

  if (btnFillSample) {
    btnFillSample.addEventListener('click', () => {
      if (specProblem) specProblem.value = SAMPLE_SPEC.problem;
      if (specOutput) specOutput.value = SAMPLE_SPEC.output;
      if (specInput) specInput.value = SAMPLE_SPEC.input;
      if (specSteps) specSteps.value = SAMPLE_SPEC.steps;
      refreshSpecPreview();
      showToast('Đã điền ví dụ mẫu — bạn có thể chỉnh sửa trực tiếp!');
    });
  }

  if (btnClearSpec) {
    btnClearSpec.addEventListener('click', () => {
      [specProblem, specOutput, specInput, specSteps].forEach((el) => {
        if (el) el.value = '';
      });
      refreshSpecPreview();
      showToast('Đã làm sạch form Quy trình.');
    });
  }

  if (btnCopySpec) {
    btnCopySpec.addEventListener('click', () => {
      copyText(buildMarkdownSpec(), 'Đã copy toàn bộ bản Quy trình 4 bước!');
    });
  }

  if (btnDownloadSpec) {
    btnDownloadSpec.addEventListener('click', () => {
      const content = buildMarkdownSpec();
      const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Quy-trinh.md';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Đã tải xuống file Quy-trinh.md!');
    });
  }

  loadSpecDraft();
  refreshSpecPreview();

  /* ------------------------------------------------------------------------
     6. FAQ Accordion
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      if (!item) return;
      const willOpen = !item.classList.contains('is-open');
      item.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
    });
  });

  /* ------------------------------------------------------------------------
     7. Scroll-Spy for Top Navigation
     ------------------------------------------------------------------------ */
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  const observedSections = Array.from(navLinks)
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    observedSections.forEach((sec) => observer.observe(sec));
  }
})();
