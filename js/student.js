/* =========================================================
   STUDENT.JS — Student Dashboard, Skill Tree Page,
                Specialization Explorer, Progress Tracking, Settings
   ========================================================= */

window.StudentViews = (function () {
  function render(pageId, container) {
    switch (pageId) {
      case 'dashboard':
        renderDashboard(container);
        break;
      case 'skill-tree':
        renderSkillTreePage(container);
        break;
      case 'specialization':
        renderSpecializationPage(container);
        break;
      case 'progress':
        renderProgressPage(container);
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
    const { escapeHtml, formatDateTime, getStatusLabel } = window.AppUtils;
    const student = state.users.student;
    const prog = window.AppState.getOverallAcademicProgress();
    const comps = window.AppState.getCompetencyStatuses();
    const unlockedComps = comps.filter(c => c.unlocked);
    const activeSpec = state.specializations.find(s => s.id === state.studentCourseProgress.selectedSpecializationId);

    // Recommended next courses: In Progress first, then Available sorted by semester
    const nextCourses = state.courses
      .map(c => ({ ...c, status: window.AppState.getCourseStatus(c.id) }))
      .filter(c => c.status === 'in_progress' || c.status === 'available')
      .sort((a, b) => (a.status === 'in_progress' ? -1 : 1) || a.semester - b.semester)
      .slice(0, 4);
    const semesters = [...new Set(state.courses.map(course => course.semester))].sort((a, b) => a - b);
    const semesterStats = semesters.map(semester => {
      const courses = state.courses.filter(course => course.semester === semester);
      return {
        semester,
        completed: courses.filter(course => window.AppState.getCourseStatus(course.id) === 'completed').length,
        inProgress: courses.filter(course => window.AppState.getCourseStatus(course.id) === 'in_progress').length,
        available: courses.filter(course => window.AppState.getCourseStatus(course.id) === 'available').length,
        locked: courses.filter(course => window.AppState.getCourseStatus(course.id) === 'locked').length
      };
    });
    const maxSemesterCount = Math.max(1, ...semesterStats.map(stats =>
      Math.max(stats.completed, stats.inProgress, stats.available, stats.locked)
    ));
    let cumulativeTotal = 0;
    let cumulativeCompleted = 0;
    const completionTrend = semesterStats.map(stats => {
      const semesterCourses = state.courses.filter(course => course.semester === stats.semester);
      cumulativeTotal += semesterCourses.length;
      cumulativeCompleted += stats.completed;
      return {
        semester: stats.semester,
        total: cumulativeTotal,
        completed: cumulativeCompleted,
        percent: cumulativeTotal > 0 ? Math.round((cumulativeCompleted / cumulativeTotal) * 100) : 0
      };
    });
    const trendPoints = completionTrend.map((point, index) => ({
      ...point,
      x: completionTrend.length > 1 ? 34 + (292 * index) / (completionTrend.length - 1) : 180,
      y: 142 - (point.percent * 1.12)
    }));
    const trendLine = trendPoints.map((point, index) =>
      `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
    ).join(' ');
    const trendArea = trendPoints.length > 0
      ? `${trendLine} L ${trendPoints[trendPoints.length - 1].x} 142 L ${trendPoints[0].x} 142 Z`
      : '';

    container.innerHTML = `
      <div class="hero-banner">
        <div>
          <span class="badge" style="background:rgba(255,255,255,0.2); color:#FFF; margin-bottom:8px;">
            Semester ${student.semester} • Program Studi ${escapeHtml(student.program)}
          </span>
          <h2>Selamat datang kembali, ${escapeHtml(student.name)}!</h2>
          <p>Progres akademik <strong>${prog.percent}%</strong> (${prog.completed}/${prog.total} mata kuliah). Jalur aktif: <strong>${activeSpec ? escapeHtml(activeSpec.name) : '-'}</strong>.</p>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button type="button" class="btn" style="background:#FFFFFF; color:var(--primary);" data-nav-jump="skill-tree">
            Buka Pohon Kompetensi →
          </button>
          <button type="button" class="btn" style="background:rgba(255,255,255,0.18); color:#FFFFFF;" data-nav-jump="specialization">
            Eksplorasi Spesialisasi
          </button>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div>
            <div class="stat-label">Total Mata Kuliah</div>
            <div class="stat-value">${prog.total}</div>
            <div class="stat-meta">Kurikulum ${escapeHtml(student.program)}</div>
          </div>
          <div class="stat-icon">📚</div>
        </div>

        <div class="stat-card">
          <div>
            <div class="stat-label">Mata Kuliah Selesai</div>
            <div class="stat-value text-success">${prog.completed}</div>
            <div class="stat-meta">Progres ${prog.percent}% selesai</div>
          </div>
          <div class="stat-icon">✓</div>
        </div>

        <div class="stat-card">
          <div>
            <div class="stat-label">Sedang Dipelajari</div>
            <div class="stat-value text-primary">${prog.inProgress}</div>
            <div class="stat-meta">${prog.available} mata kuliah tersedia</div>
          </div>
          <div class="stat-icon">◐</div>
        </div>

        <div class="stat-card">
          <div>
            <div class="stat-label">Kompetensi Terbuka</div>
            <div class="stat-value">${unlockedComps.length} / ${comps.length}</div>
            <div class="stat-meta">${comps.length - unlockedComps.length} kompetensi masih terkunci</div>
          </div>
          <div class="stat-icon">★</div>
        </div>
      </div>

      <div class="analytics-grid">
        <section class="analytics-panel" aria-labelledby="semester-chart-title">
          <div class="analytics-header">
            <div>
              <h3 id="semester-chart-title" class="card-title">Status Mata Kuliah per Semester</h3>
              <p class="text-muted" style="font-size:0.8rem;">Pilih semester untuk melihat peta mata kuliahnya</p>
            </div>
          </div>
          <div class="analytics-legend" aria-label="Legenda status mata kuliah">
            <span><i class="legend-swatch status-completed"></i>Selesai</span>
            <span><i class="legend-swatch status-in-progress"></i>Sedang dipelajari</span>
            <span><i class="legend-swatch status-available"></i>Tersedia</span>
            <span><i class="legend-swatch status-locked"></i>Terkunci</span>
          </div>
          ${semesterStats.length === 0 ? '<p class="text-muted">Belum ada data mata kuliah untuk ditampilkan.</p>' : `
            <div class="semester-chart" role="group" aria-label="Grafik jumlah mata kuliah berdasarkan status untuk tiap semester">
              ${semesterStats.map((stats, semesterIndex) => `
                <button
                  type="button"
                  class="semester-chart-column"
                  data-open-semester="${stats.semester}"
                  aria-label="Buka peta mata kuliah semester ${stats.semester}"
                  title="Buka peta Semester ${stats.semester}"
                >
                  <div class="semester-chart-bars">
                    ${[
                      { key: 'completed', label: 'Selesai', value: stats.completed },
                      { key: 'inProgress', label: 'Sedang dipelajari', value: stats.inProgress },
                      { key: 'available', label: 'Tersedia', value: stats.available },
                      { key: 'locked', label: 'Terkunci', value: stats.locked }
                    ].map((item, barIndex) => `
                      <span
                        class="semester-bar status-${item.key.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase())} ${item.value === 0 ? 'is-empty' : ''}"
                        style="height:${item.value === 0 ? 2 : Math.max(4, (item.value / maxSemesterCount) * 100)}%; --bar-delay:${(semesterIndex * 55) + (barIndex * 45)}ms;"
                        role="img"
                        aria-label="${item.label}: ${item.value}"
                        title="${item.label}: ${item.value}"
                      ></span>
                    `).join('')}
                  </div>
                  <span class="semester-chart-label">Sem. ${stats.semester}</span>
                  <span class="semester-chart-total">${stats.completed + stats.inProgress + stats.available + stats.locked} mata kuliah</span>
                </button>
              `).join('')}
            </div>
          `}
        </section>

        <section class="analytics-panel" aria-labelledby="completion-chart-title">
          <div class="analytics-header">
            <div>
              <h3 id="completion-chart-title" class="card-title">Penyelesaian Kumulatif</h3>
              <p class="text-muted" style="font-size:0.8rem;">Mata kuliah selesai dibanding total hingga semester tersebut</p>
            </div>
          </div>
          ${trendPoints.length === 0 ? '<p class="text-muted">Belum ada data progres untuk ditampilkan.</p>' : `
            <svg class="completion-chart" viewBox="0 0 360 184" role="img" aria-labelledby="completion-chart-title completion-chart-description">
              <desc id="completion-chart-description">Grafik progres kumulatif mata kuliah selesai per semester.</desc>
              ${[0, 25, 50, 75, 100].map(percent => {
                const y = 142 - (percent * 1.12);
                return `
                  <line x1="30" y1="${y}" x2="352" y2="${y}" class="chart-grid-line"></line>
                  <text x="25" y="${y + 3}" text-anchor="end" class="chart-axis-label">${percent}%</text>
                `;
              }).join('')}
              <path d="${trendArea}" class="completion-chart-area"></path>
              <path d="${trendLine}" pathLength="1" class="completion-chart-line"></path>
              ${trendPoints.map((point, pointIndex) => `
                <g>
                  <circle cx="${point.x}" cy="${point.y}" r="5" class="completion-chart-point" style="animation-delay:${pointIndex * 70}ms;">
                    <title>Semester ${point.semester}: ${point.completed} dari ${point.total} mata kuliah selesai (${point.percent}%)</title>
                  </circle>
                  <text x="${point.x}" y="168" text-anchor="middle" class="chart-axis-label">Sem. ${point.semester}</text>
                  <text x="${point.x}" y="${Math.max(14, point.y - 10)}" text-anchor="middle" class="chart-point-label">${point.percent}%</text>
                </g>
              `).join('')}
            </svg>
          `}
        </section>
      </div>

      <div class="grid-2 mb-4">
        <!-- Academic Progress & Unlocked Competencies -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Progres Akademik & Kompetensi</h3>
            <button type="button" class="btn btn-ghost btn-sm" data-nav-jump="progress">Detail Progres →</button>
          </div>

          <div class="mb-4">
            <div style="display:flex; justify-content:space-between; font-size:0.86rem; margin-bottom:6px;">
              <span class="font-semibold">Penyelesaian Kurikulum Keseluruhan</span>
              <span class="font-bold text-primary">${prog.completed}/${prog.total} (${prog.percent}%)</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill dashboard-progress-fill" style="--progress-width:${prog.percent}%; width:${prog.percent}%;"></div>
            </div>
          </div>

          <h4 style="font-size:0.88rem; color:var(--text-secondary); margin-bottom:10px;">Status Kompetensi Mahasiswa</h4>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${comps.map(c => `
              <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 12px; border-radius:10px; background:var(--surface-alt);">
                <div>
                  <div style="font-size:0.88rem; font-weight:600;">${escapeHtml(c.name)}</div>
                  <div class="text-muted" style="font-size:0.76rem;">Syarat: ${c.requiredCourses.map(rc => rc.code).join(', ') || '-'}</div>
                </div>
                <span class="badge ${c.unlocked ? 'badge-success' : 'badge-neutral'}">
                  ${c.unlocked ? '★ Terbuka' : '🔒 Terkunci'}
                </span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Recommended Next Courses -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Rekomendasi Mata Kuliah Selanjutnya</h3>
            <button type="button" class="btn btn-ghost btn-sm" data-nav-jump="skill-tree">Lihat Peta →</button>
          </div>

          ${nextCourses.length === 0 ? '<p class="text-muted">Seluruh mata kuliah yang tersedia telah diselesaikan.</p>' : `
            <div style="display:flex; flex-direction:column; gap:10px;">
              ${nextCourses.map(c => {
                const sub = window.AppState.getSubmaterialProgress(c.id);
                return `
                  <div class="submaterial-item" style="margin-bottom:0;" data-open-course="${c.id}">
                    <div style="flex:1;">
                      <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
                        <span class="badge badge-primary">${escapeHtml(c.code)}</span>
                        <span class="badge status-pill-${c.status}">${getStatusLabel(c.status)}</span>
                        <span class="text-muted" style="font-size:0.76rem;">Sem. ${c.semester}</span>
                      </div>
                      <div style="font-weight:600; font-size:0.92rem;">${escapeHtml(c.name)}</div>
                      <div class="text-muted" style="font-size:0.78rem; margin-top:2px;">
                        Submateri selesai: ${sub.completed}/${sub.total} (${sub.percent}%)
                      </div>
                    </div>
                    <span class="btn btn-secondary btn-sm">Pelajari →</span>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Aktivitas Pembelajaran Terbaru</h3>
        </div>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${state.studentCourseProgress.activityLogs.slice(0, 5).map(log => `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; padding-bottom:10px; border-bottom:1px solid var(--border-color); flex-wrap:wrap;">
              <div style="font-size:0.88rem;">
                <strong>${escapeHtml(log.actor)}</strong> — ${escapeHtml(log.text)}
              </div>
              <span class="text-muted" style="font-size:0.76rem;">${formatDateTime(log.timestamp)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-open-semester]').forEach(button => {
      button.addEventListener('click', () => {
        const semester = button.getAttribute('data-open-semester');
        window.SkillTreeView.filterBySemester(semester);
        window.AppController.navigateTo('skill-tree');
      });
    });

    container.querySelectorAll('[data-nav-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.AppController.navigateTo(btn.getAttribute('data-nav-jump'));
      });
    });

    container.querySelectorAll('[data-open-course]').forEach(card => {
      card.addEventListener('click', () => {
        window.LearningResourceDrawer.openCourse(card.getAttribute('data-open-course'));
      });
    });
  }

  function renderSkillTreePage(container) {
    container.innerHTML = `<div id="student-skill-tree-root"></div>`;
    window.SkillTreeView.renderInto('student-skill-tree-root', { readOnly: false });
  }

  function renderSpecializationPage(container) {
    const state = window.AppState.getState();
    const { escapeHtml, getStatusLabel } = window.AppUtils;
    const activeSpecId = state.studentCourseProgress.selectedSpecializationId;
    const activeSpec = state.specializations.find(s => s.id === activeSpecId) || state.specializations[0];

    if (!activeSpec) {
      container.innerHTML = '<div class="card"><p>Belum ada data spesialisasi tersedia.</p></div>';
      return;
    }

    const mandatoryCourses = activeSpec.mandatoryCourseIds
      .map(id => state.courses.find(c => c.id === id))
      .filter(Boolean);
    const electiveCourses = activeSpec.electiveCourseIds
      .map(id => state.courses.find(c => c.id === id))
      .filter(Boolean);

    const allSpecCourses = [...mandatoryCourses, ...electiveCourses];
    const completedInSpec = allSpecCourses.filter(c => window.AppState.getCourseStatus(c.id) === 'completed').length;
    const specPercent = allSpecCourses.length > 0 ? Math.round((completedInSpec / allSpecCourses.length) * 100) : 0;

    // Related competencies where required courses intersect with this specialization
    const allSpecIds = new Set(allSpecCourses.map(c => c.id));
    const relatedComps = window.AppState.getCompetencyStatuses().filter(comp =>
      comp.requiredCourseIds.some(id => allSpecIds.has(id))
    );

    const remainingMandatory = mandatoryCourses.filter(c => window.AppState.getCourseStatus(c.id) !== 'completed');

    container.innerHTML = `
      <div class="callout mb-4">
        <strong>Mode eksplorasi:</strong> Memilih jalur hanya menyoroti mata kuliah terkait di Pohon Kompetensi; progres studi tidak berubah.
      </div>

      <div class="grid-2 mb-4">
        ${state.specializations.map(sp => {
          const isSelected = sp.id === activeSpec.id;
          return `
            <div class="card student-spec-card" style="border: 2px solid ${isSelected ? 'var(--primary)' : 'var(--border-color)'}; background: ${isSelected ? 'var(--primary-soft)' : 'var(--surface)'};">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; margin-bottom:10px;">
                <div>
                  <span class="badge badge-primary mb-1">Jalur ${escapeHtml(sp.code)}</span>
                  <h3 style="font-size:1.15rem;">${escapeHtml(sp.name)}</h3>
                </div>
                ${isSelected
                  ? '<span class="badge badge-success">✓ Jalur Aktif</span>'
                  : `<button type="button" class="btn btn-primary btn-sm" data-select-spec="${sp.id}">Pilih Jalur Ini</button>`
                }
              </div>
              <p class="text-secondary" style="font-size:0.88rem; margin-bottom:12px;">${escapeHtml(sp.description)}</p>
              <div style="display:flex; gap:12px; font-size:0.8rem; color:var(--text-muted);">
                <span>• ${sp.mandatoryCourseIds.length} Mata Kuliah Wajib</span>
                <span>• ${sp.electiveCourseIds.length} Mata Kuliah Pilihan</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Active Specialization Details -->
      <div class="card mb-4">
        <div class="card-header">
          <div>
            <h3 class="card-title">Detail Jalur: ${escapeHtml(activeSpec.name)}</h3>
            <p class="text-muted" style="font-size:0.84rem;">Progres penyelesaian mata kuliah pada jalur spesialisasi ini</p>
          </div>
          <span class="font-bold text-primary">${completedInSpec} / ${allSpecCourses.length} Mata Kuliah (${specPercent}%)</span>
        </div>

        <div class="progress-track mb-4">
          <div class="progress-fill" style="width:${specPercent}%;"></div>
        </div>

        <div class="grid-2">
          <div>
            <h4 style="font-size:0.92rem; margin-bottom:10px;">Mata Kuliah Wajib Spesialisasi</h4>
            ${mandatoryCourses.map(c => {
              const st = window.AppState.getCourseStatus(c.id);
              return `
                <div class="submaterial-item" data-open-course="${c.id}">
                  <div>
                    <span class="badge badge-primary">${escapeHtml(c.code)}</span>
                    <strong style="margin-left:6px; font-size:0.88rem;">${escapeHtml(c.name)}</strong>
                    <div class="text-muted" style="font-size:0.76rem; margin-top:2px;">Semester ${c.semester}</div>
                  </div>
                  <span class="badge status-pill-${st}">${getStatusLabel(st)}</span>
                </div>
              `;
            }).join('')}
          </div>

          <div>
            <h4 style="font-size:0.92rem; margin-bottom:10px;">Mata Kuliah Pilihan Spesialisasi</h4>
            ${electiveCourses.length === 0 ? '<p class="text-muted">Tidak ada mata kuliah pilihan khusus.</p>' : electiveCourses.map(c => {
              const st = window.AppState.getCourseStatus(c.id);
              return `
                <div class="submaterial-item" data-open-course="${c.id}">
                  <div>
                    <span class="badge badge-neutral">${escapeHtml(c.code)}</span>
                    <strong style="margin-left:6px; font-size:0.88rem;">${escapeHtml(c.name)}</strong>
                    <div class="text-muted" style="font-size:0.76rem; margin-top:2px;">Semester ${c.semester}</div>
                  </div>
                  <span class="badge status-pill-${st}">${getStatusLabel(st)}</span>
                </div>
              `;
            }).join('')}

            <h4 style="font-size:0.92rem; margin:16px 0 8px;">Kompetensi yang Berkaitan</h4>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              ${relatedComps.map(rc => `
                <span class="badge ${rc.unlocked ? 'badge-success' : 'badge-neutral'}">
                  ${rc.unlocked ? '★' : '🔒'} ${escapeHtml(rc.name)}
                </span>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="mt-4 pt-3" style="border-top:1px solid var(--border-color);">
          <h4 style="font-size:0.9rem; margin-bottom:6px;">Mata Kuliah Wajib yang Harus Diselesaikan</h4>
          ${remainingMandatory.length === 0
            ? '<span class="badge badge-success">✓ Seluruh mata kuliah wajib spesialisasi telah selesai!</span>'
            : `<div style="display:flex; flex-wrap:wrap; gap:8px;">
                ${remainingMandatory.map(c => `<span class="badge badge-warning">${escapeHtml(c.code)} — ${escapeHtml(c.name)}</span>`).join('')}
              </div>`
          }
        </div>
      </div>
    `;

    container.querySelectorAll('[data-select-spec]').forEach(btn => {
      btn.addEventListener('click', () => {
        const spId = btn.getAttribute('data-select-spec');
        window.AppState.selectSpecialization(spId);
        window.AppUtils.showToast('Jalur spesialisasi aktif diperbarui.', 'success');
      });
    });

    container.querySelectorAll('[data-open-course]').forEach(el => {
      el.addEventListener('click', () => {
        window.LearningResourceDrawer.openCourse(el.getAttribute('data-open-course'));
      });
    });
  }

  function renderProgressPage(container) {
    const state = window.AppState.getState();
    const { escapeHtml, getStatusLabel } = window.AppUtils;
    const prog = window.AppState.getOverallAcademicProgress();
    const comps = window.AppState.getCompetencyStatuses();

    // Group by semester
    const semesters = [...new Set(state.courses.map(c => c.semester))].sort((a, b) => a - b);

    // Submaterial overall totals
    const totalMats = state.learningMaterials.length;
    const doneMats = state.learningMaterials.filter(m =>
      state.studentCourseProgress.completedSubmaterials.includes(m.id)
    ).length;
    const matPercent = totalMats > 0 ? Math.round((doneMats / totalMats) * 100) : 0;

    container.innerHTML = `
      <div class="grid-2 mb-4">
        <div class="card">
          <div class="stat-label">Progres Penyelesaian Mata Kuliah (Akademik)</div>
          <div style="display:flex; justify-content:space-between; align-items:baseline; margin:6px 0 10px;">
            <span class="stat-value">${prog.percent}%</span>
            <span class="text-secondary font-semibold">${prog.completed} dari ${prog.total} mata kuliah selesai</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${prog.percent}%;"></div>
          </div>
          <p class="text-muted mt-2" style="font-size:0.78rem;">Dihitung terpisah dari progres submateri video/bacaan.</p>
        </div>

        <div class="card">
          <div class="stat-label">Progres Penyelesaian Submateri Belajar</div>
          <div style="display:flex; justify-content:space-between; align-items:baseline; margin:6px 0 10px;">
            <span class="stat-value text-primary">${matPercent}%</span>
            <span class="text-secondary font-semibold">${doneMats} dari ${totalMats} submateri dipelajari</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${matPercent}%;"></div>
          </div>
          <p class="text-muted mt-2" style="font-size:0.78rem;">Menandai seluruh submateri tidak otomatis meluluskan mata kuliah.</p>
        </div>
      </div>

      <!-- Progress per Semester -->
      <div class="card mb-4">
        <div class="card-header">
          <h3 class="card-title">Progres per Semester</h3>
        </div>
        <div class="grid-2">
          ${semesters.map(sem => {
            const semCourses = state.courses.filter(c => c.semester === sem);
            const semDone = semCourses.filter(c => window.AppState.getCourseStatus(c.id) === 'completed').length;
            const semPct = semCourses.length > 0 ? Math.round((semDone / semCourses.length) * 100) : 0;
            return `
              <div style="padding:14px; border:1px solid var(--border-color); border-radius:12px; background:var(--surface-alt);">
                <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
                  <strong>Semester ${sem}</strong>
                  <span class="font-semibold text-primary">${semDone}/${semCourses.length} Selesai (${semPct}%)</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${semPct}%;"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Course List & Submaterial Progress -->
      <div class="card mb-4">
        <div class="card-header">
          <h3 class="card-title">Daftar Mata Kuliah & Progres Submateri</h3>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Mata Kuliah</th>
                <th>Sem</th>
                <th>Status Akademik</th>
                <th>Progres Submateri</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${state.courses.map(c => {
                const st = window.AppState.getCourseStatus(c.id);
                const sub = window.AppState.getSubmaterialProgress(c.id);
                return `
                  <tr>
                    <td><strong>${escapeHtml(c.code)}</strong></td>
                    <td>${escapeHtml(c.name)}</td>
                    <td>${c.semester}</td>
                    <td><span class="badge status-pill-${st}">${getStatusLabel(st)}</span></td>
                    <td style="min-width:160px;">
                      <div style="font-size:0.78rem; margin-bottom:4px;">${sub.completed}/${sub.total} (${sub.percent}%)</div>
                      <div class="progress-track" style="height:7px;">
                        <div class="progress-fill" style="width:${sub.percent}%;"></div>
                      </div>
                    </td>
                    <td>
                      <button type="button" class="btn btn-secondary btn-sm" data-open-course="${c.id}">Buka Materi</button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Competencies & Milestones -->
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Kompetensi Terbuka vs Terkunci</h3>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${comps.map(comp => `
              <div style="padding:12px; border:1px solid var(--border-color); border-radius:12px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                  <strong>${escapeHtml(comp.name)}</strong>
                  <span class="badge ${comp.unlocked ? 'badge-success' : 'badge-neutral'}">
                    ${comp.unlocked ? '★ Terbuka' : '🔒 Terkunci'}
                  </span>
                </div>
                <p class="text-muted" style="font-size:0.82rem; margin-bottom:6px;">${escapeHtml(comp.description)}</p>
                <div style="font-size:0.78rem;">
                  Syarat mata kuliah (${comp.ruleMode === 'ANY' ? 'Salah satu' : 'Semua'}):
                  <strong>${comp.requiredCourses.map(rc => rc.code).join(', ') || 'Belum diatur'}</strong>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Milestone Pembelajaran</h3>
          </div>
          <div style="display:flex; flex-direction:column; gap:12px;">
            <div class="submaterial-item ${prog.completed >= 2 ? 'done' : ''}" style="cursor:default;">
              <div>
                <strong>Fondasi Semester 1</strong>
                <div class="text-muted" style="font-size:0.8rem;">Menyelesaikan minimal 2 mata kuliah dasar</div>
              </div>
              <span class="badge ${prog.completed >= 2 ? 'badge-success' : 'badge-neutral'}">${prog.completed >= 2 ? '✓ Tercapai' : 'Belum'}</span>
            </div>

            <div class="submaterial-item ${prog.completed >= 4 ? 'done' : ''}" style="cursor:default;">
              <div>
                <strong>Eksplorator Tingkat Menengah</strong>
                <div class="text-muted" style="font-size:0.8rem;">Menyelesaikan 50% mata kuliah kurikulum</div>
              </div>
              <span class="badge ${prog.completed >= 4 ? 'badge-success' : 'badge-neutral'}">${prog.completed >= 4 ? '✓ Tercapai' : 'Belum'}</span>
            </div>

            <div class="submaterial-item ${comps.filter(c => c.unlocked).length >= 4 ? 'done' : ''}" style="cursor:default;">
              <div>
                <strong>Penguasaan Kompetensi Inti</strong>
                <div class="text-muted" style="font-size:0.8rem;">Membuka minimal 4 dari 5 kompetensi program</div>
              </div>
              <span class="badge ${comps.filter(c => c.unlocked).length >= 4 ? 'badge-success' : 'badge-neutral'}">${comps.filter(c => c.unlocked).length >= 4 ? '✓ Tercapai' : 'Belum'}</span>
            </div>

            <div class="submaterial-item ${prog.completed === prog.total && prog.total > 0 ? 'done' : ''}" style="cursor:default;">
              <div>
                <strong>Kelulusan Roadmap Akademik</strong>
                <div class="text-muted" style="font-size:0.8rem;">Menyelesaikan seluruh mata kuliah pada peta belajar</div>
              </div>
              <span class="badge ${prog.completed === prog.total && prog.total > 0 ? 'badge-success' : 'badge-neutral'}">${prog.completed === prog.total && prog.total > 0 ? '✓ Tercapai' : 'Belum'}</span>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-open-course]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.LearningResourceDrawer.openCourse(btn.getAttribute('data-open-course'));
      });
    });
  }

  return {
    render
  };
})();
