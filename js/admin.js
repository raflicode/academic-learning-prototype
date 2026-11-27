/* =========================================================
   ADMIN.JS — Program Admin Dashboard, Course CRUD, Prerequisite Graph,
              Specialization & Competency Management, Revision Handling,
              Curriculum Publishing Simulation
   ========================================================= */

window.AdminViews = (function () {
  let courseSearchQuery = '';
  let courseFilterSem = 'all';
  let courseSortBy = 'code';

  function render(pageId, container) {
    switch (pageId) {
      case 'dashboard':
        renderDashboard(container);
        break;
      case 'courses':
        renderCoursesPage(container);
        break;
      case 'prerequisites':
        renderPrerequisitesPage(container);
        break;
      case 'specializations-competencies':
        renderSpecCompPage(container);
        break;
      case 'settings':
        window.AppController.renderSettingsPage(container);
        break;
      default:
        renderDashboard(container);
    }
  }

  function renderDashboard(container) {
    const state = window.AppState.getState();
    const { escapeHtml, formatDateTime, getReviewStatusBadge } = window.AppUtils;

    const pendingCount = state.courses.filter(c => c.reviewStatus === 'pending').length;
    const needsRevCourses = state.courses.filter(c => c.reviewStatus === 'needs_revision');
    const unresolvedComments = state.revisionComments.filter(rc => !rc.resolved);
    const pub = state.publicationStatus;

    container.innerHTML = `
      <div class="hero-banner">
        <div>
          <span class="badge" style="background:rgba(255,255,255,0.2); color:#FFF; margin-bottom:8px;">
            Status Publikasi: ${escapeHtml(pub.status)}
          </span>
          <h2>Panel Pengelolaan Kurikulum Program Studi</h2>
          <p>Kelola mata kuliah, relasi prasyarat tanpa siklus, jalur spesialisasi, kompetensi, serta tanggapi catatan validasi dosen.</p>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button type="button" id="btn-publish-students" class="btn" style="background:#FFFFFF; color:var(--primary);">
            🚀 Publish to Students
          </button>
          <button type="button" class="btn" style="background:rgba(255,255,255,0.18); color:#FFFFFF;" data-nav-jump="courses">
            + Kelola Mata Kuliah
          </button>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div>
            <div class="stat-label">Total Mata Kuliah</div>
            <div class="stat-value">${state.courses.length}</div>
            <div class="stat-meta">${state.prerequisites.length} hubungan prasyarat</div>
          </div>
          <div class="stat-icon">📘</div>
        </div>

        <div class="stat-card">
          <div>
            <div class="stat-label">Spesialisasi & Kompetensi</div>
            <div class="stat-value">${state.specializations.length} / ${state.competencies.length}</div>
            <div class="stat-meta">Jalur peminatan & capaian</div>
          </div>
          <div class="stat-icon">🧭</div>
        </div>

        <div class="stat-card">
          <div>
            <div class="stat-label">Menunggu Validasi</div>
            <div class="stat-value text-warning">${pendingCount}</div>
            <div class="stat-meta">Dalam tinjauan dosen</div>
          </div>
          <div class="stat-icon">⏳</div>
        </div>

        <div class="stat-card">
          <div>
            <div class="stat-label">Perlu Revisi Dosen</div>
            <div class="stat-value text-danger">${needsRevCourses.length}</div>
            <div class="stat-meta">${unresolvedComments.length} catatan aktif</div>
          </div>
          <div class="stat-icon">!</div>
        </div>
      </div>

      <!-- Curriculum Revision Section -->
      <div class="card mb-4">
        <div class="card-header">
          <div>
            <h3 class="card-title">Catatan Revisi Dosen & Pengiriman Ulang (Curriculum Revision)</h3>
            <p class="text-muted" style="font-size:0.84rem;">Perbaiki mata kuliah yang berstatus Perlu Revisi lalu kirim ulang untuk divalidasi kembali oleh Dosen.</p>
          </div>
        </div>

        ${needsRevCourses.length === 0 && unresolvedComments.length === 0 ? `
          <div class="callout callout-success">
            Tidak ada permintaan revisi tertunda dari Dosen Validator saat ini.
          </div>
        ` : `
          <div style="display:flex; flex-direction:column; gap:12px;">
            ${needsRevCourses.map(course => {
              const relatedComments = state.revisionComments.filter(rc => rc.courseId === course.id);
              return `
                <div style="border:1.5px solid var(--danger); background:var(--danger-soft); border-radius:14px; padding:16px;">
                  <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap; margin-bottom:8px;">
                    <div>
                      <span class="badge badge-primary">${escapeHtml(course.code)}</span>
                      <strong style="margin-left:6px; font-size:1rem;">${escapeHtml(course.name)}</strong>
                      <span style="margin-left:8px;">${getReviewStatusBadge(course.reviewStatus)}</span>
                    </div>
                    <div style="display:flex; gap:8px; flex-wrap:wrap;">
                      <button type="button" class="btn btn-secondary btn-sm" data-edit-course-jump="${course.id}">
                        Perbaiki Mata Kuliah
                      </button>
                      <button type="button" class="btn btn-primary btn-sm" data-resubmit-course="${course.id}">
                        ↻ Resubmit for Validation
                      </button>
                    </div>
                  </div>
                  ${relatedComments.map(rc => `
                    <div style="background:#FFFFFF; padding:10px 12px; border-radius:8px; font-size:0.86rem; margin-top:6px;">
                      <strong>${escapeHtml(rc.author)}</strong> <span class="text-muted">(${formatDateTime(rc.createdAt)})</span>:
                      <p class="mt-1">${escapeHtml(rc.comment)}</p>
                    </div>
                  `).join('')}
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      <!-- Recent Admin / System Activity -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Aktivitas Pengelolaan Terbaru</h3>
          <span class="text-muted" style="font-size:0.78rem;">Publikasi terakhir: ${formatDateTime(pub.lastPublishedAt)}</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${state.studentCourseProgress.activityLogs.slice(0, 6).map(log => `
            <div style="display:flex; justify-content:space-between; gap:12px; padding-bottom:8px; border-bottom:1px solid var(--border-color); font-size:0.86rem; flex-wrap:wrap;">
              <div><strong>${escapeHtml(log.actor)}</strong> — ${escapeHtml(log.text)}</div>
              <span class="text-muted" style="font-size:0.75rem;">${formatDateTime(log.timestamp)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    document.getElementById('btn-publish-students')?.addEventListener('click', () => {
      window.AppUtils.confirmAction({
        title: 'Publikasikan Kurikulum ke Mahasiswa',
        message: 'Simulasi publikasi akan menandai struktur kurikulum saat ini sebagai Published dan aktif untuk tampilan Mahasiswa. Lanjutkan?',
        confirmText: 'Ya, Publish Sekarang',
        confirmClass: 'btn-primary',
        onConfirm: () => {
          window.AppState.publishCurriculumToStudents();
          window.AppUtils.showToast('Kurikulum berhasil dipublikasikan ke Mahasiswa (Simulasi).', 'success');
        }
      });
    });

    container.querySelectorAll('[data-nav-jump]').forEach(btn => {
      btn.addEventListener('click', () => window.AppController.navigateTo(btn.getAttribute('data-nav-jump')));
    });

    container.querySelectorAll('[data-edit-course-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cId = btn.getAttribute('data-edit-course-jump');
        window.AppController.navigateTo('courses');
        openCourseFormModal(cId);
      });
    });

    container.querySelectorAll('[data-resubmit-course]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cId = btn.getAttribute('data-resubmit-course');
        window.AppState.resubmitForValidation(cId);
        window.AppUtils.showToast(`Mata kuliah ${cId} berhasil dikirim ulang (Resubmit) ke Dosen Validator.`, 'success');
      });
    });
  }

  function renderCoursesPage(container) {
    const state = window.AppState.getState();
    const { escapeHtml, getReviewStatusBadge, getCourseTypeLabel } = window.AppUtils;

    const semesters = [...new Set(state.courses.map(c => c.semester))].sort((a, b) => a - b);

    let filtered = state.courses.filter(c => {
      const matchQ = !courseSearchQuery ||
        c.code.toLowerCase().includes(courseSearchQuery.toLowerCase()) ||
        c.name.toLowerCase().includes(courseSearchQuery.toLowerCase());
      const matchSem = courseFilterSem === 'all' || String(c.semester) === courseFilterSem;
      return matchQ && matchSem;
    });

    filtered.sort((a, b) => {
      if (courseSortBy === 'semester') return a.semester - b.semester || a.code.localeCompare(b.code);
      if (courseSortBy === 'name') return a.name.localeCompare(b.name);
      return a.code.localeCompare(b.code);
    });

    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Manajemen Mata Kuliah</h3>
            <p class="text-muted" style="font-size:0.84rem;">Tambah, ubah, hapus, dan atur metadata mata kuliah pada kurikulum</p>
          </div>
          <button type="button" id="btn-add-course" class="btn btn-primary">+ Tambah Mata Kuliah</button>
        </div>

        <div class="filter-group mb-4">
          <input type="search" id="admin-course-search" class="form-control" style="max-width:260px;"
                 placeholder="Cari kode atau nama mata kuliah..." value="${escapeHtml(courseSearchQuery)}" />
          <select id="admin-course-sem-filter" class="filter-select">
            <option value="all">Semua Semester</option>
            ${semesters.map(s => `<option value="${s}" ${courseFilterSem === String(s) ? 'selected' : ''}>Semester ${s}</option>`).join('')}
          </select>
          <select id="admin-course-sort" class="filter-select">
            <option value="code" ${courseSortBy === 'code' ? 'selected' : ''}>Urutkan: Kode</option>
            <option value="semester" ${courseSortBy === 'semester' ? 'selected' : ''}>Urutkan: Semester</option>
            <option value="name" ${courseSortBy === 'name' ? 'selected' : ''}>Urutkan: Nama</option>
          </select>
        </div>

        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Mata Kuliah</th>
                <th>Semester</th>
                <th>Jenis</th>
                <th>Status Validasi</th>
                <th>Prasyarat</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.length === 0 ? '<tr><td colspan="7" class="text-muted">Tidak ada mata kuliah yang sesuai filter.</td></tr>' : filtered.map(c => {
                const prereqs = window.AppState.getPrerequisitesForCourse(c.id);
                return `
                  <tr>
                    <td><strong>${escapeHtml(c.code)}</strong></td>
                    <td>
                      <div class="font-semibold">${escapeHtml(c.name)}</div>
                      <div class="text-muted" style="font-size:0.78rem; max-width:280px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                        ${escapeHtml(c.description)}
                      </div>
                    </td>
                    <td>Semester ${c.semester}</td>
                    <td><span class="badge badge-neutral">${getCourseTypeLabel(c.courseType)}</span></td>
                    <td>${getReviewStatusBadge(c.reviewStatus)}</td>
                    <td>
                      ${prereqs.length === 0 ? '<span class="text-muted">0 prasyarat</span>' : prereqs.map(p => `<span class="badge badge-primary">${escapeHtml(p.code)}</span>`).join(' ')}
                    </td>
                    <td>
                      <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        <button type="button" class="btn btn-ghost btn-sm" data-view-course="${c.id}">Detail</button>
                        <button type="button" class="btn btn-secondary btn-sm" data-edit-course="${c.id}">Edit</button>
                        ${c.reviewStatus === 'needs_revision' ? `
                          <button type="button" class="btn btn-primary btn-sm" data-resubmit-inline="${c.id}">Resubmit</button>
                        ` : ''}
                        <button type="button" class="btn btn-danger btn-sm" data-del-course="${c.id}">Hapus</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('btn-add-course')?.addEventListener('click', () => openCourseFormModal(null));

    document.getElementById('admin-course-search')?.addEventListener('input', (e) => {
      courseSearchQuery = e.target.value;
      renderCoursesPage(container);
    });
    document.getElementById('admin-course-sem-filter')?.addEventListener('change', (e) => {
      courseFilterSem = e.target.value;
      renderCoursesPage(container);
    });
    document.getElementById('admin-course-sort')?.addEventListener('change', (e) => {
      courseSortBy = e.target.value;
      renderCoursesPage(container);
    });

    container.querySelectorAll('[data-view-course]').forEach(btn => {
      btn.addEventListener('click', () => window.LearningResourceDrawer.openCourse(btn.getAttribute('data-view-course')));
    });

    container.querySelectorAll('[data-edit-course]').forEach(btn => {
      btn.addEventListener('click', () => openCourseFormModal(btn.getAttribute('data-edit-course')));
    });

    container.querySelectorAll('[data-resubmit-inline]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cId = btn.getAttribute('data-resubmit-inline');
        window.AppState.resubmitForValidation(cId);
        window.AppUtils.showToast(`Mata kuliah ${cId} dikirim ulang untuk validasi.`, 'success');
      });
    });

    container.querySelectorAll('[data-del-course]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cId = btn.getAttribute('data-del-course');
        const c = state.courses.find(item => item.id === cId);
        window.AppUtils.confirmAction({
          title: 'Hapus Mata Kuliah',
          message: `Yakin ingin menghapus mata kuliah "${c ? c.name : cId}"? Relasi prasyarat yang terhubung akan ikut dibersihkan.`,
          confirmText: 'Ya, Hapus',
          confirmClass: 'btn-danger',
          onConfirm: () => {
            window.AppState.deleteCourse(cId);
            window.AppUtils.showToast(`Mata kuliah ${cId} dihapus.`, 'info');
          }
        });
      });
    });
  }

  function openCourseFormModal(courseId) {
    const state = window.AppState.getState();
    const { escapeHtml } = window.AppUtils;
    const isEdit = Boolean(courseId);
    const course = isEdit ? state.courses.find(c => c.id === courseId) : null;

    const currentPrereqIds = isEdit
      ? state.prerequisites.filter(p => p.courseId === course.id).map(p => p.prerequisiteCourseId)
      : [];
    const currentSpecIds = isEdit
      ? state.specializations.filter(s => s.mandatoryCourseIds.includes(course.id) || s.electiveCourseIds.includes(course.id)).map(s => s.id)
      : [];
    const currentCompIds = isEdit
      ? state.competencies.filter(cm => cm.requiredCourseIds.includes(course.id)).map(cm => cm.id)
      : [];

    window.AppUtils.showCustomModal({
      title: isEdit ? `Edit Mata Kuliah: ${course.code}` : 'Tambah Mata Kuliah Baru',
      size: 'modal-lg',
      bodyHtml: `
        <form id="course-crud-form">
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Kode Mata Kuliah *</label>
              <input type="text" id="cf-code" class="form-control" required placeholder="Contoh: IS402"
                     value="${isEdit ? escapeHtml(course.code) : ''}" ${isEdit ? 'readonly style="background:var(--surface-alt);"' : ''} />
            </div>
            <div class="form-group">
              <label class="form-label">Nama Mata Kuliah *</label>
              <input type="text" id="cf-name" class="form-control" required placeholder="Contoh: Cloud Computing"
                     value="${isEdit ? escapeHtml(course.name) : ''}" />
            </div>
          </div>

          <div class="grid-3">
            <div class="form-group">
              <label class="form-label">Semester *</label>
              <select id="cf-semester" class="form-control">
                ${[1, 2, 3, 4, 5, 6, 7, 8].map(s => `
                  <option value="${s}" ${isEdit && course.semester === s ? 'selected' : ''}>Semester ${s}</option>
                `).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Jenis Mata Kuliah *</label>
              <select id="cf-type" class="form-control">
                <option value="mandatory" ${isEdit && course.courseType === 'mandatory' ? 'selected' : ''}>Wajib (Mandatory)</option>
                <option value="elective" ${isEdit && course.courseType === 'elective' ? 'selected' : ''}>Pilihan (Elective)</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Bobot SKS</label>
              <input type="number" id="cf-credits" class="form-control" min="1" max="6" value="${isEdit ? (course.credits || 3) : 3}" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Deskripsi Mata Kuliah *</label>
            <textarea id="cf-desc" class="form-control" rows="3" required placeholder="Deskripsi capaian dan ruang lingkup mata kuliah...">${isEdit ? escapeHtml(course.description) : ''}</textarea>
          </div>

          <div class="form-group">
            <label class="form-label">Daftar Prasyarat (Opsional — Otomatis dicek anti-siklus)</label>
            <div class="checkbox-grid">
              ${state.courses.filter(c => !isEdit || c.id !== course.id).map(c => `
                <label class="checkbox-item">
                  <input type="checkbox" name="cf-prereq" value="${c.id}" ${currentPrereqIds.includes(c.id) ? 'checked' : ''} />
                  <span><strong>${escapeHtml(c.code)}</strong> ${escapeHtml(c.name)}</span>
                </label>
              `).join('')}
            </div>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Spesialisasi Terkait</label>
              <div class="checkbox-grid" style="max-height:130px;">
                ${state.specializations.map(sp => `
                  <label class="checkbox-item">
                    <input type="checkbox" name="cf-spec" value="${sp.id}" ${currentSpecIds.includes(sp.id) ? 'checked' : ''} />
                    <span>${escapeHtml(sp.name)}</span>
                  </label>
                `).join('')}
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Kompetensi Terkait</label>
              <div class="checkbox-grid" style="max-height:130px;">
                ${state.competencies.map(cm => `
                  <label class="checkbox-item">
                    <input type="checkbox" name="cf-comp" value="${cm.id}" ${currentCompIds.includes(cm.id) ? 'checked' : ''} />
                    <span>${escapeHtml(cm.name)}</span>
                  </label>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="modal-actions mt-4">
            <button type="button" class="btn btn-secondary" data-close-modal="app-modal">Batal</button>
            <button type="submit" class="btn btn-primary">${isEdit ? 'Simpan Perubahan' : 'Tambah Mata Kuliah'}</button>
          </div>
        </form>
      `
    });

    document.getElementById('course-crud-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const prereqIds = [...document.querySelectorAll('input[name="cf-prereq"]:checked')].map(el => el.value);
      const specIds = [...document.querySelectorAll('input[name="cf-spec"]:checked')].map(el => el.value);
      const compIds = [...document.querySelectorAll('input[name="cf-comp"]:checked')].map(el => el.value);

      const res = window.AppState.saveCourse({
        id: isEdit ? course.id : null,
        code: document.getElementById('cf-code').value,
        name: document.getElementById('cf-name').value,
        semester: document.getElementById('cf-semester').value,
        courseType: document.getElementById('cf-type').value,
        credits: document.getElementById('cf-credits').value,
        description: document.getElementById('cf-desc').value,
        prereqIds,
        specIds,
        compIds
      }, isEdit);

      if (!res.ok) {
        window.AppUtils.showToast(res.message, 'danger');
        return;
      }
      window.AppUtils.closeModal('app-modal');
      window.AppUtils.showToast(res.message, 'success');
    });
  }

  function renderPrerequisitesPage(container) {
    const state = window.AppState.getState();
    const { escapeHtml } = window.AppUtils;

    container.innerHTML = `
      <div class="grid-2 mb-4">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Tambah Hubungan Prasyarat</h3>
          </div>
          <p class="text-muted mb-3" style="font-size:0.84rem;">
            Sistem secara otomatis memblokir relasi diri sendiri maupun hubungan melingkar (circular dependency) agar struktur Pohon Kompetensi tetap valid.
          </p>
          <form id="add-prereq-form">
            <div class="form-group">
              <label class="form-label">Mata Kuliah Prasyarat (Harus Selesai Lebih Dulu)</label>
              <select id="pr-source-select" class="form-control" required>
                <option value="">-- Pilih Mata Kuliah Prasyarat --</option>
                ${state.courses.map(c => `<option value="${c.id}">${escapeHtml(c.code)} — ${escapeHtml(c.name)} (Sem. ${c.semester})</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Mata Kuliah Tujuan (Yang Membutuhkan Prasyarat)</label>
              <select id="pr-target-select" class="form-control" required>
                <option value="">-- Pilih Mata Kuliah Tujuan --</option>
                ${state.courses.map(c => `<option value="${c.id}">${escapeHtml(c.code)} — ${escapeHtml(c.name)} (Sem. ${c.semester})</option>`).join('')}
              </select>
            </div>
            <button type="submit" class="btn btn-primary">+ Tambah Relasi Prasyarat</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Daftar Relasi Prasyarat Aktif (${state.prerequisites.length})</h3>
          </div>
          <div class="table-responsive" style="max-height:310px; overflow-y:auto;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Prasyarat</th>
                  <th>→</th>
                  <th>Mata Kuliah Tujuan</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${state.prerequisites.map(pr => {
                  const src = state.courses.find(c => c.id === pr.prerequisiteCourseId);
                  const tgt = state.courses.find(c => c.id === pr.courseId);
                  return `
                    <tr>
                      <td><strong>${src ? escapeHtml(src.code) : pr.prerequisiteCourseId}</strong> ${src ? escapeHtml(src.name) : ''}</td>
                      <td>→</td>
                      <td><strong>${tgt ? escapeHtml(tgt.code) : pr.courseId}</strong> ${tgt ? escapeHtml(tgt.name) : ''}</td>
                      <td>
                        <button type="button" class="btn btn-danger btn-sm" data-remove-prereq="${pr.id}">Hapus</button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Pratinjau Langsung Pohon Kompetensi & Ketergantungan</h3>
        </div>
        <div id="admin-prereq-tree-root"></div>
      </div>
    `;

    window.SkillTreeView.renderInto('admin-prereq-tree-root', { readOnly: true });

    document.getElementById('add-prereq-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const srcId = document.getElementById('pr-source-select').value;
      const tgtId = document.getElementById('pr-target-select').value;
      const res = window.AppState.addPrerequisite(tgtId, srcId);
      window.AppUtils.showToast(res.message, res.ok ? 'success' : 'danger');
    });

    container.querySelectorAll('[data-remove-prereq]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.AppState.removePrerequisite(btn.getAttribute('data-remove-prereq'));
        window.AppUtils.showToast('Relasi prasyarat dihapus.', 'info');
      });
    });
  }

  function renderSpecCompPage(container) {
    const state = window.AppState.getState();
    const { escapeHtml } = window.AppUtils;

    container.innerHTML = `
      <!-- Specializations Management -->
      <div class="card mb-4">
        <div class="card-header">
          <div>
            <h3 class="card-title">Manajemen Jalur Spesialisasi</h3>
            <p class="text-muted" style="font-size:0.84rem;">Atur jalur spesialisasi beserta daftar mata kuliah wajib dan pilihan</p>
          </div>
          <button type="button" id="btn-add-spec" class="btn btn-primary">+ Tambah Spesialisasi</button>
        </div>

        <div class="grid-2">
          ${state.specializations.map(sp => `
            <div style="border:1.5px solid var(--border-color); border-radius:14px; padding:16px; background:var(--surface-alt);">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; margin-bottom:8px;">
                <div>
                  <span class="badge badge-primary">${escapeHtml(sp.code)}</span>
                  <h4 style="font-size:1.05rem; margin-top:4px;">${escapeHtml(sp.name)}</h4>
                </div>
                <div style="display:flex; gap:6px;">
                  <button type="button" class="btn btn-secondary btn-sm" data-edit-spec="${sp.id}">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" data-del-spec="${sp.id}">Hapus</button>
                </div>
              </div>
              <p class="text-secondary" style="font-size:0.84rem; margin-bottom:10px;">${escapeHtml(sp.description)}</p>
              <div style="font-size:0.8rem; margin-bottom:4px;">
                <strong>Wajib:</strong> ${sp.mandatoryCourseIds.join(', ') || '-'}
              </div>
              <div style="font-size:0.8rem;">
                <strong>Pilihan:</strong> ${sp.electiveCourseIds.join(', ') || '-'}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Competencies Management -->
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Manajemen Pemetaan Kompetensi</h3>
            <p class="text-muted" style="font-size:0.84rem;">Tentukan kompetensi program dan aturan mata kuliah untuk membukanya</p>
          </div>
          <button type="button" id="btn-add-comp" class="btn btn-primary">+ Tambah Kompetensi</button>
        </div>

        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Nama Kompetensi</th>
                <th>Deskripsi</th>
                <th>Mata Kuliah Syarat</th>
                <th>Aturan Pembukaan</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${state.competencies.map(cm => `
                <tr>
                  <td><strong>${escapeHtml(cm.name)}</strong></td>
                  <td style="max-width:280px;">${escapeHtml(cm.description)}</td>
                  <td>
                    ${cm.requiredCourseIds.map(id => `<span class="badge badge-primary">${escapeHtml(id)}</span>`).join(' ') || '<span class="text-muted">-</span>'}
                  </td>
                  <td>
                    <span class="badge badge-neutral">${cm.ruleMode === 'ANY' ? 'Salah Satu MK Selesai' : 'Semua MK Selesai'}</span>
                  </td>
                  <td>
                    <button type="button" class="btn btn-secondary btn-sm" data-edit-comp="${cm.id}">Edit Aturan</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('btn-add-spec')?.addEventListener('click', () => openSpecModal(null));
    container.querySelectorAll('[data-edit-spec]').forEach(btn => {
      btn.addEventListener('click', () => openSpecModal(btn.getAttribute('data-edit-spec')));
    });
    container.querySelectorAll('[data-del-spec]').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = window.AppState.deleteSpecialization(btn.getAttribute('data-del-spec'));
        if (!res.ok) window.AppUtils.showToast(res.message, 'warning');
        else window.AppUtils.showToast('Spesialisasi berhasil dihapus.', 'info');
      });
    });

    document.getElementById('btn-add-comp')?.addEventListener('click', () => openCompModal(null));
    container.querySelectorAll('[data-edit-comp]').forEach(btn => {
      btn.addEventListener('click', () => openCompModal(btn.getAttribute('data-edit-comp')));
    });
  }

  function openSpecModal(specId) {
    const state = window.AppState.getState();
    const { escapeHtml } = window.AppUtils;
    const isEdit = Boolean(specId);
    const spec = isEdit ? state.specializations.find(s => s.id === specId) : null;

    window.AppUtils.showCustomModal({
      title: isEdit ? `Edit Spesialisasi: ${spec.name}` : 'Tambah Spesialisasi Baru',
      size: 'modal-lg',
      bodyHtml: `
        <form id="spec-crud-form">
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Kode Jalur *</label>
              <input type="text" id="sp-code" class="form-control" required placeholder="Contoh: AI" value="${isEdit ? escapeHtml(spec.code) : ''}" />
            </div>
            <div class="form-group">
              <label class="form-label">Nama Spesialisasi *</label>
              <input type="text" id="sp-name" class="form-control" required placeholder="Contoh: Artificial Intelligence" value="${isEdit ? escapeHtml(spec.name) : ''}" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Deskripsi Spesialisasi *</label>
            <textarea id="sp-desc" class="form-control" rows="2" required>${isEdit ? escapeHtml(spec.description) : ''}</textarea>
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Mata Kuliah Wajib</label>
              <div class="checkbox-grid">
                ${state.courses.map(c => `
                  <label class="checkbox-item">
                    <input type="checkbox" name="sp-mand" value="${c.id}" ${isEdit && spec.mandatoryCourseIds.includes(c.id) ? 'checked' : ''} />
                    <span><strong>${escapeHtml(c.code)}</strong> ${escapeHtml(c.name)}</span>
                  </label>
                `).join('')}
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Mata Kuliah Pilihan</label>
              <div class="checkbox-grid">
                ${state.courses.map(c => `
                  <label class="checkbox-item">
                    <input type="checkbox" name="sp-elec" value="${c.id}" ${isEdit && spec.electiveCourseIds.includes(c.id) ? 'checked' : ''} />
                    <span><strong>${escapeHtml(c.code)}</strong> ${escapeHtml(c.name)}</span>
                  </label>
                `).join('')}
              </div>
            </div>
          </div>
          <div class="modal-actions mt-4">
            <button type="button" class="btn btn-secondary" data-close-modal="app-modal">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan Spesialisasi</button>
          </div>
        </form>
      `
    });

    document.getElementById('spec-crud-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const mandatoryCourseIds = [...document.querySelectorAll('input[name="sp-mand"]:checked')].map(el => el.value);
      const electiveCourseIds = [...document.querySelectorAll('input[name="sp-elec"]:checked')].map(el => el.value);

      window.AppState.saveSpecialization({
        id: isEdit ? spec.id : null,
        code: document.getElementById('sp-code').value,
        name: document.getElementById('sp-name').value,
        description: document.getElementById('sp-desc').value,
        mandatoryCourseIds,
        electiveCourseIds
      }, isEdit);

      window.AppUtils.closeModal('app-modal');
      window.AppUtils.showToast('Data spesialisasi berhasil disimpan.', 'success');
    });
  }

  function openCompModal(compId) {
    const state = window.AppState.getState();
    const { escapeHtml } = window.AppUtils;
    const isEdit = Boolean(compId);
    const comp = isEdit ? state.competencies.find(c => c.id === compId) : null;

    window.AppUtils.showCustomModal({
      title: isEdit ? `Edit Kompetensi: ${comp.name}` : 'Tambah Kompetensi Baru',
      bodyHtml: `
        <form id="comp-crud-form">
          <div class="form-group">
            <label class="form-label">Nama Kompetensi *</label>
            <input type="text" id="cm-name" class="form-control" required value="${isEdit ? escapeHtml(comp.name) : ''}" />
          </div>
          <div class="form-group">
            <label class="form-label">Deskripsi Kompetensi *</label>
            <textarea id="cm-desc" class="form-control" rows="2" required>${isEdit ? escapeHtml(comp.description) : ''}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Aturan Terbukanya Kompetensi</label>
            <select id="cm-rule" class="form-control">
              <option value="ALL" ${isEdit && comp.ruleMode === 'ALL' ? 'selected' : ''}>Semua Mata Kuliah Terkait Harus Selesai (AND)</option>
              <option value="ANY" ${isEdit && comp.ruleMode === 'ANY' ? 'selected' : ''}>Minimal Salah Satu Mata Kuliah Selesai (OR)</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Mata Kuliah yang Dipetakan</label>
            <div class="checkbox-grid">
              ${state.courses.map(c => `
                <label class="checkbox-item">
                  <input type="checkbox" name="cm-courses" value="${c.id}" ${isEdit && comp.requiredCourseIds.includes(c.id) ? 'checked' : ''} />
                  <span><strong>${escapeHtml(c.code)}</strong> ${escapeHtml(c.name)}</span>
                </label>
              `).join('')}
            </div>
          </div>
          <div class="modal-actions mt-4">
            <button type="button" class="btn btn-secondary" data-close-modal="app-modal">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan Kompetensi</button>
          </div>
        </form>
      `
    });

    document.getElementById('comp-crud-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const requiredCourseIds = [...document.querySelectorAll('input[name="cm-courses"]:checked')].map(el => el.value);
      window.AppState.saveCompetency({
        id: isEdit ? comp.id : null,
        name: document.getElementById('cm-name').value,
        description: document.getElementById('cm-desc').value,
        ruleMode: document.getElementById('cm-rule').value,
        requiredCourseIds
      }, isEdit);

      window.AppUtils.closeModal('app-modal');
      window.AppUtils.showToast('Pemetaan kompetensi berhasil disimpan.', 'success');
    });
  }

  return {
    render
  };
})();
