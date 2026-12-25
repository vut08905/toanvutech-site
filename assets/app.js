/* ============================================================================
   Vũ Xuân Toàn — UI Interactions, Scroll Story, Demo Tabs, Mode Switch
   ============================================================================ */
(function () {
  'use strict';

  const topNav = document.getElementById('topNav');
  const scrollProg = document.getElementById('scrollProg');
  const mobDock = document.getElementById('mobDock');
  const heroEl = document.querySelector('header.hero');
  const storyEl = document.getElementById('story');
  const storyBeats = Array.from(document.querySelectorAll('.story-beat'));
  const storyFill = document.getElementById('storyFill');
  const storyCurNum = document.getElementById('storyCurNum');
  const deviceFrame = document.getElementById('deviceFrame');
  const navLinks = Array.from(document.querySelectorAll('nav.navlinks a[href^="#"]'));
  const observedSections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  /* ---- Cursor glow position ---- */
  window.addEventListener('pointermove', (e) => {
    document.documentElement.style.setProperty('--mx', e.clientX + 'px');
    document.documentElement.style.setProperty('--my', e.clientY + 'px');
  }, { passive: true });

  /* ---- Reveal on scroll ---- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  /* ---- Scroll choreography ---- */
  let lastBeat = -1;
  function onScroll() {
    const sy = window.scrollY || window.pageYOffset;
    const vh = window.innerHeight;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);

    if (scrollProg) {
      scrollProg.style.transform = `scaleX(${Math.min(1, sy / maxScroll).toFixed(4)})`;
    }
    if (topNav) {
      topNav.classList.toggle('solid', sy > 28);
    }
    if (mobDock && heroEl) {
      mobDock.classList.toggle('show', heroEl.getBoundingClientRect().bottom < 120);
    }

    // Story captions + vertical progress rail
    if (storyEl && storyBeats.length) {
      const sr = storyEl.getBoundingClientRect();
      const total = Math.max(1, sr.height - vh);
      const p = Math.min(1, Math.max(0, -sr.top / total));

      if (storyFill) {
        storyFill.style.transform = `scaleY(${p.toFixed(4)})`;
      }

      const idx = Math.min(storyBeats.length - 1, Math.floor(p * storyBeats.length * 0.999));
      if (idx !== lastBeat) {
        lastBeat = idx;
        storyBeats.forEach((b, i) => b.classList.toggle('on', i === idx));
        if (storyCurNum) {
          storyCurNum.textContent = idx === 0 ? '01' : String(idx).padStart(2, '0');
        }
      }
    }

    // 3D perspective flatten for #demo showcase frame
    if (deviceFrame) {
      const r = deviceFrame.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (vh * 0.95 - r.top) / (vh * 0.72)));
      const tilt = (1 - progress) * 20;
      const scale = 0.94 + progress * 0.06;
      deviceFrame.style.setProperty('--tilt', tilt.toFixed(2) + 'deg');
      deviceFrame.style.setProperty('--dscale', scale.toFixed(3));
    }

    // Active nav indicator
    let curId = '';
    const mid = vh * 0.35;
    observedSections.forEach((sec) => {
      const r = sec.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) {
        curId = '#' + sec.id;
      }
    });
    navLinks.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === curId));
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---- Interactive Demo Tabs (4 real projects) ---- */
  const demoProjects = {
    dungeon: {
      cat: 'Game 2D · Đang phát triển',
      title: 'Dungeon V1',
      desc: 'Game đánh quái góc nhìn từ trên xuống, lấy cảm hứng DanMachi: 71 tầng hầm ngục, pixel art, lên cấp theo chỉ số Falna, chết mất hết về tầng 1. Hỗ trợ co-op tối đa 4 người và PvP đang phát triển.',
      img: 'projects-img/dungeon.webp',
      alt: 'Dungeon V1 — sprite pixel art: kiếm sĩ, goblin, kobold và tile hầm ngục',
      tech: ['Godot', 'Pixel art', 'Cloudflare Workers', 'D1 Database'],
      url: 'https://play.vuxuantoan.me/',
      cta: 'Chơi thử ngay ↗',
      badge: 'Live · Chơi thử',
      badgeAmber: false
    },
    wms: {
      cat: 'Hệ thống kho · Lam Phong Tech',
      title: 'Vĩnh Giang WMS',
      desc: 'Hệ thống quản lý kho full-stack thực tế: web 86 trang, 120 API, PostgreSQL 33 bảng; app mobile 3 vai trò Thủ kho / Xe nâng / Kiểm kê, quét barcode bằng camera và FEFO picking. Thực tập 03–07/2026.',
      img: 'projects-img/wms.webp',
      alt: 'Vĩnh Giang WMS — giao diện đăng nhập hệ thống quản lý kho',
      tech: ['Next.js 16', 'React 19', 'PostgreSQL', 'Prisma 7', 'Expo 51'],
      url: '/projects.html',
      cta: 'Xem chi tiết ↗',
      badge: 'Production Pilot',
      badgeAmber: true
    },
    mamvan: {
      cat: 'Nền tảng giáo dục · Live',
      title: 'Mầm Văn',
      desc: 'Nền tảng dạy và học văn trực tuyến: giáo viên soạn bài, học sinh làm bài, chấm tự luận, AI Studio hỗ trợ, cây tăng trưởng và điểm danh. Đang phục vụ người dùng thực tế.',
      img: 'projects-img/mamvan.webp',
      alt: 'Mầm Văn — trang đăng nhập nền tảng học văn trực tuyến',
      tech: ['React', 'Node.js', 'MySQL', 'Supabase', 'AI Studio'],
      url: 'https://mamvan.pro.vn',
      cta: 'Mở Mầm Văn ↗',
      badge: 'Live · mamvan.pro.vn',
      badgeAmber: false
    },
    toeic: {
      cat: 'Luyện thi tiếng Anh · Live',
      title: 'TOEIC Master',
      desc: 'Ứng dụng luyện thi TOEIC đầy đủ Part 1–7 với audio nghe, lưới câu hỏi trực quan, chế độ luyện tập theo đề hoặc trộn đề ngẫu nhiên, đồng hồ đếm ngược và chấm điểm tự động.',
      img: 'projects-img/toeic.webp',
      alt: 'TOEIC Master — giao diện luyện thi TOEIC Part 1 đến Part 7',
      tech: ['HTML', 'CSS', 'JavaScript', 'Audio Player'],
      url: 'https://vuxuantoan.me/toeic/',
      cta: 'Mở TOEIC Master ↗',
      badge: 'Live · /toeic/',
      badgeAmber: false
    }
  };

  const tabBtns = Array.from(document.querySelectorAll('.demo-tab'));
  const dImg = document.getElementById('demoImg');
  const dCat = document.getElementById('demoCat');
  const dTitle = document.getElementById('demoTitle');
  const dDesc = document.getElementById('demoDesc');
  const dTech = document.getElementById('demoTech');
  const dLink = document.getElementById('demoLink');
  const dBadge = document.getElementById('demoBadge');

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.proj;
      const p = demoProjects[key];
      if (!p) return;
      tabBtns.forEach((b) => {
        b.classList.toggle('on', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      if (dImg) {
        dImg.style.opacity = '0.2';
        setTimeout(() => {
          dImg.src = p.img;
          dImg.alt = p.alt;
          dImg.style.opacity = '1';
        }, 120);
      }
      if (dCat) dCat.textContent = p.cat;
      if (dTitle) dTitle.textContent = p.title;
      if (dDesc) dDesc.textContent = p.desc;
      if (dTech) dTech.innerHTML = p.tech.map((t) => `<span class="chip">${t}</span>`).join('');
      if (dLink) {
        dLink.href = p.url;
        dLink.textContent = p.cta;
        if (p.url.startsWith('http')) {
          dLink.target = '_blank';
          dLink.rel = 'noopener';
        } else {
          dLink.removeAttribute('target');
          dLink.removeAttribute('rel');
        }
      }
      if (dBadge) {
        dBadge.textContent = p.badge;
        dBadge.classList.toggle('amber', p.badgeAmber);
      }
    });
  });

  /* ---- Interactive Cockpit vs Autonomous 3D Toggle ---- */
  const seg = document.getElementById('modeSeg');
  const pill3d = document.getElementById('pill3d');
  const modeLeftLabel = document.getElementById('modeLeftLabel');
  const modeRightLabel = document.getElementById('modeRightLabel');
  const modeCardLeft = document.getElementById('modeCardLeft');
  const modeCardRight = document.getElementById('modeCardRight');
  const segBtns = Array.from(document.querySelectorAll('#modeSeg button'));

  let currentMode = 'cockpit';
  function setMode(mode, ping) {
    currentMode = mode;
    if (seg) seg.dataset.mode = mode;
    if (pill3d) {
      pill3d.dataset.mode = mode;
      pill3d.setAttribute('aria-checked', mode === 'auto' ? 'true' : 'false');
      if (ping) {
        pill3d.classList.remove('ping');
        void pill3d.offsetWidth;
        pill3d.classList.add('ping');
      }
    }
    segBtns.forEach((b) => b.classList.toggle('on', b.dataset.setMode === mode));
    if (modeLeftLabel) modeLeftLabel.classList.toggle('on', mode === 'cockpit');
    if (modeRightLabel) modeRightLabel.classList.toggle('on', mode === 'auto');
    if (modeCardLeft) modeCardLeft.classList.toggle('active', mode === 'cockpit');
    if (modeCardRight) modeCardRight.classList.toggle('active', mode === 'auto');
  }

  segBtns.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.setMode, true)));
  if (pill3d) pill3d.addEventListener('click', () => setMode(currentMode === 'cockpit' ? 'auto' : 'cockpit', true));
  if (modeLeftLabel) modeLeftLabel.addEventListener('click', () => setMode('cockpit', true));
  if (modeRightLabel) modeRightLabel.addEventListener('click', () => setMode('auto', true));
  if (modeCardLeft) modeCardLeft.addEventListener('click', () => setMode('cockpit', true));
  if (modeCardRight) modeCardRight.addEventListener('click', () => setMode('auto', true));

  /* ---- Copy email buttons ---- */
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const email = 'vut08905@vuxuantoan.me';
      const done = () => {
        const orig = btn.textContent;
        btn.textContent = 'Đã chép ✓';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove('copied');
        }, 1900);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done).catch(done);
      } else {
        done();
      }
    });
  });

  /* ---- Year fallback if needed ---- */
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();
})();
