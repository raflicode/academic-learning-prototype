/* =========================================================
   STATE.JS — Centralized Reactive State, Prerequisite Logic,
              Competency Evaluation, Cross-Role Actions
   ========================================================= */

window.AppState = (function () {
  let state = null;
  const listeners = [];

  function init() {
    const saved = window.StorageManager.loadState();
    state = saved ? saved : window.SeedData.createInitialState();
    applyThemeToDocument(state.appSettings.theme || 'ocean-breeze');
    persist();
  }

  function getState() {
    return state;
  }

  function subscribe(fn) {
    listeners.push(fn);
  }

  function notify(reason = 'update') {
    persist();
    listeners.forEach(fn => {
      try {
        fn(state, reason);
      } catch (e) {
        console.error('State listener error:', e);
      }
    });
  }

  function persist() {
    window.StorageManager.saveState(state);
  }

  function logActivity(actor, role, text) {
    state.studentCourseProgress.activityLogs.unshift({
      id: 'act-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      timestamp: new Date().toISOString(),
      actor,
      role,
      text
    });
    if (state.studentCourseProgress.activityLogs.length > 30) {
      state.studentCourseProgress.activityLogs.length = 30;
    }
  }

  // Theme management
  function applyThemeToDocument(themeId) {
    document.documentElement.setAttribute('data-theme', themeId);
  }

  function setTheme(themeId) {
    state.appSettings.theme = themeId;
    applyThemeToDocument(themeId);
    notify('theme');
  }

  function setActiveRole(role) {
    state.appSettings.activeRole = role;
    notify('role');
  }

  function resetDemo() {
    window.StorageManager.clearState();
    state = window.SeedData.createInitialState();
    applyThemeToDocument(state.appSettings.theme);
    notify('reset');
  }

  // =========================================================
  // ACADEMIC COMPUTATION ENGINE (Dynamic Prerequisite & Progress)
  // =========================================================

  function getPrerequisitesForCourse(courseId) {
    return state.prerequisites
      .filter(p => p.courseId === courseId)
      .map(p => state.courses.find(c => c.id === p.prerequisiteCourseId))
      .filter(Boolean);
  }

  function getDependentCourses(courseId) {
    return state.prerequisites
      .filter(p => p.prerequisiteCourseId === courseId)
      .map(p => state.courses.find(c => c.id === p.courseId))
      .filter(Boolean);
  }

  function getCourseStatus(courseId) {
    const explicit = state.studentCourseProgress.courseStates[courseId];
    // Completed status is ALWAYS preserved even if admin edits prerequisites later
    if (explicit === 'completed') {
      return 'completed';
    }

    const prereqs = getPrerequisitesForCourse(courseId);
    const unmetPrereqs = prereqs.filter(
      p => state.studentCourseProgress.courseStates[p.id] !== 'completed'
    );

    if (unmetPrereqs.length > 0) {
      return 'locked';
    }

    if (explicit === 'in_progress') {
      return 'in_progress';
    }

    return 'available';
  }

  function getUnmetPrerequisites(courseId) {
    const prereqs = getPrerequisitesForCourse(courseId);
    return prereqs.filter(
      p => state.studentCourseProgress.courseStates[p.id] !== 'completed'
    );
  }

  function getLockedReason(courseId) {
    const course = state.courses.find(c => c.id === courseId);
    if (!course) return '';
    const unmet = getUnmetPrerequisites(courseId);
    if (unmet.length === 0) return '';
    const names = unmet.map(c => `${c.name} (${c.code})`).join(' dan ');
    return `${course.name} terkunci karena ${names} belum diselesaikan.`;
  }

  function getCourseSubmaterials(courseId) {
    return state.learningMaterials
      .filter(m => m.courseId === courseId)
      .sort((a, b) => a.order - b.order);
  }

  function getSubmaterialProgress(courseId) {
    const mats = getCourseSubmaterials(courseId);
    if (mats.length === 0) {
      return { total: 0, completed: 0, percent: 0 };
    }
    const doneSet = new Set(state.studentCourseProgress.completedSubmaterials);
    const completed = mats.filter(m => doneSet.has(m.id)).length;
    const percent = Math.round((completed / mats.length) * 100);
    return { total: mats.length, completed, percent };
  }

  function getOverallAcademicProgress() {
    const totalCourses = state.courses.length;
    if (totalCourses === 0) return { completed: 0, inProgress: 0, available: 0, locked: 0, total: 0, percent: 0 };

    let completed = 0;
    let inProgress = 0;
    let available = 0;
    let locked = 0;

    state.courses.forEach(c => {
      const st = getCourseStatus(c.id);
      if (st === 'completed') completed++;
      else if (st === 'in_progress') inProgress++;
      else if (st === 'available') available++;
      else locked++;
    });

    const percent = Number(((completed / totalCourses) * 100).toFixed(1));
    return { completed, inProgress, available, locked, total: totalCourses, percent };
  }

  function getCompetencyStatuses() {
    return state.competencies.map(comp => {
      const reqIds = comp.requiredCourseIds || [];
      const reqCourses = reqIds
        .map(id => state.courses.find(c => c.id === id))
        .filter(Boolean);

      let unlocked = false;
      if (reqCourses.length > 0) {
        if (comp.ruleMode === 'ANY') {
          unlocked = reqCourses.some(c => getCourseStatus(c.id) === 'completed');
        } else {
          unlocked = reqCourses.every(c => getCourseStatus(c.id) === 'completed');
        }
      }

      const completedCount = reqCourses.filter(c => getCourseStatus(c.id) === 'completed').length;
      return {
        ...comp,
        requiredCourses: reqCourses,
        unlocked,
        completedCount,
        totalRequired: reqCourses.length
      };
    });
  }

  // =========================================================
  // STUDENT ACTIONS
  // =========================================================

  function selectSpecialization(specId) {
    state.studentCourseProgress.selectedSpecializationId = specId;
    const spec = state.specializations.find(s => s.id === specId);
    if (spec) {
      logActivity(state.users.student.name, 'student', `Memilih jalur spesialisasi "${spec.name}" untuk eksplorasi.`);
    }
    notify('specialization');
  }

  function toggleSubmaterialComplete(materialId) {
    const idx = state.studentCourseProgress.completedSubmaterials.indexOf(materialId);
    const mat = state.learningMaterials.find(m => m.id === materialId);
    const course = mat ? state.courses.find(c => c.id === mat.courseId) : null;

    if (idx === -1) {
      state.studentCourseProgress.completedSubmaterials.push(materialId);
      // Automatically mark course as in_progress if currently available
      if (course && getCourseStatus(course.id) === 'available') {
        state.studentCourseProgress.courseStates[course.id] = 'in_progress';
      }
      if (mat && course) {
        logActivity(state.users.student.name, 'student', `Menyelesaikan submateri "${mat.title}" pada ${course.code} ${course.name}.`);
      }
    } else {
      state.studentCourseProgress.completedSubmaterials.splice(idx, 1);
      if (mat && course) {
        logActivity(state.users.student.name, 'student', `Membatalkan penyelesaian submateri "${mat.title}" pada ${course.code}.`);
      }
    }
    notify('submaterial');
  }

  function startCourse(courseId) {
    const status = getCourseStatus(courseId);
    if (status === 'locked') {
      return { ok: false, message: getLockedReason(courseId) };
    }
    if (status === 'completed') {
      return { ok: false, message: 'Mata kuliah ini sudah berstatus Selesai.' };
    }
    state.studentCourseProgress.courseStates[courseId] = 'in_progress';
    const course = state.courses.find(c => c.id === courseId);
    logActivity(state.users.student.name, 'student', `Mulai mempelajari mata kuliah ${course.code} — ${course.name}.`);
    notify('course-progress');
    return { ok: true, message: `Mata kuliah ${course.name} ditandai Sedang Dipelajari.` };
  }

  function markCourseCompleted(courseId) {
    const status = getCourseStatus(courseId);
    if (status === 'locked') {
      return { ok: false, message: getLockedReason(courseId) };
    }
    state.studentCourseProgress.courseStates[courseId] = 'completed';
    const course = state.courses.find(c => c.id === courseId);
    logActivity(state.users.student.name, 'student', `Menyelesaikan mata kuliah ${course.code} — ${course.name}.`);
    notify('course-progress');
    return { ok: true, message: `Selamat! Mata kuliah ${course.name} berhasil ditandai Selesai.` };
  }

  // =========================================================
  // LECTURER ACTIONS (Curriculum Validation)
  // =========================================================

  function validateCourseMapping(courseId) {
    const course = state.courses.find(c => c.id === courseId);
    if (!course) return;
    course.reviewStatus = 'validated';
    state.curriculumReviews[courseId] = {
      status: 'validated',
      validatedBy: state.users.lecturer.name,
      updatedAt: new Date().toISOString()
    };
    // Mark unresolved comments for this course as resolved
    state.revisionComments.forEach(c => {
      if (c.courseId === courseId) c.resolved = true;
    });
    logActivity(state.users.lecturer.name, 'lecturer', `Memvalidasi pemetaan kurikulum ${course.code} — ${course.name}.`);
    notify('review');
  }

  function requestCourseRevision(courseId, commentText) {
    const course = state.courses.find(c => c.id === courseId);
    if (!course || !commentText.trim()) return;
    course.reviewStatus = 'needs_revision';
    state.curriculumReviews[courseId] = {
      status: 'needs_revision',
      validatedBy: state.users.lecturer.name,
      updatedAt: new Date().toISOString()
    };
    state.revisionComments.unshift({
      id: 'rev-' + Date.now(),
      courseId,
      author: state.users.lecturer.name,
      comment: commentText.trim(),
      createdAt: new Date().toISOString(),
      resolved: false
    });
    logActivity(state.users.lecturer.name, 'lecturer', `Memberikan status Perlu Revisi pada ${course.code} — ${course.name}.`);
    notify('review');
  }

  // =========================================================
  // PROGRAM ADMIN ACTIONS (CRUD Curriculum, Prereqs, Specs, Comps)
  // =========================================================

  function saveCourse(payload, isEdit = false) {
    const code = payload.code.trim().toUpperCase();
    if (!isEdit) {
      if (state.courses.some(c => c.code.toUpperCase() === code)) {
        return { ok: false, message: `Kode mata kuliah ${code} sudah digunakan.` };
      }
      const newCourse = {
        id: code,
        code,
        name: payload.name.trim(),
        semester: Number(payload.semester),
        credits: Number(payload.credits || 3),
        courseType: payload.courseType || 'mandatory',
        description: payload.description.trim(),
        reviewStatus: 'pending'
      };
      state.courses.push(newCourse);
      state.curriculumReviews[code] = {
        status: 'pending',
        validatedBy: null,
        updatedAt: new Date().toISOString()
      };

      // Add default starter submaterial so student can inspect it right away
      state.learningMaterials.push({
        id: 'mat-' + code.toLowerCase() + '-1',
        courseId: code,
        order: 1,
        title: `Pengantar ${newCourse.name}`,
        explanation: `Materi pengantar dan ruang lingkup pembahasan untuk mata kuliah ${newCourse.name} (${code}).`,
        objectives: [
          `Memahami konsep dasar ${newCourse.name}.`,
          'Mengidentifikasi capaian pembelajaran utama mata kuliah.'
        ],
        videoUrl: '',
        references: []
      });

      syncCourseRelations(code, payload.prereqIds || [], payload.specIds || [], payload.compIds || []);
      logActivity(state.users.admin.name, 'admin', `Menambahkan mata kuliah baru ${code} — ${newCourse.name}.`);
      notify('admin-course');
      return { ok: true, message: `Mata kuliah ${code} berhasil ditambahkan.` };
    } else {
      const course = state.courses.find(c => c.id === payload.id);
      if (!course) return { ok: false, message: 'Mata kuliah tidak ditemukan.' };

      // Check circular dependency before saving prerequisites
      for (const pId of (payload.prereqIds || [])) {
        if (window.AppUtils.wouldCreateCycle(state.prerequisites, course.id, pId)) {
          return { ok: false, message: `Prasyarat ${pId} ditolak karena menciptakan ketergantungan melingkar (circular dependency).` };
        }
      }

      course.name = payload.name.trim();
      course.semester = Number(payload.semester);
      course.credits = Number(payload.credits || 3);
      course.courseType = payload.courseType || 'mandatory';
      course.description = payload.description.trim();

      syncCourseRelations(course.id, payload.prereqIds || [], payload.specIds || [], payload.compIds || []);
      logActivity(state.users.admin.name, 'admin', `Memperbarui data mata kuliah ${course.code} — ${course.name}.`);
      notify('admin-course');
      return { ok: true, message: `Mata kuliah ${course.code} berhasil diperbarui.` };
    }
  }

  function syncCourseRelations(courseId, prereqIds, specIds, compIds) {
    // Update prerequisites
    state.prerequisites = state.prerequisites.filter(p => p.courseId !== courseId);
    prereqIds.forEach(pId => {
      if (pId !== courseId) {
        state.prerequisites.push({
          id: 'pr-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
          courseId,
          prerequisiteCourseId: pId
        });
      }
    });

    // Update specialization membership
    state.specializations.forEach(spec => {
      const inSelected = specIds.includes(spec.id);
      const inMand = spec.mandatoryCourseIds.includes(courseId);
      const inElec = spec.electiveCourseIds.includes(courseId);
      if (inSelected && !inMand && !inElec) {
        spec.mandatoryCourseIds.push(courseId);
      } else if (!inSelected) {
        spec.mandatoryCourseIds = spec.mandatoryCourseIds.filter(id => id !== courseId);
        spec.electiveCourseIds = spec.electiveCourseIds.filter(id => id !== courseId);
      }
    });

    // Update competency mapping
    state.competencies.forEach(comp => {
      const inSelected = compIds.includes(comp.id);
      const exists = comp.requiredCourseIds.includes(courseId);
      if (inSelected && !exists) {
        comp.requiredCourseIds.push(courseId);
      } else if (!inSelected && exists) {
        comp.requiredCourseIds = comp.requiredCourseIds.filter(id => id !== courseId);
      }
    });
  }

  function deleteCourse(courseId) {
    const course = state.courses.find(c => c.id === courseId);
    if (!course) return;
    state.courses = state.courses.filter(c => c.id !== courseId);
    state.prerequisites = state.prerequisites.filter(
      p => p.courseId !== courseId && p.prerequisiteCourseId !== courseId
    );
    state.specializations.forEach(s => {
      s.mandatoryCourseIds = s.mandatoryCourseIds.filter(id => id !== courseId);
      s.electiveCourseIds = s.electiveCourseIds.filter(id => id !== courseId);
    });
    state.competencies.forEach(comp => {
      comp.requiredCourseIds = comp.requiredCourseIds.filter(id => id !== courseId);
    });
    delete state.curriculumReviews[courseId];
    logActivity(state.users.admin.name, 'admin', `Menghapus mata kuliah ${course.code} — ${course.name} dari kurikulum.`);
    notify('admin-course');
  }

  function addPrerequisite(courseId, prerequisiteCourseId) {
    if (!courseId || !prerequisiteCourseId) {
      return { ok: false, message: 'Pilih mata kuliah tujuan dan mata kuliah prasyarat.' };
    }
    if (courseId === prerequisiteCourseId) {
      return { ok: false, message: 'Mata kuliah tidak boleh menjadi prasyarat bagi dirinya sendiri.' };
    }
    const exists = state.prerequisites.some(
      p => p.courseId === courseId && p.prerequisiteCourseId === prerequisiteCourseId
    );
    if (exists) {
      return { ok: false, message: 'Hubungan prasyarat tersebut sudah terdaftar.' };
    }
    if (window.AppUtils.wouldCreateCycle(state.prerequisites, courseId, prerequisiteCourseId)) {
      return { ok: false, message: 'Gagal menambahkan: terdeteksi hubungan melingkar (circular dependency).' };
    }

    state.prerequisites.push({
      id: 'pr-' + Date.now(),
      courseId,
      prerequisiteCourseId
    });
    logActivity(state.users.admin.name, 'admin', `Menambahkan prasyarat ${prerequisiteCourseId} → ${courseId}.`);
    notify('admin-prereq');
    return { ok: true, message: `Prasyarat ${prerequisiteCourseId} untuk ${courseId} berhasil ditambahkan.` };
  }

  function removePrerequisite(prereqId) {
    const found = state.prerequisites.find(p => p.id === prereqId);
    state.prerequisites = state.prerequisites.filter(p => p.id !== prereqId);
    if (found) {
      logActivity(state.users.admin.name, 'admin', `Menghapus hubungan prasyarat ${found.prerequisiteCourseId} → ${found.courseId}.`);
    }
    notify('admin-prereq');
  }

  function saveSpecialization(payload, isEdit = false) {
    if (!isEdit) {
      const id = 'spec-' + Date.now();
      state.specializations.push({
        id,
        name: payload.name.trim(),
        code: payload.code.trim().toUpperCase(),
        description: payload.description.trim(),
        mandatoryCourseIds: payload.mandatoryCourseIds || [],
        electiveCourseIds: (payload.electiveCourseIds || []).filter(
          id => !(payload.mandatoryCourseIds || []).includes(id)
        )
      });
      logActivity(state.users.admin.name, 'admin', `Menambahkan spesialisasi baru "${payload.name}".`);
    } else {
      const spec = state.specializations.find(s => s.id === payload.id);
      if (!spec) return;
      spec.name = payload.name.trim();
      spec.code = payload.code.trim().toUpperCase();
      spec.description = payload.description.trim();
      spec.mandatoryCourseIds = payload.mandatoryCourseIds || [];
      spec.electiveCourseIds = (payload.electiveCourseIds || []).filter(
        id => !(payload.mandatoryCourseIds || []).includes(id)
      );
      logActivity(state.users.admin.name, 'admin', `Memperbarui spesialisasi "${spec.name}".`);
    }
    notify('admin-spec');
  }

  function deleteSpecialization(specId) {
    if (state.specializations.length <= 1) {
      return { ok: false, message: 'Minimal harus terdapat satu spesialisasi dalam kurikulum.' };
    }
    const spec = state.specializations.find(s => s.id === specId);
    state.specializations = state.specializations.filter(s => s.id !== specId);
    if (state.studentCourseProgress.selectedSpecializationId === specId) {
      state.studentCourseProgress.selectedSpecializationId = state.specializations[0].id;
    }
    if (spec) {
      logActivity(state.users.admin.name, 'admin', `Menghapus spesialisasi "${spec.name}".`);
    }
    notify('admin-spec');
    return { ok: true };
  }

  function saveCompetency(payload, isEdit = false) {
    if (!isEdit) {
      state.competencies.push({
        id: 'comp-' + Date.now(),
        name: payload.name.trim(),
        description: payload.description.trim(),
        requiredCourseIds: payload.requiredCourseIds || [],
        ruleMode: payload.ruleMode || 'ALL'
      });
      logActivity(state.users.admin.name, 'admin', `Menambahkan kompetensi "${payload.name}".`);
    } else {
      const comp = state.competencies.find(c => c.id === payload.id);
      if (!comp) return;
      comp.name = payload.name.trim();
      comp.description = payload.description.trim();
      comp.requiredCourseIds = payload.requiredCourseIds || [];
      comp.ruleMode = payload.ruleMode || 'ALL';
      logActivity(state.users.admin.name, 'admin', `Memperbarui aturan kompetensi "${comp.name}".`);
    }
    notify('admin-comp');
  }

  function resubmitForValidation(courseId) {
    const course = state.courses.find(c => c.id === courseId);
    if (!course) return;
    course.reviewStatus = 'pending';
    state.curriculumReviews[courseId] = {
      status: 'pending',
      validatedBy: null,
      updatedAt: new Date().toISOString()
    };
    state.revisionComments.forEach(c => {
      if (c.courseId === courseId && !c.resolved) {
        c.resolved = true;
        c.resubmittedAt = new Date().toISOString();
      }
    });
    logActivity(state.users.admin.name, 'admin', `Mengirim ulang ${course.code} — ${course.name} untuk validasi dosen (Resubmit).`);
    notify('review');
  }

  function publishCurriculumToStudents() {
    state.publicationStatus = {
      status: 'Published (Aktif untuk Mahasiswa)',
      isPublished: true,
      lastPublishedAt: new Date().toISOString(),
      version: 'v2.5-2026'
    };
    logActivity(state.users.admin.name, 'admin', 'Memublikasikan pembaruan kurikulum ke tampilan mahasiswa (Simulasi Publish).');
    notify('publish');
  }

  return {
    init,
    getState,
    subscribe,
    notify,
    setTheme,
    setActiveRole,
    resetDemo,
    getPrerequisitesForCourse,
    getDependentCourses,
    getCourseStatus,
    getUnmetPrerequisites,
    getLockedReason,
    getCourseSubmaterials,
    getSubmaterialProgress,
    getOverallAcademicProgress,
    getCompetencyStatuses,
    selectSpecialization,
    toggleSubmaterialComplete,
    startCourse,
    markCourseCompleted,
    validateCourseMapping,
    requestCourseRevision,
    saveCourse,
    deleteCourse,
    addPrerequisite,
    removePrerequisite,
    saveSpecialization,
    deleteSpecialization,
    saveCompetency,
    resubmitForValidation,
    publishCurriculumToStudents
  };
})();
