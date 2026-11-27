/* =========================================================
   AUTH.JS — Demo Role Sign-In & Role Switching
   ========================================================= */

window.AuthController = (function () {
  function init() {
    document.querySelectorAll('.role-select-card').forEach(btn => {
      btn.addEventListener('click', () => {
        const role = btn.getAttribute('data-role');
        loginAs(role);
      });
    });

    const quickSelect = document.getElementById('quick-role-select');
    if (quickSelect) {
      quickSelect.addEventListener('change', (e) => {
        loginAs(e.target.value);
      });
    }

    const logoutBtn = document.getElementById('btn-logout-sidebar');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        logoutToWelcome();
      });
    }
  }

  function loginAs(role) {
    if (!['student', 'lecturer', 'admin'].includes(role)) return;
    window.AppState.setActiveRole(role);
    const authScreen = document.getElementById('auth-screen');
    if (authScreen) authScreen.classList.add('hidden');
    const quickSelect = document.getElementById('quick-role-select');
    if (quickSelect) quickSelect.value = role;

    const roleNames = {
      student: 'Mahasiswa (Alex Morgan)',
      lecturer: 'Dosen / Validator Kurikulum',
      admin: 'Program Admin'
    };
    window.AppUtils.showToast(`Masuk sebagai ${roleNames[role]}`, 'success');
  }

  function logoutToWelcome() {
    window.AppState.setActiveRole(null);
    const authScreen = document.getElementById('auth-screen');
    if (authScreen) authScreen.classList.remove('hidden');
  }

  function syncAuthVisibility() {
    const state = window.AppState.getState();
    const activeRole = state.appSettings.activeRole;
    const authScreen = document.getElementById('auth-screen');
    const quickSelect = document.getElementById('quick-role-select');

    if (!activeRole) {
      if (authScreen) authScreen.classList.remove('hidden');
    } else {
      if (authScreen) authScreen.classList.add('hidden');
      if (quickSelect) quickSelect.value = activeRole;
    }
  }

  return {
    init,
    loginAs,
    logoutToWelcome,
    syncAuthVisibility
  };
})();
