/* =========================================================
   SKILL-TREE.JS — Interactive SVG Skill Tree (roadmap.sh inspired)
   Features: Pan, Zoom, Fit-to-Screen, Reset, Node Selection,
             Prerequisite Directed Edges, Multi-Filters, Status Legends
   ========================================================= */

window.SkillTreeView = (function () {
  let transform = { x: 40, y: 30, scale: 1 };
  let isDragging = false;
  let dragStart = { x: 0, y: 0 };
  let didDragMove = false;
  let selectedCourseId = null;

  let filters = {
    semester: 'all',
    status: 'all',
    specialization: 'all'
  };

  let currentContainerId = null;
  let currentReadOnly = false;

  const NODE_W = 240;
  const NODE_H = 104;
  const COL_GAP = 320;
  const ROW_GAP = 148;

  function renderInto(containerId, options = {}) {
    currentContainerId = containerId;
    currentReadOnly = Boolean(options.readOnly);
    const container = document.getElementById(containerId);
    if (!container) return;

    const state = window.AppState.getState();
    const { escapeHtml } = window.AppUtils;
    const semesters = [...new Set(state.courses.map(c => c.semester))].sort((a, b) => a - b);

    container.innerHTML = `
      <div class="skill-tree-toolbar">
        <div class="filter-group">
          <select id="tree-filter-semester" class="filter-select" aria-label="Filter Semester">
            <option value="all">Semua Semester</option>
            ${semesters.map(s => `<option value="${s}" ${filters.semester === String(s) ? 'selected' : ''}>Semester ${s}</option>`).join('')}
          </select>

          <select id="tree-filter-status" class="filter-select" aria-label="Filter Status">
            <option value="all" ${filters.status === 'all' ? 'selected' : ''}>Semua Status</option>
            <option value="completed" ${filters.status === 'completed' ? 'selected' : ''}>Selesai</option>
            <option value="in_progress" ${filters.status === 'in_progress' ? 'selected' : ''}>Sedang Dipelajari</option>
            <option value="available" ${filters.status === 'available' ? 'selected' : ''}>Tersedia</option>
            <option value="locked" ${filters.status === 'locked' ? 'selected' : ''}>Terkunci</option>
          </select>

          <select id="tree-filter-spec" class="filter-select" aria-label="Filter Spesialisasi">
            <option value="all" ${filters.specialization === 'all' ? 'selected' : ''}>Semua Spesialisasi</option>
            <option value="active_spec" ${filters.specialization === 'active_spec' ? 'selected' : ''}>Spesialisasi Aktif Mahasiswa</option>
            ${state.specializations.map(sp => `
              <option value="${sp.id}" ${filters.specialization === sp.id ? 'selected' : ''}>${escapeHtml(sp.name)}</option>
            `).join('')}
          </select>

          ${(filters.semester !== 'all' || filters.status !== 'all' || filters.specialization !== 'all') ? `
            <button type="button" id="tree-clear-filters" class="btn btn-ghost btn-sm">Reset Filter</button>
          ` : ''}
        </div>

        <div style="display:flex; align-items:center; gap:8px;">
          ${currentReadOnly ? '<span class="badge badge-info">Mode Tinjauan Read-Only</span>' : '<span class="text-muted" style="font-size:0.8rem;">Klik node untuk melihat materi & alur prasyarat</span>'}
        </div>
      </div>

      <div class="skill-tree-wrapper" id="skill-tree-canvas-wrap">
        <svg id="skill-tree-svg" class="skill-tree-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <marker id="arrow-default" markerWidth="9" markerHeight="9" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L0,6 L8,3 z" fill="#94A3B8" />
            </marker>
            <marker id="arrow-completed" markerWidth="9" markerHeight="9" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L0,6 L8,3 z" fill="#2B1FB8" />
            </marker>
            <marker id="arrow-highlight" markerWidth="9" markerHeight="9" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L0,6 L8,3 z" fill="#F59E0B" />
            </marker>
            <marker id="arrow-pathway" markerWidth="9" markerHeight="9" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L0,6 L8,3 z" fill="var(--primary)" />
            </marker>
            <linearGradient id="grad-in-progress" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#8A63FA" />
              <stop offset="100%" stop-color="#6C6FE0" />
            </linearGradient>
          </defs>
          <g id="skill-tree-viewport"></g>
        </svg>

        <div class="tree-legend">
          <span class="legend-item"><span class="legend-swatch" style="background:#2B1FB8;"></span>Selesai</span>
          <span class="legend-item"><span class="legend-swatch" style="background:#8A63FA;"></span>Sedang Dipelajari</span>
          <span class="legend-item"><span class="legend-swatch" style="background:#FFFFFF; border:2px solid #8A63FA;"></span>Tersedia</span>
          <span class="legend-item"><span class="legend-swatch" style="background:#F1F3F6; border:1.5px dashed #94A3B8;"></span>Terkunci</span>
          <span class="legend-item"><span class="legend-swatch" style="background:#FFF1F1; border:2px solid #F28B8B;"></span>Jalur Spesialisasi Aktif</span>
        </div>

        <div class="tree-controls">
          <button type="button" id="tree-zoom-out" class="icon-btn" title="Perkecil (Zoom Out)">−</button>
          <span id="tree-zoom-label" style="font-size:0.8rem; font-weight:600; min-width:46px; text-align:center;">100%</span>
          <button type="button" id="tree-zoom-in" class="icon-btn" title="Perbesar (Zoom In)">+</button>
          <button type="button" id="tree-fit-btn" class="btn btn-secondary btn-sm">Fit Layar</button>
          <button type="button" id="tree-reset-btn" class="btn btn-ghost btn-sm">Reset</button>
        </div>
      </div>
    `;

    bindToolbarEvents();
    bindPanZoomEvents();
    drawGraph();
  }

  function computeLayout(courses) {
    // Group courses by semester (columns from left to right)
    const bySem = {};
    courses.forEach(c => {
      if (!bySem[c.semester]) bySem[c.semester] = [];
      bySem[c.semester].push(c);
    });

    const sortedSemesters = Object.keys(bySem).map(Number).sort((a, b) => a - b);
    const maxRows = Math.max(1, ...sortedSemesters.map(s => bySem[s].length));
    const totalHeight = Math.max(460, maxRows * ROW_GAP + 100);

    const positions = {};
    const semesterHeaders = [];

    sortedSemesters.forEach((sem, colIndex) => {
      const list = bySem[sem];
      const x = 60 + colIndex * COL_GAP;
      semesterHeaders.push({ semester: sem, x: x + NODE_W / 2 });

      const groupHeight = list.length * NODE_H + (list.length - 1) * (ROW_GAP - NODE_H);
      const startY = Math.max(70, (totalHeight - groupHeight) / 2);

      list.forEach((course, rowIndex) => {
        positions[course.id] = {
          x,
          y: startY + rowIndex * ROW_GAP,
          width: NODE_W,
          height: NODE_H
        };
      });
    });

    const totalWidth = Math.max(820, sortedSemesters.length * COL_GAP + 120);
    return { positions, semesterHeaders, totalWidth, totalHeight };
  }

  function drawGraph() {
    const state = window.AppState.getState();
    const viewport = document.getElementById('skill-tree-viewport');
    if (!viewport) return;

    const courses = state.courses;
    const { positions, semesterHeaders } = computeLayout(courses);
    const activeSpecId = state.studentCourseProgress.selectedSpecializationId;
    const activeSpec = state.specializations.find(s => s.id === activeSpecId);
    const pathwayCourseIds = new Set();
    const pathwayEdgeDepths = new Map();

    function collectPrerequisitePath(courseId, depth = 0) {
      if (pathwayCourseIds.has(courseId)) return;
      pathwayCourseIds.add(courseId);
      state.prerequisites
        .filter(edge => edge.courseId === courseId)
        .forEach(edge => {
          pathwayEdgeDepths.set(`${edge.prerequisiteCourseId}->${edge.courseId}`, depth);
          collectPrerequisitePath(edge.prerequisiteCourseId, depth + 1);
        });
    }

    if (selectedCourseId) collectPrerequisitePath(selectedCourseId);
    const deepestPathEdge = Math.max(0, ...pathwayEdgeDepths.values());

    const matchesFilter = (course) => {
      const st = window.AppState.getCourseStatus(course.id);
      if (filters.semester !== 'all' && String(course.semester) !== filters.semester) return false;
      if (filters.status !== 'all' && st !== filters.status) return false;
      if (filters.specialization !== 'all') {
        const targetSpecId = filters.specialization === 'active_spec' ? activeSpecId : filters.specialization;
        const specObj = state.specializations.find(s => s.id === targetSpecId);
        if (specObj) {
          const inSpec = specObj.mandatoryCourseIds.includes(course.id) || specObj.electiveCourseIds.includes(course.id);
          if (!inSpec) return false;
        }
      }
      return true;
    };

    let svgHtml = '';

    // 1. Semester Column Headers
    semesterHeaders.forEach(h => {
      svgHtml += `
        <g transform="translate(${h.x}, 32)">
          <rect x="-58" y="-14" width="116" height="26" rx="13" fill="var(--primary-soft)" stroke="var(--border-color)" />
          <text x="0" y="3" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--primary)">SEMESTER ${h.semester}</text>
        </g>
      `;
    });

    // 2. Prerequisite Directed Edges (Cubic Bezier Curves)
    state.prerequisites.forEach(edge => {
      const fromPos = positions[edge.prerequisiteCourseId];
      const toPos = positions[edge.courseId];
      if (!fromPos || !toPos) return;

      const startX = fromPos.x + fromPos.width;
      const startY = fromPos.y + fromPos.height / 2;
      const endX = toPos.x - 4;
      const endY = toPos.y + toPos.height / 2;
      const midX = (startX + endX) / 2;

      const fromStatus = window.AppState.getCourseStatus(edge.prerequisiteCourseId);
      const isCompletedPath = fromStatus === 'completed';
      const edgeId = `${edge.prerequisiteCourseId}->${edge.courseId}`;
      const isPathway = pathwayEdgeDepths.has(edgeId);

      const fromCourse = courses.find(c => c.id === edge.prerequisiteCourseId);
      const toCourse = courses.find(c => c.id === edge.courseId);
      const isFilteredOut = fromCourse && toCourse && (!matchesFilter(fromCourse) && !matchesFilter(toCourse));
      const isDimmed = isFilteredOut || (selectedCourseId && !isPathway);

      let edgeClass = 'tree-edge';
      let marker = 'url(#arrow-default)';
      let edgeStyle = '';
      if (isPathway) {
        edgeClass += ' pathway';
        marker = 'url(#arrow-pathway)';
        const depth = pathwayEdgeDepths.get(edgeId);
        edgeStyle = ` style="--flow-delay:${(deepestPathEdge - depth) * 140}ms;"`;
      } else if (selectedCourseId) {
        edgeClass += ' highlighted';
        marker = 'url(#arrow-highlight)';
      } else if (isCompletedPath) {
        edgeClass += ' completed-path';
        marker = 'url(#arrow-completed)';
      }
      if (isDimmed) edgeClass += ' dimmed';

      const d = `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`;
      svgHtml += `<path class="${edgeClass}" d="${d}" marker-end="${marker}"${edgeStyle} />`;
    });

    // 3. Course Nodes
    courses.forEach(course => {
      const pos = positions[course.id];
      if (!pos) return;

      const status = window.AppState.getCourseStatus(course.id);
      const subProg = window.AppState.getSubmaterialProgress(course.id);
      const isSelected = selectedCourseId === course.id;
      const isPathwayNode = pathwayCourseIds.has(course.id);
      const isDimmed = !matchesFilter(course) || (selectedCourseId && !isPathwayNode);

      const inActiveSpec = activeSpec && (
        activeSpec.mandatoryCourseIds.includes(course.id) ||
        activeSpec.electiveCourseIds.includes(course.id)
      );

      // Visual palette per invariant status
      let fill = '#FFFFFF';
      let stroke = '#8A63FA';
      let strokeDash = '';
      let textColor = '#1E1B4B';
      let subTextColor = '#475569';
      let statusIcon = '🔓';
      let statusText = 'Tersedia';

      if (status === 'completed') {
        fill = '#2B1FB8';
        stroke = '#2B1FB8';
        textColor = '#FFFFFF';
        subTextColor = '#E0E7FF';
        statusIcon = '✓';
        statusText = 'Selesai';
      } else if (status === 'in_progress') {
        fill = 'url(#grad-in-progress)';
        stroke = '#6C6FE0';
        textColor = '#FFFFFF';
        subTextColor = '#F3E8FF';
        statusIcon = '◐';
        statusText = 'Sedang Dipelajari';
      } else if (status === 'locked') {
        fill = '#F1F3F6';
        stroke = '#94A3B8';
        strokeDash = '6,4';
        textColor = '#475569';
        subTextColor = '#64748B';
        statusIcon = '🔒';
        statusText = 'Terkunci';
      }

      const typeLabel = course.courseType === 'mandatory' ? 'Wajib' : 'Pilihan';
      const displayName = course.name.length > 26 ? course.name.slice(0, 24) + '…' : course.name;
      const lockedReason = status === 'locked' ? window.AppState.getLockedReason(course.id) : '';

      svgHtml += `
        <g class="tree-node ${isSelected ? 'selected' : ''} ${isPathwayNode ? 'pathway-node' : ''} ${isDimmed ? 'dimmed' : ''}"
           data-course-id="${course.id}"
           transform="translate(${pos.x}, ${pos.y})">
          <title>${window.AppUtils.escapeHtml(course.code + ' - ' + course.name + ' (' + statusText + ')' + (lockedReason ? ' — ' + lockedReason : ''))}</title>

          ${inActiveSpec ? `
            <rect x="-5" y="-5" width="${pos.width + 10}" height="${pos.height + 10}" rx="18"
                  fill="none" stroke="#F28B8B" stroke-width="2.5" opacity="0.9" />
          ` : ''}

          <g class="tree-node-card">
            <rect class="tree-node-outline" x="0" y="0" width="${pos.width}" height="${pos.height}" rx="14"
                  fill="${fill}" stroke="${stroke}" stroke-width="2"
                  ${strokeDash ? `stroke-dasharray="${strokeDash}"` : ''} />

            <!-- Top Row: Course Code + Mandatory/Elective Tag -->
            <text x="14" y="24" font-size="11.5" font-weight="700" fill="${subTextColor}">
              ${window.AppUtils.escapeHtml(course.code)}
            </text>

            <rect x="${pos.width - 68}" y="10" width="54" height="20" rx="10"
                  fill="${status === 'completed' || status === 'in_progress' ? 'rgba(255,255,255,0.2)' : '#EEF2FF'}" />
            <text x="${pos.width - 41}" y="23.5" text-anchor="middle" font-size="10.5" font-weight="600"
                  fill="${status === 'completed' || status === 'in_progress' ? '#FFFFFF' : '#3730A3'}">
              ${typeLabel}
            </text>

            <!-- Course Title -->
            <text x="14" y="48" font-size="13.5" font-weight="700" fill="${textColor}">
              ${window.AppUtils.escapeHtml(displayName)}
            </text>

            <!-- Bottom Row: Status Icon + Label + Submaterial Mini Progress -->
            <text x="14" y="78" font-size="11.5" font-weight="600" fill="${textColor}">
              ${statusIcon} ${statusText}
            </text>

            <text x="${pos.width - 14}" y="78" text-anchor="end" font-size="11" font-weight="600" fill="${subTextColor}">
              Materi ${subProg.completed}/${subProg.total}
            </text>

            <!-- Mini Submaterial Progress Bar -->
            <rect x="14" y="88" width="${pos.width - 28}" height="5" rx="2.5"
                  fill="${status === 'completed' || status === 'in_progress' ? 'rgba(255,255,255,0.28)' : '#E2E8F0'}" />
            <rect x="14" y="88" width="${Math.round(((pos.width - 28) * subProg.percent) / 100)}" height="5" rx="2.5"
                  fill="${status === 'completed' || status === 'in_progress' ? '#5DF8D8' : '#8A63FA'}" />
          </g>
        </g>
      `;
    });

    viewport.innerHTML = svgHtml;
    applyTransform();

    // Node click events
    viewport.querySelectorAll('.tree-node').forEach(nodeEl => {
      nodeEl.addEventListener('click', (e) => {
        if (didDragMove) return;
        e.stopPropagation();
        const cId = nodeEl.getAttribute('data-course-id');
        selectedCourseId = cId;
        drawGraph();
        window.LearningResourceDrawer.openCourse(cId);
      });
    });
  }

  function applyTransform() {
    const viewport = document.getElementById('skill-tree-viewport');
    const label = document.getElementById('tree-zoom-label');
    if (viewport) {
      viewport.setAttribute('transform', `translate(${transform.x}, ${transform.y}) scale(${transform.scale})`);
    }
    if (label) {
      label.textContent = `${Math.round(transform.scale * 100)}%`;
    }
  }

  function fitToScreen() {
    const svg = document.getElementById('skill-tree-svg');
    const state = window.AppState.getState();
    if (!svg || !state) return;
    const rect = svg.getBoundingClientRect();
    const { totalWidth, totalHeight } = computeLayout(state.courses);
    const scaleX = (rect.width - 40) / totalWidth;
    const scaleY = (rect.height - 70) / totalHeight;
    const nextScale = Math.max(0.45, Math.min(1.15, Math.min(scaleX, scaleY)));
    transform = {
      scale: nextScale,
      x: Math.max(20, (rect.width - totalWidth * nextScale) / 2),
      y: 20
    };
    applyTransform();
  }

  function resetPosition() {
    transform = { x: 30, y: 24, scale: 1 };
    applyTransform();
  }

  function filterBySemester(semester) {
    filters.semester = String(semester);
    const semesterFilter = document.getElementById('tree-filter-semester');
    if (semesterFilter) semesterFilter.value = filters.semester;
    drawGraph();
  }

  function bindToolbarEvents() {
    document.getElementById('tree-filter-semester')?.addEventListener('change', (e) => {
      filters.semester = e.target.value;
      drawGraph();
    });
    document.getElementById('tree-filter-status')?.addEventListener('change', (e) => {
      filters.status = e.target.value;
      drawGraph();
    });
    document.getElementById('tree-filter-spec')?.addEventListener('change', (e) => {
      filters.specialization = e.target.value;
      drawGraph();
    });
    document.getElementById('tree-clear-filters')?.addEventListener('click', () => {
      filters = { semester: 'all', status: 'all', specialization: 'all' };
      if (currentContainerId) renderInto(currentContainerId, { readOnly: currentReadOnly });
    });

    document.getElementById('tree-zoom-in')?.addEventListener('click', () => {
      transform.scale = Math.min(1.8, Number((transform.scale + 0.15).toFixed(2)));
      applyTransform();
    });
    document.getElementById('tree-zoom-out')?.addEventListener('click', () => {
      transform.scale = Math.max(0.4, Number((transform.scale - 0.15).toFixed(2)));
      applyTransform();
    });
    document.getElementById('tree-fit-btn')?.addEventListener('click', fitToScreen);
    document.getElementById('tree-reset-btn')?.addEventListener('click', resetPosition);
  }

  function bindPanZoomEvents() {
    const svg = document.getElementById('skill-tree-svg');
    if (!svg) return;

    svg.addEventListener('mousedown', (e) => {
      isDragging = true;
      didDragMove = false;
      dragStart = { x: e.clientX - transform.x, y: e.clientY - transform.y };
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      if (Math.abs(dx - transform.x) > 3 || Math.abs(dy - transform.y) > 3) {
        didDragMove = true;
      }
      transform.x = dx;
      transform.y = dy;
      applyTransform();
    });

    window.addEventListener('mouseup', () => {
      isDragging = false;
      setTimeout(() => { didDragMove = false; }, 30);
    });

    svg.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      transform.scale = Math.max(0.4, Math.min(1.8, Number((transform.scale + delta).toFixed(2))));
      applyTransform();
    }, { passive: false });
  }

  function clearSelection() {
    selectedCourseId = null;
    drawGraph();
  }

  return {
    renderInto,
    drawGraph,
    fitToScreen,
    filterBySemester,
    clearSelection
  };
})();
