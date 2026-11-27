/* =========================================================
   STORAGE.JS — Local Storage Persistence Layer
   ========================================================= */

window.StorageManager = (function () {
  const STORAGE_KEY = 'academic_learning_roadmap_v1';

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.courses || !parsed.studentCourseProgress) {
        return null;
      }
      return parsed;
    } catch (err) {
      console.error('Gagal memuat state dari Local Storage:', err);
      return null;
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      console.error('Gagal menyimpan state ke Local Storage:', err);
      return false;
    }
  }

  function clearState() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.error('Gagal menghapus state dari Local Storage:', err);
    }
  }

  return {
    loadState,
    saveState,
    clearState
  };
})();
