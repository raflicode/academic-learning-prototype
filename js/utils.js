/* =========================================================
   UTILS.JS — Helper Functions, Toast, Modals, Formatting
   ========================================================= */

window.AppUtils = (function () {
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatDateTime(isoString) {
    if (!isoString) return '-';
    try {
      const d = new Date(isoString);
      const locale = window.AppI18n && window.AppI18n.getLanguage() === 'en' ? 'en-US' : 'id-ID';
      return d.toLocaleString(locale, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return isoString;
    }
  }

  function getStatusLabel(status) {
    const map = {
      completed: 'Selesai',
      in_progress: 'Sedang Dipelajari',
      available: 'Tersedia',
      locked: 'Terkunci'
    };
    return map[status] || status;
  }

  function getReviewStatusLabel(status) {
    const map = {
      validated: 'Tervalidasi',
      needs_revision: 'Perlu Revisi',
      pending: 'Menunggu Validasi'
    };
    return map[status] || status;
  }

  function getReviewStatusBadge(status) {
    if (status === 'validated') {
      return '<span class="badge badge-success">✓ Tervalidasi</span>';
    }
    if (status === 'needs_revision') {
      return '<span class="badge badge-danger">! Perlu Revisi</span>';
    }
    return '<span class="badge badge-warning">⏳ Menunggu Validasi</span>';
  }

  function getCourseTypeLabel(type) {
    return type === 'mandatory' ? 'Wajib' : 'Pilihan';
  }

  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icons = {
      success: '✓',
      warning: '⚠',
      danger: '✕',
      info: 'ℹ'
    };
    toast.innerHTML = `<strong>${icons[type] || 'ℹ'}</strong><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  function openModal(modalId) {
    const el = document.getElementById(modalId);
    if (el) el.classList.remove('hidden');
  }

  function closeModal(modalId) {
    const el = document.getElementById(modalId);
    if (el) el.classList.add('hidden');
  }

  function showCustomModal({ title, bodyHtml, size = 'modal-md' }) {
    const card = document.getElementById('app-modal-card');
    const titleEl = document.getElementById('app-modal-title');
    const bodyEl = document.getElementById('app-modal-body');
    if (!card || !titleEl || !bodyEl) return;
    card.className = `modal-card ${size}`;
    titleEl.textContent = title;
    bodyEl.innerHTML = bodyHtml;
    openModal('app-modal');
  }

  function confirmAction({ title = 'Konfirmasi Tindakan', message, confirmText = 'Ya, Lanjutkan', confirmClass = 'btn-primary', onConfirm }) {
    const titleEl = document.getElementById('confirm-modal-title');
    const msgEl = document.getElementById('confirm-modal-message');
    const okBtn = document.getElementById('confirm-modal-ok');
    if (!titleEl || !msgEl || !okBtn) return;

    titleEl.textContent = title;
    msgEl.textContent = message;
    okBtn.textContent = confirmText;
    okBtn.className = `btn ${confirmClass}`;

    const newOkBtn = okBtn.cloneNode(true);
    okBtn.parentNode.replaceChild(newOkBtn, okBtn);

    newOkBtn.addEventListener('click', () => {
      closeModal('confirm-modal');
      if (typeof onConfirm === 'function') onConfirm();
    });

    openModal('confirm-modal');
  }

  // Cycle detection for prerequisite graph (Directed Acyclic Graph check)
  function wouldCreateCycle(prerequisites, courseId, newPrereqId) {
    if (courseId === newPrereqId) return true;
    // Check if courseId is reachable from newPrereqId by traversing prerequisites backward
    const visited = new Set();
    const stack = [newPrereqId];
    while (stack.length > 0) {
      const current = stack.pop();
      if (current === courseId) return true;
      if (!visited.has(current)) {
        visited.add(current);
        const parents = prerequisites
          .filter(p => p.courseId === current)
          .map(p => p.prerequisiteCourseId);
        parents.forEach(pId => stack.push(pId));
      }
    }
    return false;
  }

  return {
    escapeHtml,
    formatDateTime,
    getStatusLabel,
    getReviewStatusLabel,
    getReviewStatusBadge,
    getCourseTypeLabel,
    showToast,
    openModal,
    closeModal,
    showCustomModal,
    confirmAction,
    wouldCreateCycle
  };
})();
