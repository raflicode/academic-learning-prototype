/* =========================================================
   LECTURER.JS — Lecturer Dashboard, Curriculum Review,
                 Read-Only Skill Tree Inspection, Competency Mapping
   ========================================================= */

window.LecturerViews = (function () {
  function render(pageId, container) {
    switch (pageId) {
      case 'dashboard':
        renderDashboard(container);
        break;
      case 'curriculum-review':
        renderCurriculumReview(container);
        break;
      case 'competency-mapping':
        renderCompetencyMapping(container);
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
    const lecturer = state.users.lecturer;

    const pending = state.courses.filter(c => c.reviewStatus === 'pending');
    const validated = state.courses.filter(c => c.reviewStatus === 'validated');
    const needsRev = state.courses.filter(c => c.reviewStatus === 'needs_revision');
    const actionQueue = [...needsRev, ...pending];

    container.innerHTML = `
      <div class="hero-banner">
        <div>
          <span class="badge" style="background:rgba(255,255,255,0.2); color:#FFF; margin-bottom:8px;">
            Validator Kurikulum
          </span>
          <h2>Selamat bertugas, ${escapeHtml(lecturer.name)}</h2>
          <p>Terdapat <strong>${pending.length}</strong> pemetaan menunggu validasi dan <strong>${needsRev.length}</strong> pemetaan berstatus Perlu Revisi.</p>
        </div>
        <button type="button" class="btn" style="background:#FFFFFF; color:var(--primary);" data-nav-jump="curriculum-review">
          Mulai Tinjauan Kurikulum →
        </button>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div>
            <div class="stat-label">Menunggu Validasi</div>
            <div class="stat-value text-warning">${pending.length}</div>
            <div class="stat-meta">Perlu pemeriksaan dosen</div>
          </div>
          <div class="stat-icon">⏳</div>
        </div>

        <div class="stat-card">
          <div>
            <div class="stat-label">Tervalidasi</div>
            <div class="stat-value text-success">${validated.length}</div>
            <div class="stat-meta">Dari ${state.courses.length} total mata kuliah</div>
          </div>
          <div class="stat-icon">✓</div>
        </div>

        <div class="stat-card">
          <div>
            <div class="stat-label">Perlu Revisi</div>
            <div class="stat-value text-danger">${needsRev.length}</div>
            <div class="stat-meta">Menunggu perbaikan Admin</div>
          </div>
          <div class="stat-icon">!</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Daftar Pekerjaan yang Perlu Diperiksa</h3>
            <button type="button" class="btn btn-ghost btn-sm" data-nav-jump="curriculum-review">Semua Pemetaan →</button>
          </div>
          ${actionQueue.length === 0 ? '<p class="text-success font-semibold">✓ Seluruh pemetaan mata kuliah telah tervalidasi.</p>' : `
            <div style="display:flex; flex-direction:column; gap:10px;">
              ${actionQueue.map(c => `
                <div class="submaterial-item" style="margin-bottom:0;" data-inspect-course="${c.id}">
                  <div>
                    <span class="badge badge-primary">${escapeHtml(c.code)}</span>
                    <strong style="margin-left:6px;">${escapeHtml(c.name)}</strong>
                    <div class="text-muted" style="font-size:0.78rem; margin-top:2px;">Semester ${c.semester}</div>
                  </div>
                  ${getReviewStatusBadge(c.reviewStatus)}
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Aktivitas Validasi & Kurikulum Terbaru</h3>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${state.studentCourseProgress.activityLogs.slice(0, 6).map(log => `
              <div style="padding-bottom:8px; border-bottom:1px solid var(--border-color); font-size:0.86rem;">
                <div><strong>${escapeHtml(log.actor)}</strong>: ${escapeHtml(log.text)}</div>
                <span class="text-muted" style="font-size:0.74rem;">${formatDateTime(log.timestamp)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-nav-jump]').forEach(btn => {
      btn.addEventListener('click', () => window.AppController.navigateTo(btn.getAttribute('data-nav-jump')));
    });

    container.querySelectorAll('[data-inspect-course]').forEach(el => {
      el.addEventListener('click', () => {
        window.AppController.navigateTo('curriculum-review');
      });
    });
  }

  function renderCurriculumReview(container) {
    const state = window.AppState.getState();
    const { escapeHtml, formatDateTime, getReviewStatusBadge, getCourseTypeLabel } = window.AppUtils;

    container.innerHTML = `
      <div class="callout mb-4">
        <strong>Hak Akses Dosen Validator:</strong> Anda dapat memeriksa struktur mata kuliah, hubungan prasyarat, spesialisasi, pemetaan kompetensi, dan Pohon Kompetensi (read-only), lalu menetapkan status <strong>Tervalidasi</strong> atau <strong>Perlu Revisi</strong>.
      </div>

      <!-- Curriculum Table for Validation -->
      <div class="card mb-4">
        <div class="card-header">
          <h3 class="card-title">Daftar Pemetaan Kurikulum Mata Kuliah</h3>
          <button type="button" id="btn-toggle-readonly-tree" class="btn btn-secondary btn-sm">
            Tampilkan / Sembunyikan Pohon Kompetensi (Read-Only)
          </button>
        </div>

        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Mata Kuliah</th>
                <th>Sem / Jenis</th>
                <th>Prasyarat</th>
                <th>Spesialisasi & Kompetensi</th>
                <th>Status Validasi</th>
                <th>Keputusan Dosen</th>
              </tr>
            </thead>
            <tbody>
              ${state.courses.map(c => {
                const prereqs = window.AppState.getPrerequisitesForCourse(c.id);
                const specs = state.specializations.filter(
                  s => s.mandatoryCourseIds.includes(c.id) || s.electiveCourseIds.includes(c.id)
                );
                const comps = state.competencies.filter(comp => comp.requiredCourseIds.includes(c.id));
                const revInfo = state.curriculumReviews[c.id];
                const comments = state.revisionComments.filter(rc => rc.courseId === c.id && !rc.resolved);

                return `
                  <tr>
                    <td><strong>${escapeHtml(c.code)}</strong></td>
                    <td>
                      <div class="font-semibold">${escapeHtml(c.name)}</div>
                      <button type="button" class="btn btn-ghost btn-sm" style="padding:2px 6px; font-size:0.76rem;" data-preview-course="${c.id}">
                        Lihat Detail & Materi ↗
                      </button>
                      ${comments.length > 0 ? `
                        <div class="callout callout-danger mt-2" style="padding:8px 10px; font-size:0.78rem;">
                          <strong>Catatan Revisi:</strong> ${escapeHtml(comments[0].comment)}
                        </div>
                      ` : ''}
                    </td>
                    <td>
                      <div>Sem. ${c.semester}</div>
                      <span class="badge badge-neutral">${getCourseTypeLabel(c.courseType)}</span>
                    </td>
                    <td>
                      ${prereqs.length === 0 ? '<span class="text-muted">-</span>' : prereqs.map(p => `<span class="badge badge-neutral">${escapeHtml(p.code)}</span>`).join(' ')}
                    </td>
                    <td>
                      <div style="display:flex; flex-wrap:wrap; gap:4px;">
                        ${specs.map(s => `<span class="badge badge-spec">${escapeHtml(s.code)}</span>`).join('')}
                        ${comps.map(cm => `<span class="badge badge-primary">${escapeHtml(cm.name)}</span>`).join('')}
                      </div>
                    </td>
                    <td>
                      ${getReviewStatusBadge(c.reviewStatus)}
                      ${revInfo && revInfo.updatedAt ? `<div class="text-muted" style="font-size:0.72rem; margin-top:4px;">${formatDateTime(revInfo.updatedAt)}</div>` : ''}
                    </td>
                    <td>
                      <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        <button type="button" class="btn btn-success btn-sm" data-validate-course="${c.id}">
                          ✓ Tervalidasi
                        </button>
                        <button type="button" class="btn btn-warning btn-sm" data-revise-course="${c.id}">
                          ! Perlu Revisi
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Read-only Skill Tree Container -->
      <div id="lecturer-readonly-tree-card" class="card">
        <div class="card-header">
          <h3 class="card-title">Visualisasi Pohon Kompetensi (Mode Read-Only)</h3>
        </div>
        <div id="lecturer-skill-tree-root"></div>
      </div>
    `;

    window.SkillTreeView.renderInto('lecturer-skill-tree-root', { readOnly: true });

    document.getElementById('btn-toggle-readonly-tree')?.addEventListener('click', () => {
      document.getElementById('lecturer-readonly-tree-card')?.classList.toggle('hidden');
    });

    container.querySelectorAll('[data-preview-course]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.LearningResourceDrawer.openCourse(btn.getAttribute('data-preview-course'));
      });
    });

    container.querySelectorAll('[data-validate-course]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cId = btn.getAttribute('data-validate-course');
        window.AppState.validateCourseMapping(cId);
        window.AppUtils.showToast(`Pemetaan mata kuliah ${cId} berhasil divalidasi.`, 'success');
      });
    });

    container.querySelectorAll('[data-revise-course]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cId = btn.getAttribute('data-revise-course');
        const course = state.courses.find(c => c.id === cId);
        if (!course) return;

        window.AppUtils.showCustomModal({
          title: `Permintaan Revisi: ${course.code} — ${course.name}`,
          bodyHtml: `
            <form id="revision-comment-form">
              <div class="form-group">
                <label class="form-label" for="rev-comment-input">Catatan / Komentar Revisi untuk Program Admin *</label>
                <textarea id="rev-comment-input" class="form-control" rows="4" required placeholder="Tuliskan bagian prasyarat, deskripsi, atau pemetaan kompetensi yang perlu diperbaiki..."></textarea>
              </div>
              <div class="modal-actions">
                <button type="button" class="btn btn-secondary" data-close-modal="app-modal">Batal</button>
                <button type="submit" class="btn btn-warning">Kirim Status Perlu Revisi</button>
              </div>
            </form>
          `
        });

        document.getElementById('revision-comment-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const val = document.getElementById('rev-comment-input').value.trim();
          if (!val) {
            window.AppUtils.showToast('Komentar revisi wajib diisi.', 'danger');
            return;
          }
          window.AppState.requestCourseRevision(cId, val);
          window.AppUtils.closeModal('app-modal');
          window.AppUtils.showToast(`Status Perlu Revisi dan komentar dikirim ke Program Admin.`, 'warning');
        });
      });
    });
  }

  function renderCompetencyMapping(container) {
    const state = window.AppState.getState();
    const { escapeHtml, getReviewStatusBadge } = window.AppUtils;
    const comps = window.AppState.getCompetencyStatuses();

    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Pemetaan Kompetensi & Mata Kuliah Terkait</h3>
            <p class="text-muted" style="font-size:0.84rem;">Pemeriksaan aturan ketercapaian kompetensi program studi (Mode Read-Only)</p>
          </div>
        </div>

        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Nama Kompetensi</th>
                <th>Deskripsi Capaian</th>
                <th>Mata Kuliah Terkait</th>
                <th>Aturan Pembukaan</th>
                <th>Status Validasi MK</th>
              </tr>
            </thead>
            <tbody>
              ${comps.map(comp => {
                const allValidated = comp.requiredCourses.length > 0 && comp.requiredCourses.every(c => c.reviewStatus === 'validated');
                return `
                  <tr>
                    <td><strong>${escapeHtml(comp.name)}</strong></td>
                    <td style="max-width:300px;">${escapeHtml(comp.description)}</td>
                    <td>
                      <div style="display:flex; flex-wrap:wrap; gap:6px;">
                        ${comp.requiredCourses.map(rc => `
                          <span class="badge badge-primary">${escapeHtml(rc.code)} — ${escapeHtml(rc.name)}</span>
                        `).join('') || '<span class="text-muted">Belum dipetakan</span>'}
                      </div>
                    </td>
                    <td>
                      <span class="badge badge-neutral">
                        ${comp.ruleMode === 'ANY' ? 'Selesaikan Salah Satu MK' : 'Selesaikan Seluruh MK Terkait'}
                      </span>
                    </td>
                    <td>
                      ${allValidated ? getReviewStatusBadge('validated') : '<span class="badge badge-warning">Sebagian Belum Tervalidasi</span>'}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  return {
    render
  };
})();
