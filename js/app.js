/* =========================================================
   APP.JS — Main Application Bootstrap, Navigation Router,
            Global Search, Notifications, Theme Switcher, Settings
   ========================================================= */

window.AppController = (function () {
  let currentPage = window.location.hash.slice(1) || 'dashboard';

  const ROLE_MENUS = {
    student: [
      { id: 'dashboard', label: 'Dasbor', icon: '📊', subtitle: 'Ringkasan perjalanan pembelajaran akademik' },
      { id: 'skill-tree', label: 'Pohon Kompetensi', icon: '🌳', subtitle: 'Peta interaktif prasyarat mata kuliah & materi belajar' },
      { id: 'specialization', label: 'Spesialisasi', icon: '🧭', subtitle: 'Eksplorasi jalur peminatan akademik' },
      { id: 'progress', label: 'Progres Belajar', icon: '📈', subtitle: 'Pemantauan progres mata kuliah, submateri & kompetensi' },
      { id: 'settings', label: 'Pengaturan', icon: '⚙️', subtitle: 'Profil demo, tema warna, dan reset simulasi' }
    ],
    lecturer: [
      { id: 'dashboard', label: 'Dasbor', icon: '📊', subtitle: 'Ikhtisar status validasi pemetaan kurikulum' },
      { id: 'curriculum-review', label: 'Tinjauan Kurikulum', icon: '✅', subtitle: 'Validasi mata kuliah, prasyarat, dan catatan revisi' },
      { id: 'competency-mapping', label: 'Pemetaan Kompetensi', icon: '🎯', subtitle: 'Pemeriksaan keterkaitan mata kuliah dan kompetensi' },
      { id: 'settings', label: 'Pengaturan', icon: '⚙️', subtitle: 'Profil validator, tema warna, dan reset simulasi' }
    ],
    admin: [
      { id: 'dashboard', label: 'Dasbor', icon: '📊', subtitle: 'Pusat kendali kurikulum, revisi dosen & publikasi' },
      { id: 'courses', label: 'Mata Kuliah', icon: '📚', subtitle: 'Pengelolaan daftar mata kuliah kurikulum' },
      { id: 'prerequisites', label: 'Prasyarat', icon: '🔗', subtitle: 'Pengaturan graf prasyarat antar-mata kuliah' },
      { id: 'specializations-competencies', label: 'Spesialisasi & Kompetensi', icon: '🧭', subtitle: 'Pengelolaan jalur peminatan dan aturan kompetensi' },
      { id: 'settings', label: 'Pengaturan', icon: '⚙️', subtitle: 'Profil admin, tema warna, dan reset simulasi' }
    ]
  };

  function init() {
    window.AppI18n.init();
    window.AppState.init();
    window.AuthController.init();
    window.LearningResourceDrawer.init();

    bindGlobalUIEvents();

    window.AppState.subscribe((state, reason) => {
      if (reason === 'role' || reason === 'reset') {
        currentPage = 'dashboard';
        syncPageHash();
      }
      renderApp();
    });

    window.addEventListener('hashchange', () => {
      const pageFromHash = window.location.hash.slice(1) || 'dashboard';
      if (pageFromHash !== currentPage) {
        currentPage = pageFromHash;
        renderApp();
      }
    });

    renderApp();
    window.addEventListener('academic-language-change', renderApp);
  }

  function navigateTo(pageId) {
    currentPage = pageId;
    syncPageHash();
    renderApp();
  }

  function syncPageHash() {
    const pageHash = `#${encodeURIComponent(currentPage)}`;
    if (window.location.hash !== pageHash) {
      window.location.hash = pageHash;
    }
  }

  function renderApp() {
    const state = window.AppState.getState();
    window.AuthController.syncAuthVisibility();

    const role = state.appSettings.activeRole || 'student';
    const menus = ROLE_MENUS[role] || ROLE_MENUS.student;
    if (!menus.some(m => m.id === currentPage)) {
      currentPage = menus[0].id;
    }
    syncPageHash();

    renderSidebar(role, menus);
    renderHeader(role, menus);
    renderMainContent(role);
  }

  function renderSidebar(role, menus) {
    const state = window.AppState.getState();
    const navEl = document.getElementById('sidebar-nav');
    if (navEl) {
      const pendingReviews = state.courses.filter(c => c.reviewStatus === 'pending').length;
      const needsRev = state.courses.filter(c => c.reviewStatus === 'needs_revision').length;

      navEl.innerHTML = menus.map(m => {
        let badge = '';
        if (role === 'lecturer' && m.id === 'curriculum-review' && pendingReviews > 0) {
          badge = `<span class="nav-badge">${pendingReviews}</span>`;
        }
        if (role === 'admin' && m.id === 'dashboard' && needsRev > 0) {
          badge = `<span class="nav-badge">${needsRev}</span>`;
        }
        return `
          <button type="button" class="nav-item ${m.id === currentPage ? 'active' : ''}" data-nav-id="${m.id}" aria-label="${m.label}" title="${m.label}">
            <span>${m.icon}</span>
            <span>${m.label}</span>
            ${badge}
          </button>
        `;
      }).join('');

      navEl.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', () => {
          navigateTo(btn.getAttribute('data-nav-id'));
        });
      });
    }

    const widget = document.getElementById('curriculum-status-widget');
    if (widget) {
      const pub = state.publicationStatus;
      widget.innerHTML = `
        <div style="font-weight:600; color:#FFFFFF; margin-bottom:2px;">Kurikulum ${window.AppUtils.escapeHtml(pub.version)}</div>
        <div>${window.AppUtils.escapeHtml(pub.status)}</div>
      `;
    }
  }

  function renderHeader(role, menus) {
    const state = window.AppState.getState();
    const { escapeHtml } = window.AppUtils;
    const activeMenu = menus.find(m => m.id === currentPage) || menus[0];

    const titleEl = document.getElementById('page-title');
    const subEl = document.getElementById('page-subtitle');
    if (titleEl) titleEl.textContent = activeMenu.label;
    if (subEl) subEl.textContent = activeMenu.subtitle;

    const userObj = state.users[role] || state.users.student;
    const roleLabelMap = {
      student: 'Mahasiswa',
      lecturer: 'Dosen Validator',
      admin: 'Program Admin'
    };

    const userChip = document.getElementById('header-user-profile');
    if (userChip) {
      userChip.innerHTML = `
        <div class="user-avatar">${escapeHtml(userObj.avatarInitials)}</div>
        <div class="user-chip-info">
          <span class="user-chip-name">${escapeHtml(userObj.name)}</span>
          <span class="user-chip-role">${roleLabelMap[role]}</span>
        </div>
      `;
    }
  }

  function renderMainContent(role) {
    const container = document.getElementById('main-content');
    if (!container) return;

    if (role === 'student') {
      window.StudentViews.render(currentPage, container);
    } else if (role === 'lecturer') {
      window.LecturerViews.render(currentPage, container);
    } else if (role === 'admin') {
      window.AdminViews.render(currentPage, container);
    }

    if (currentPage === 'dashboard') {
      animateDashboardStats(container);
    }

    window.AppI18n.apply(document.body);
    window.AppI18n.apply(document.querySelector('title'));
  }

  function animateDashboardStats(container) {
    const reduceMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    container.querySelectorAll('.stat-value').forEach(element => {
      const finalText = element.textContent;
      const targets = finalText.match(/\d+/g);
      if (!targets || reduceMotion) return;

      const values = targets.map(Number);
      const duration = 850;
      let startTime = null;
      element.textContent = finalText.replace(/\d+/g, () => '0');

      function updateCounter(timestamp) {
        if (!element.isConnected) return;
        if (startTime === null) startTime = timestamp;

        const progress = Math.min(1, (timestamp - startTime) / duration);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        let valueIndex = 0;
        element.textContent = finalText.replace(/\d+/g, () =>
          String(Math.round(values[valueIndex++] * easedProgress))
        );

        if (progress < 1) {
          window.requestAnimationFrame(updateCounter);
        } else {
          element.textContent = finalText;
        }
      }

      window.requestAnimationFrame(updateCounter);
    });
  }

  function renderSettingsPage(container) {
    const state = window.AppState.getState();
    const { escapeHtml } = window.AppUtils;
    const role = state.appSettings.activeRole || 'student';
    const userObj = state.users[role];
    const currentTheme = state.appSettings.theme;

    const roleTitles = {
      student: 'Mahasiswa (Student)',
      lecturer: 'Dosen / Validator Kurikulum',
      admin: 'Program Admin'
    };

    container.innerHTML = `
      <div class="grid-2 mb-4">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Informasi Profil Demo</h3>
            <span class="badge badge-primary">${roleTitles[role]}</span>
          </div>
          <div style="display:flex; align-items:center; gap:14px; margin-bottom:16px;">
            <div class="user-avatar" style="width:52px; height:52px; font-size:1.1rem;">${escapeHtml(userObj.avatarInitials)}</div>
            <div>
              <h4 style="font-size:1.05rem;">${escapeHtml(userObj.name)}</h4>
              <p class="text-muted" style="font-size:0.84rem;">
                ${role === 'student' ? `NIM: ${userObj.nim} • ${userObj.program} (Semester ${userObj.semester})` : escapeHtml(userObj.department)}
              </p>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Perpindahan Peran Simulasi</label>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn ${role === 'student' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-switch-role="student">Mahasiswa</button>
              <button type="button" class="btn ${role === 'lecturer' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-switch-role="lecturer">Dosen Validator</button>
              <button type="button" class="btn ${role === 'admin' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-switch-role="admin">Program Admin</button>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Manajemen Data Simulasi & Reset Demo</h3>
          </div>
          <p class="text-secondary" style="font-size:0.88rem; margin-bottom:14px;">
            Seluruh perubahan progres belajar, validasi dosen, komentar revisi, kurikulum, dan tema tersimpan otomatis pada <strong>Local Storage</strong> browser Anda.
          </p>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" id="btn-reset-demo-settings" class="btn btn-danger">
              ↺ Reset Demo ke Kondisi Awal
            </button>
            <button type="button" id="btn-logout-settings" class="btn btn-secondary">
              Keluar ke Layar Pilih Peran
            </button>
          </div>
        </div>
      </div>

      <!-- Theme Switcher Section -->
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Pengaturan Tema Tampilan (Theme Switcher)</h3>
            <p class="text-muted" style="font-size:0.84rem;">Pilih palet warna antarmuka. Perubahan diterapkan langsung di seluruh peran dan tersimpan otomatis.</p>
          </div>
        </div>

        <div class="theme-grid">
          ${window.SeedData.THEMES.map(t => {
            const active = t.id === currentTheme;
            return `
              <button type="button" class="theme-option-card ${active ? 'active' : ''}" data-pick-theme="${t.id}">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <strong>${escapeHtml(t.name)}</strong>
                  ${active ? '<span class="badge badge-success">✓ Aktif</span>' : '<span class="badge badge-neutral">Pratinjau</span>'}
                </div>
                <div class="theme-swatches">
                  ${t.swatches.map(hex => `<span style="background:${hex};"></span>`).join('')}
                </div>
                <p class="text-muted" style="font-size:0.8rem;">${escapeHtml(t.desc)}</p>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-switch-role]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.AuthController.loginAs(btn.getAttribute('data-switch-role'));
      });
    });

    container.querySelectorAll('[data-pick-theme]').forEach(btn => {
      btn.addEventListener('click', () => {
        const themeId = btn.getAttribute('data-pick-theme');
        window.AppState.setTheme(themeId);
        window.AppUtils.showToast('Tema tampilan berhasil diperbarui.', 'success');
      });
    });

    document.getElementById('btn-reset-demo-settings')?.addEventListener('click', () => {
      window.AppUtils.confirmAction({
        title: 'Reset Data Simulasi Demo',
        message: 'Apakah Anda yakin ingin mengatur ulang seluruh data simulasi (progres mahasiswa, struktur kurikulum, validasi dosen, komentar revisi, dan tema ke Ocean Breeze)?',
        confirmText: 'Ya, Reset Semua Data',
        confirmClass: 'btn-danger',
        onConfirm: () => {
          window.AppState.resetDemo();
          window.AppUtils.showToast('Seluruh data berhasil dikembalikan ke seed awal.', 'success');
        }
      });
    });

    document.getElementById('btn-logout-settings')?.addEventListener('click', () => {
      window.AuthController.logoutToWelcome();
    });
  }

  function openThemeModal() {
    const state = window.AppState.getState();
    const { escapeHtml } = window.AppUtils;
    const currentTheme = state.appSettings.theme;
    const grid = document.getElementById('theme-options-grid');
    if (!grid) return;

    grid.innerHTML = window.SeedData.THEMES.map(t => {
      const active = t.id === currentTheme;
      return `
        <button type="button" class="theme-option-card ${active ? 'active' : ''}" data-modal-theme="${t.id}">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>${escapeHtml(t.name)}</strong>
            ${active ? '<span class="badge badge-success">✓ Aktif</span>' : '<span class="badge badge-neutral">Pilih</span>'}
          </div>
          <div class="theme-swatches">
            ${t.swatches.map(hex => `<span style="background:${hex};"></span>`).join('')}
          </div>
          <p class="text-muted" style="font-size:0.8rem;">${escapeHtml(t.desc)}</p>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('[data-modal-theme]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.AppState.setTheme(btn.getAttribute('data-modal-theme'));
        window.AppUtils.showToast('Tema berhasil diterapkan.', 'success');
        openThemeModal();
      });
    });

    window.AppUtils.openModal('theme-modal');
  }

  function bindGlobalUIEvents() {
    // Header Theme Switcher button
    document.getElementById('header-theme-btn')?.addEventListener('click', openThemeModal);

    // Header Notifications dropdown
    const notifBtn = document.getElementById('header-notif-btn');
    const notifDropdown = document.getElementById('notif-dropdown');
    notifBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!notifDropdown) return;
      const isHidden = notifDropdown.classList.contains('hidden');
      if (isHidden) {
        const state = window.AppState.getState();
        const logs = state.studentCourseProgress.activityLogs.slice(0, 5);
        notifDropdown.innerHTML = `
          <div style="font-weight:700; font-size:0.9rem; margin-bottom:10px;">Aktivitas Sistem Terbaru</div>
          ${logs.map(l => `
            <div style="padding:8px 0; border-bottom:1px solid var(--border-color); font-size:0.8rem;">
              <div><strong>${window.AppUtils.escapeHtml(l.actor)}</strong>: ${window.AppUtils.escapeHtml(l.text)}</div>
              <div class="text-muted" style="font-size:0.72rem; margin-top:2px;">${window.AppUtils.formatDateTime(l.timestamp)}</div>
            </div>
          `).join('')}
        `;
        notifDropdown.classList.remove('hidden');
      } else {
        notifDropdown.classList.add('hidden');
      }
    });

    // Global Search Input
    const searchInput = document.getElementById('global-search-input');
    const searchResults = document.getElementById('global-search-results');
    searchInput?.addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      if (!q || !searchResults) {
        searchResults?.classList.add('hidden');
        return;
      }
      const state = window.AppState.getState();
      const matchedCourses = state.courses.filter(
        c => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
      );
      const matchedComps = state.competencies.filter(
        cm => cm.name.toLowerCase().includes(q)
      );

      if (matchedCourses.length === 0 && matchedComps.length === 0) {
        searchResults.innerHTML = '<div class="search-item text-muted" style="font-size:0.84rem;">Tidak ada hasil ditemukan.</div>';
      } else {
        searchResults.innerHTML = [
          ...matchedCourses.map(c => `
            <div class="search-item" data-search-course="${c.id}">
              <div>
                <strong>${window.AppUtils.escapeHtml(c.code)}</strong> — ${window.AppUtils.escapeHtml(c.name)}
                <div class="text-muted" style="font-size:0.75rem;">Mata Kuliah • Semester ${c.semester}</div>
              </div>
              <span class="badge status-pill-${window.AppState.getCourseStatus(c.id)}">${window.AppUtils.getStatusLabel(window.AppState.getCourseStatus(c.id))}</span>
            </div>
          `),
          ...matchedComps.map(cm => `
            <div class="search-item" data-search-comp="${cm.id}">
              <div>
                <strong>★ ${window.AppUtils.escapeHtml(cm.name)}</strong>
                <div class="text-muted" style="font-size:0.75rem;">Kompetensi</div>
              </div>
            </div>
          `)
        ].join('');
      }
      searchResults.classList.remove('hidden');

      searchResults.querySelectorAll('[data-search-course]').forEach(el => {
        el.addEventListener('click', () => {
          searchResults.classList.add('hidden');
          searchInput.value = '';
          window.LearningResourceDrawer.openCourse(el.getAttribute('data-search-course'));
        });
      });

      searchResults.querySelectorAll('[data-search-comp]').forEach(el => {
        el.addEventListener('click', () => {
          searchResults.classList.add('hidden');
          searchInput.value = '';
          const role = window.AppState.getState().appSettings.activeRole;
          if (role === 'student') navigateTo('progress');
          else if (role === 'lecturer') navigateTo('competency-mapping');
          else navigateTo('specializations-competencies');
        });
      });
    });

    // Close dropdowns on outside click & modal close buttons
    document.addEventListener('click', (e) => {
      if (notifDropdown && !notifDropdown.contains(e.target) && e.target !== notifBtn) {
        notifDropdown.classList.add('hidden');
      }
      if (searchResults && !searchResults.contains(e.target) && e.target !== searchInput) {
        searchResults.classList.add('hidden');
      }
      const closeTarget = e.target.closest('[data-close-modal]');
      if (closeTarget) {
        window.AppUtils.closeModal(closeTarget.getAttribute('data-close-modal'));
      }
      const backdrop = e.target.closest('.modal-backdrop');
      if (backdrop && e.target === backdrop) {
        window.AppUtils.closeModal(backdrop.id);
      }
    });
  }

  return {
    init,
    navigateTo,
    renderSettingsPage
  };
})();

document.addEventListener('DOMContentLoaded', () => {
  window.AppController.init();
});
