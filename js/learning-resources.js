/* =========================================================
   LEARNING-RESOURCES.JS — Right-Side Drawer Course & Submaterial Panel
   ========================================================= */

window.LearningResourceDrawer = (function () {
  let currentCourseId = null;
  let selectedMaterialId = null;

  function init() {
    const closeBtn = document.getElementById('drawer-close-btn');
    const backdrop = document.getElementById('drawer-backdrop');

    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) {
        closeDrawer();
      }
    });
  }

  function isOpen() {
    const drawer = document.getElementById('learning-drawer');
    return drawer && drawer.classList.contains('open');
  }

  function openCourse(courseId, materialId = null) {
    currentCourseId = courseId;
    selectedMaterialId = materialId;
    render();
    const drawer = document.getElementById('learning-drawer');
    const backdrop = document.getElementById('drawer-backdrop');
    if (drawer) {
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
    }
    if (backdrop) backdrop.classList.remove('hidden');
  }

  function closeDrawer() {
    currentCourseId = null;
    selectedMaterialId = null;
    const drawer = document.getElementById('learning-drawer');
    const backdrop = document.getElementById('drawer-backdrop');
    if (drawer) {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
    }
    if (backdrop) backdrop.classList.add('hidden');
    if (window.SkillTreeView && typeof window.SkillTreeView.clearSelection === 'function') {
      window.SkillTreeView.clearSelection();
    }
  }

  function render() {
    if (!currentCourseId) return;
    const state = window.AppState.getState();
    const course = state.courses.find(c => c.id === currentCourseId);
    if (!course) {
      closeDrawer();
      return;
    }

    const { escapeHtml, getStatusLabel, getCourseTypeLabel } = window.AppUtils;
    const isStudent = state.appSettings.activeRole === 'student';
    const status = window.AppState.getCourseStatus(course.id);
    const prereqs = window.AppState.getPrerequisitesForCourse(course.id);
    const unmetPrereqs = window.AppState.getUnmetPrerequisites(course.id);
    const lockedReason = window.AppState.getLockedReason(course.id);
    const submaterials = window.AppState.getCourseSubmaterials(course.id);
    const subProgress = window.AppState.getSubmaterialProgress(course.id);
    const doneSet = new Set(state.studentCourseProgress.completedSubmaterials);

    const relatedSpecs = state.specializations.filter(
      s => s.mandatoryCourseIds.includes(course.id) || s.electiveCourseIds.includes(course.id)
    );
    const relatedComps = state.competencies.filter(c => c.requiredCourseIds.includes(course.id));

    // Header Meta
    const headerMeta = document.getElementById('drawer-header-meta');
    if (headerMeta) {
      headerMeta.innerHTML = `
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
          <span class="badge badge-primary">${escapeHtml(course.code)}</span>
          <span class="badge badge-neutral">Semester ${course.semester} • ${course.credits || 3} SKS</span>
          <span class="badge badge-neutral">${getCourseTypeLabel(course.courseType)}</span>
          <span class="badge status-pill-${status}">${getStatusLabel(status)}</span>
        </div>
        <h2 style="font-size:1.2rem;">${escapeHtml(course.name)}</h2>
      `;
    }

    const bodyEl = document.getElementById('drawer-body');
    if (!bodyEl) return;

    // If a specific submaterial is open, render submaterial detail view with back button
    if (selectedMaterialId) {
      const mat = submaterials.find(m => m.id === selectedMaterialId);
      if (mat) {
        const isDone = doneSet.has(mat.id);
        const ytQuery = encodeURIComponent(`${course.name} ${mat.title}`);
        const ytSearchUrl = `https://www.youtube.com/results?search_query=${ytQuery}`;

        bodyEl.innerHTML = `
          <button type="button" id="btn-back-to-course" class="btn btn-secondary btn-sm mb-3">
            ← Kembali ke Ringkasan Mata Kuliah
          </button>

          <div class="card mb-3" style="background: var(--surface-alt);">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap;">
              <div>
                <span class="badge badge-primary mb-2">Submateri ${mat.order} dari ${submaterials.length}</span>
                <h3 style="font-size:1.1rem;">${escapeHtml(mat.title)}</h3>
              </div>
              <span class="badge ${isDone ? 'badge-success' : 'badge-neutral'}">
                ${isDone ? '✓ Selesai Dipelajari' : 'Belum Dipelajari'}
              </span>
            </div>

            <div class="mt-3">
              <h4 style="font-size:0.86rem; color:var(--text-secondary); margin-bottom:4px;">Penjelasan Materi</h4>
              <p style="font-size:0.9rem;">${escapeHtml(mat.explanation)}</p>
            </div>

            ${mat.objectives && mat.objectives.length > 0 ? `
              <div class="mt-3">
                <h4 style="font-size:0.86rem; color:var(--text-secondary); margin-bottom:4px;">Tujuan Pembelajaran</h4>
                <ul style="padding-left:18px; font-size:0.88rem; color:var(--text-main);">
                  ${mat.objectives.map(obj => `<li class="mt-1">${escapeHtml(obj)}</li>`).join('')}
                </ul>
              </div>
            ` : ''}
          </div>

          <div class="card mb-3">
            <h4 style="font-size:0.95rem; margin-bottom:6px;">Video Pembelajaran</h4>
            ${mat.videoUrl ? `
              <div class="video-embed-box">
                <iframe
                  src="${escapeHtml(mat.videoUrl)}"
                  title="${escapeHtml(mat.title)}"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowfullscreen>
                </iframe>
              </div>
              <p class="text-muted" style="font-size:0.78rem;">Jika pemutar terblokir jaringan lokal, Anda dapat <a href="${ytSearchUrl}" target="_blank" rel="noopener noreferrer">membuka pencarian materi di YouTube ↗</a>.</p>
            ` : `
              <div class="video-fallback-box">
                <p class="font-semibold mb-1">Video pembelajaran belum ditambahkan untuk submateri ini</p>
                <p class="text-muted mb-3" style="font-size:0.84rem;">Untuk menjaga keakuratan tautan, sistem tidak menampilkan video acak. Gunakan pencarian terarah di bawah ini:</p>
                <a href="${ytSearchUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
                  Cari Video "${escapeHtml(mat.title)}" di YouTube ↗
                </a>
              </div>
            `}
          </div>

          <div class="card mb-3">
            <h4 style="font-size:0.95rem; margin-bottom:8px;">Referensi Tambahan</h4>
            ${mat.references && mat.references.length > 0 ? `
              <div style="display:flex; flex-direction:column; gap:8px;">
                ${mat.references.map(ref => `
                  <a href="${escapeHtml(ref.url)}" target="_blank" rel="noopener noreferrer" class="submaterial-item" style="margin-bottom:0;">
                    <span style="font-size:0.86rem; font-weight:500;">📄 ${escapeHtml(ref.label)}</span>
                    <span class="badge badge-primary">Buka ↗</span>
                  </a>
                `).join('')}
              </div>
            ` : '<p class="text-muted" style="font-size:0.85rem;">Belum ada tautan referensi tambahan.</p>'}
          </div>

          ${isStudent ? `
            <div class="card" style="background: var(--surface-alt);">
              ${status === 'locked' ? `
                <div class="callout callout-warning">
                  <strong>Mata Kuliah Masih Terkunci:</strong> ${escapeHtml(lockedReason)}
                </div>
              ` : `
                <button type="button" id="btn-toggle-submaterial" class="btn ${isDone ? 'btn-secondary' : 'btn-success'} btn-block">
                  ${isDone ? 'Batalkan Penyelesaian Submateri' : '✓ Tandai Submateri Selesai'}
                </button>
              `}
            </div>
          ` : ''}
        `;

        document.getElementById('btn-back-to-course')?.addEventListener('click', () => {
          selectedMaterialId = null;
          render();
        });

        document.getElementById('btn-toggle-submaterial')?.addEventListener('click', () => {
          window.AppState.toggleSubmaterialComplete(mat.id);
          window.AppUtils.showToast(
            isDone ? 'Status submateri dikembalikan ke Belum Dipelajari.' : 'Submateri ditandai Selesai!',
            isDone ? 'info' : 'success'
          );
          render();
        });

        return;
      }
    }

    // Default Course Overview inside Drawer
    bodyEl.innerHTML = `
      ${status === 'locked' ? `
        <div class="callout callout-danger mb-3">
          <strong>Status Terkunci:</strong> ${escapeHtml(lockedReason)}
        </div>
      ` : ''}

      <div class="mb-3">
        <h4 style="font-size:0.86rem; color:var(--text-secondary); margin-bottom:4px;">Deskripsi Mata Kuliah</h4>
        <p style="font-size:0.9rem;">${escapeHtml(course.description)}</p>
      </div>

      <div class="grid-2 mb-3" style="gap:12px;">
        <div class="card" style="padding:14px; background:var(--surface-alt);">
          <div class="stat-label">Prasyarat Mata Kuliah</div>
          ${prereqs.length === 0 ? '<span class="text-muted" style="font-size:0.85rem;">Tidak ada prasyarat</span>' : `
            <div style="display:flex; flex-direction:column; gap:6px; margin-top:4px;">
              ${prereqs.map(p => {
                const pDone = window.AppState.getCourseStatus(p.id) === 'completed';
                return `
                  <div style="display:flex; align-items:center; justify-content:space-between; font-size:0.82rem;">
                    <span><strong>${escapeHtml(p.code)}</strong> ${escapeHtml(p.name)}</span>
                    <span class="badge ${pDone ? 'badge-success' : 'badge-danger'}">${pDone ? '✓ Terpenuhi' : 'Belum Selesai'}</span>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>

        <div class="card" style="padding:14px; background:var(--surface-alt);">
          <div class="stat-label">Spesialisasi & Kompetensi</div>
          <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:4px;">
            ${relatedSpecs.map(s => `<span class="badge badge-spec">${escapeHtml(s.name)}</span>`).join('')}
            ${relatedComps.map(c => `<span class="badge badge-primary">★ ${escapeHtml(c.name)}</span>`).join('')}
            ${relatedSpecs.length === 0 && relatedComps.length === 0 ? '<span class="text-muted" style="font-size:0.82rem;">Mata kuliah dasar umum</span>' : ''}
          </div>
        </div>
      </div>

      <!-- Submaterial Progress (Explicitly separated from Course Completion Status) -->
      <div class="card mb-3">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <h4 style="font-size:0.95rem;">Progres Submateri</h4>
          <span class="font-bold text-primary" style="font-size:0.88rem;">${subProgress.completed} / ${subProgress.total} (${subProgress.percent}%)</span>
        </div>
        <div class="progress-track mb-3">
          <div class="progress-fill" style="width:${subProgress.percent}%;"></div>
        </div>

        <h4 style="font-size:0.86rem; color:var(--text-secondary); margin-bottom:8px;">Daftar Submateri (Klik untuk Membuka Materi & Video)</h4>
        ${submaterials.length === 0 ? '<p class="text-muted" style="font-size:0.85rem;">Belum ada submateri terdaftar.</p>' : `
          <div>
            ${submaterials.map(m => {
              const isDone = doneSet.has(m.id);
              return `
                <div class="submaterial-item ${isDone ? 'done' : ''}" data-open-mat="${m.id}">
                  <div>
                    <div style="font-size:0.88rem; font-weight:600;">${m.order}. ${escapeHtml(m.title)}</div>
                    <div class="text-muted" style="font-size:0.78rem;">
                      ${m.videoUrl ? '▶ Video YouTube tersedia' : '🔍 Referensi & pencarian materi'}
                    </div>
                  </div>
                  <span class="badge ${isDone ? 'badge-success' : 'badge-neutral'}">
                    ${isDone ? '✓ Selesai' : 'Buka →'}
                  </span>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      <!-- Course Completion Simulation Controls (Student Only) -->
      ${isStudent ? `
        <div class="card" style="background:var(--surface-alt);">
          <h4 style="font-size:0.92rem; margin-bottom:6px;">Simulasi Status Mata Kuliah</h4>
          <p class="text-muted mb-3" style="font-size:0.8rem;">
            Progres submateri dihitung terpisah dari status kelulusan mata kuliah. Gunakan tombol di bawah untuk mensimulasikan status akademik Anda.
          </p>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            ${status === 'available' ? `
              <button type="button" id="btn-start-course" class="btn btn-secondary">
                Mulai Pelajari Mata Kuliah
              </button>
            ` : ''}
            ${status !== 'completed' ? `
              <button type="button" id="btn-complete-course" class="btn btn-primary" ${status === 'locked' ? 'disabled' : ''}>
                ✓ Tandai Mata Kuliah Selesai
              </button>
            ` : `
              <span class="badge badge-success" style="padding:8px 14px; font-size:0.84rem;">
                ✓ Mata Kuliah Ini Sudah Diselesaikan
              </span>
            `}
          </div>
          ${unmetPrereqs.length > 0 ? `
            <p class="text-danger mt-2" style="font-size:0.8rem;">
              Selesaikan prasyarat terlebih dahulu sebelum menandai mata kuliah ini selesai.
            </p>
          ` : ''}
        </div>
      ` : `
        <div class="callout">
          <strong>Mode Tinjauan (${state.appSettings.activeRole === 'lecturer' ? 'Dosen' : 'Admin'}):</strong> Anda sedang melihat pratinjau struktur materi mata kuliah sebagaimana tampil pada mahasiswa.
        </div>
      `}
    `;

    bodyEl.querySelectorAll('[data-open-mat]').forEach(el => {
      el.addEventListener('click', () => {
        selectedMaterialId = el.getAttribute('data-open-mat');
        render();
      });
    });

    document.getElementById('btn-start-course')?.addEventListener('click', () => {
      const res = window.AppState.startCourse(course.id);
      window.AppUtils.showToast(res.message, res.ok ? 'success' : 'warning');
      render();
    });

    document.getElementById('btn-complete-course')?.addEventListener('click', () => {
      window.AppUtils.confirmAction({
        title: 'Tandai Mata Kuliah Selesai',
        message: `Apakah Anda yakin ingin menandai mata kuliah "${course.name} (${course.code})" sebagai Selesai? Tindakan ini akan membuka prasyarat mata kuliah lanjutan dan mengevaluasi kompetensi terkait.`,
        confirmText: 'Ya, Tandai Selesai',
        confirmClass: 'btn-primary',
        onConfirm: () => {
          const res = window.AppState.markCourseCompleted(course.id);
          window.AppUtils.showToast(res.message, res.ok ? 'success' : 'danger');
          render();
        }
      });
    });
  }

  return {
    init,
    openCourse,
    closeDrawer,
    render
  };
})();
