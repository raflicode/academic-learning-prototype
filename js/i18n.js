/* =========================================================
   I18N.JS — Local Indonesian and English interface translations
   ========================================================= */

window.AppI18n = (function () {
  const STORAGE_KEY = 'academic_learning_roadmap_language';
  const attributeNames = ['aria-label', 'title', 'placeholder'];
  const textSources = new WeakMap();
  const attributeSources = new WeakMap();
  let language = 'id';

  const englishTranslations = {
    'Academic Learning Roadmap — Pemetaan Perjalanan Belajar Mahasiswa': 'Academic Learning Roadmap — Student Learning Journey Mapping',
    'Masuk sebagai mahasiswa, dosen, atau admin untuk menjelajahi roadmap kurikulum.': 'Sign in as a student, lecturer, or admin to explore the curriculum roadmap.',
    'Masuk →': 'Sign in →',
    'Mahasiswa (Student)': 'Student',
    'Dosen / Validator Kurikulum': 'Lecturer / Curriculum Validator',
    'Dosen Validator': 'Lecturer Validator',
    'Dosen (Validator)': 'Lecturer (Validator)',
    'Mahasiswa (Alex Morgan)': 'Student (Alex Morgan)',
    'Admin Program Studi': 'Program Administrator',
    'Program Admin': 'Program Admin',
    'Eksplorasi Pohon Kompetensi, pelajari submateri & video, pantau prasyarat, serta simulasi spesialisasi.': 'Explore the competency tree, study learning materials and videos, track prerequisites, and explore specializations.',
    'Tinjau struktur kurikulum, prasyarat, pemetaan kompetensi, serta berikan status Tervalidasi atau Perlu Revisi.': 'Review the curriculum structure, prerequisites, and competency mappings, then mark items as Validated or Needs Revision.',
    'Kelola mata kuliah, prasyarat, spesialisasi, kompetensi, tangani revisi dosen, dan publikasi kurikulum.': 'Manage courses, prerequisites, specializations, and competencies; handle lecturer revisions and publish the curriculum.',
    'Periksa': 'Review',
    'Pelajari': 'Study',
    'Pratinjau': 'Preview',
    'Dasbor': 'Dashboard',
    'Ringkasan perjalanan pembelajaran akademik': 'Academic learning journey overview',
    'Pohon Kompetensi': 'Competency Tree',
    'Peta interaktif prasyarat mata kuliah & materi belajar': 'Interactive map of course prerequisites and learning materials',
    'Spesialisasi': 'Specializations',
    'Eksplorasi jalur peminatan akademik': 'Explore academic specialization paths',
    'Progres Belajar': 'Learning Progress',
    'Pemantauan progres mata kuliah, submateri & kompetensi': 'Track course, learning material, and competency progress',
    'Pengaturan': 'Settings',
    'Profil demo, tema warna, dan reset simulasi': 'Demo profile, color theme, and simulation reset',
    'Tinjauan Kurikulum': 'Curriculum Review',
    'Validasi mata kuliah, prasyarat, dan catatan revisi': 'Validate courses and prerequisites, and review revision notes',
    'Pemetaan Kompetensi': 'Competency Mapping',
    'Pemeriksaan keterkaitan mata kuliah dan kompetensi': 'Review course and competency relationships',
    'Ikhtisar status validasi pemetaan kurikulum': 'Curriculum mapping validation overview',
    'Pusat kendali kurikulum, revisi dosen & publikasi': 'Curriculum, lecturer revisions, and publishing control center',
    'Mata Kuliah': 'Courses',
    'Pengelolaan daftar mata kuliah kurikulum': 'Manage the curriculum course list',
    'Prasyarat': 'Prerequisites',
    'Pengaturan graf prasyarat antar-mata kuliah': 'Manage the course prerequisite graph',
    'Spesialisasi & Kompetensi': 'Specializations & Competencies',
    'Pengelolaan jalur peminatan dan aturan kompetensi': 'Manage specialization paths and competency rules',
    'Ganti Peran atau Keluar': 'Switch Role or Sign Out',
    'Ganti Peran / Keluar': 'Switch Role / Sign Out',
    'Peran Aktif': 'Active Role',
    'Cari mata kuliah, kode, kompetensi...': 'Search courses, codes, competencies...',
    'Semester 2 • Program Studi ': 'Semester 2 • ',
    'Selamat datang kembali, ': 'Welcome back, ',
    'Program Studi ': 'Program ',
    'Ganti Tema Warna': 'Change Color Theme',
    'Notifikasi Aktivitas': 'Activity Notifications',
    'Pilih Tema Tampilan': 'Choose a Theme',
    'Pratinjau dan terapkan tema warna secara langsung. Warna status mata kuliah tetap konsisten untuk menjaga keterbacaan akademik.': 'Preview and apply a color theme instantly. Course status colors stay consistent for academic readability.',
    'Konfirmasi Tindakan': 'Confirm Action',
    'Apakah Anda yakin ingin melanjutkan tindakan ini?': 'Are you sure you want to continue?',
    'Batal': 'Cancel',
    'Ya, Lanjutkan': 'Yes, Continue',
    'Informasi Profil Demo': 'Demo Profile Information',
    'Perpindahan Peran Simulasi': 'Switch Demo Role',
    'Mahasiswa': 'Student',
    'Dosen Validator Kurikulum': 'Curriculum Validator',
    'Manajemen Data Simulasi & Reset Demo': 'Demo Data Management & Reset',
    'Seluruh perubahan progres belajar, validasi dosen, komentar revisi, kurikulum, dan tema tersimpan otomatis pada': 'Learning progress, lecturer validations, revision comments, curriculum changes, and theme preferences are automatically saved to',
    'browser Anda.': 'in your browser.',
    '↺ Reset Demo ke Kondisi Awal': '↺ Reset Demo to Initial State',
    'Keluar ke Layar Pilih Peran': 'Sign Out to Role Selection',
    'Pengaturan Tema Tampilan (Theme Switcher)': 'Display Theme Settings',
    'Pilih palet warna antarmuka. Perubahan diterapkan langsung di seluruh peran dan tersimpan otomatis.': 'Choose an interface color palette. Changes apply across all roles and are saved automatically.',
    '✓ Aktif': '✓ Active',
    'Tema tampilan berhasil diperbarui.': 'Display theme updated.',
    'Tema berhasil diterapkan.': 'Theme applied.',
    'Aktivitas Sistem Terbaru': 'Latest System Activity',
    'Tidak ada hasil ditemukan.': 'No results found.',
    'Kompetensi': 'Competency',
    'Mata Kuliah • Semester': 'Course • Semester',
    'mata kuliah': 'courses',
    'mata kuliah ': 'courses ',
    'Semester': 'Semester',
    'Semester ': 'Semester ',
    'Pilih semester untuk melihat peta mata kuliahnya': 'Choose a semester to view its course map',
    'Status Mata Kuliah per Semester': 'Course Status by Semester',
    'Legenda status mata kuliah': 'Course status legend',
    'Selesai': 'Completed',
    'Sedang dipelajari': 'In progress',
    'Sedang Dipelajari': 'In Progress',
    'Tersedia': 'Available',
    'Terkunci': 'Locked',
    'Semua Semester': 'All Semesters',
    'Semua Status': 'All Statuses',
    'Semua Spesialisasi': 'All Specializations',
    'Spesialisasi Aktif Mahasiswa': 'Student’s Active Specialization',
    'Reset Filter': 'Reset Filters',
    'Mode Tinjauan Read-Only': 'Read-Only Review Mode',
    'Klik node untuk melihat materi & alur prasyarat': 'Select a node to explore its materials and prerequisite path',
    'Jalur Spesialisasi Aktif': 'Active Specialization Path',
    'Materi ': 'Materials ',
    'Penyelesaian Kumulatif': 'Cumulative Completion',
    'Mata kuliah selesai dibanding total hingga semester tersebut': 'Courses completed compared with the total through each semester',
    'Grafik progres kumulatif mata kuliah selesai per semester.': 'Cumulative course completion by semester.',
    'Semester ': 'Semester ',
    'Progres Akademik & Kompetensi': 'Academic Progress & Competencies',
    'Detail Progres →': 'Progress Details →',
    'Penyelesaian Kurikulum Keseluruhan': 'Overall Curriculum Completion',
    'Status Kompetensi Mahasiswa': 'Student Competency Status',
    'Syarat: ': 'Requirements: ',
    '★ Terbuka': '★ Unlocked',
    '🔒 Terkunci': '🔒 Locked',
    'Rekomendasi Mata Kuliah Selanjutnya': 'Recommended Next Courses',
    'Lihat Peta →': 'View Map →',
    'mata kuliah tersedia': 'courses available',
    'Submateri selesai: ': 'Materials completed: ',
    'Pelajari →': 'Study →',
    'Aktivitas Pembelajaran Terbaru': 'Recent Learning Activity',
    'Progres akademik': 'Academic progress',
    'Progres ': 'Progress ',
    ' selesai': ' complete',
    'Kurikulum ': 'Curriculum ',
    'Draft Terkini (Menunggu Validasi Sebagian)': 'Current Draft (Partially Awaiting Validation)',
    'Program Studi ': 'Program ',
    'Jalur aktif:': 'Active path:',
    'Buka Pohon Kompetensi →': 'Open Competency Tree →',
    'Eksplorasi Spesialisasi': 'Explore Specializations',
    'Total Mata Kuliah': 'Total Courses',
    'Mata Kuliah Selesai': 'Courses Completed',
    'Sedang Dipelajari': 'In Progress',
    'Kompetensi Terbuka': 'Competencies Unlocked',
    'kompetensi masih terkunci': 'competencies still locked',
    'Status mata kuliah': 'Course status',
    'Grafik jumlah mata kuliah berdasarkan status untuk tiap semester': 'Chart of course counts by status for each semester',
    'Buka peta mata kuliah semester ': 'Open the course map for semester ',
    'Sem. ': 'Sem. ',
    ' mata kuliah': ' courses',
    'Mode eksplorasi:': 'Exploration mode:',
    'Memilih jalur hanya menyoroti mata kuliah terkait di Pohon Kompetensi; progres studi tidak berubah.': 'Selecting a path only highlights related courses in the Competency Tree; study progress is unchanged.',
    'Jalur ': 'Path ',
    'Jalur Aktif': 'Active Path',
    'Pilih Jalur Ini': 'Choose This Path',
    ' Mata Kuliah Wajib': ' Required Courses',
    ' Mata Kuliah Pilihan': ' Elective Courses',
    'Detail Jalur: ': 'Path Details: ',
    'Progres penyelesaian mata kuliah pada jalur spesialisasi ini': 'Course completion progress for this specialization',
    'Mata Kuliah Wajib Spesialisasi': 'Required Specialization Courses',
    'Mata Kuliah Pilihan Spesialisasi': 'Elective Specialization Courses',
    'Tidak ada mata kuliah pilihan khusus.': 'No elective courses for this specialization.',
    'Kompetensi yang Berkaitan': 'Related Competencies',
    'Mata Kuliah Wajib yang Harus Diselesaikan': 'Required Courses to Complete',
    '✓ Seluruh mata kuliah wajib spesialisasi telah selesai!': '✓ All required specialization courses are complete!',
    'Jalur spesialisasi aktif diperbarui.': 'Active specialization updated.',
    'Progres Penyelesaian Mata Kuliah (Akademik)': 'Course Completion Progress (Academic)',
    ' dari ': ' of ',
    ' mata kuliah selesai': ' courses completed',
    'Dihitung terpisah dari progres submateri video/bacaan.': 'Tracked separately from video and reading material progress.',
    'Progres Penyelesaian Submateri Belajar': 'Learning Material Completion Progress',
    ' submateri dipelajari': ' learning materials studied',
    'Menandai seluruh submateri tidak otomatis meluluskan mata kuliah.': 'Completing all learning materials does not automatically pass a course.',
    'Progres per Semester': 'Progress by Semester',
    'Selesai (': 'Completed (',
    'Daftar Mata Kuliah & Progres Submateri': 'Course List & Learning Material Progress',
    'Kode': 'Code',
    'Status Akademik': 'Academic Status',
    'Progres Submateri': 'Learning Material Progress',
    'Aksi': 'Actions',
    'Buka Materi': 'Open Materials',
    'Kompetensi Terbuka vs Terkunci': 'Unlocked vs Locked Competencies',
    'Belum diatur': 'Not configured',
    'Salah satu': 'Any one',
    'Semua': 'All',
    'Milestone Pembelajaran': 'Learning Milestones',
    'Fondasi Semester 1': 'Semester 1 Foundations',
    'Menyelesaikan minimal 2 mata kuliah dasar': 'Complete at least 2 foundational courses',
    '✓ Tercapai': '✓ Achieved',
    'Belum': 'Not yet',
    'Eksplorator Tingkat Menengah': 'Intermediate Explorer',
    'Menyelesaikan 50% mata kuliah kurikulum': 'Complete 50% of curriculum courses',
    'Penguasaan Kompetensi Inti': 'Core Competency Mastery',
    'Membuka minimal 4 dari 5 kompetensi program': 'Unlock at least 4 of 5 program competencies',
    'Kelulusan Roadmap Akademik': 'Academic Roadmap Completion',
    'Menyelesaikan seluruh mata kuliah pada peta belajar': 'Complete all courses in the learning map',
    'Panel Pengelolaan Kurikulum Program Studi': 'Program Curriculum Management',
    'Status Publikasi: ': 'Publication Status: ',
    'Kelola mata kuliah, relasi prasyarat tanpa siklus, jalur spesialisasi, kompetensi, serta tanggapi catatan validasi dosen.': 'Manage courses, acyclic prerequisites, specialization paths, and competencies, and respond to lecturer validation notes.',
    '🚀 Publish to Students': '🚀 Publish to Students',
    '+ Kelola Mata Kuliah': '+ Manage Courses',
    'Spesialisasi & Kompetensi': 'Specializations & Competencies',
    'Jalur peminatan & capaian': 'Specialization paths & outcomes',
    'Menunggu Validasi': 'Awaiting Validation',
    'Dalam tinjauan dosen': 'Under lecturer review',
    'Perlu Revisi Dosen': 'Lecturer Revisions Required',
    'Catatan Revisi Dosen & Pengiriman Ulang (Curriculum Revision)': 'Lecturer Revision Notes & Resubmission',
    'Perbaiki mata kuliah yang berstatus Perlu Revisi lalu kirim ulang untuk divalidasi kembali oleh Dosen.': 'Update courses marked Needs Revision, then resubmit them for lecturer review.',
    'Perbaiki Mata Kuliah': 'Update Course',
    '↻ Resubmit for Validation': '↻ Resubmit for Validation',
    'Aktivitas Pengelolaan Terbaru': 'Recent Management Activity',
    'Publikasi terakhir: ': 'Last published: ',
    'Tervalidasi': 'Validated',
    'Tervalidasi atau ': 'Validated or ',
    ' atau ': ' or ',
    'Perlu Revisi.': 'Needs Revision.',
    'Perlu Revisi': 'Needs Revision',
    'Menunggu Validasi': 'Awaiting Validation',
    'Publikasikan Kurikulum ke Mahasiswa': 'Publish Curriculum to Students',
    'Simulasi publikasi akan menandai struktur kurikulum saat ini sebagai Published dan aktif untuk tampilan Mahasiswa. Lanjutkan?': 'Publishing will mark the current curriculum as Published and make it active for students. Continue?',
    'Ya, Publish Sekarang': 'Yes, Publish Now',
    'Kurikulum berhasil dipublikasikan ke Mahasiswa (Simulasi).': 'Curriculum published to students (simulation).',
    'Manajemen Mata Kuliah': 'Course Management',
    'Tambah, ubah, hapus, dan atur metadata mata kuliah pada kurikulum': 'Add, edit, delete, and manage course metadata in the curriculum',
    '+ Tambah Mata Kuliah': '+ Add Course',
    'Cari kode atau nama mata kuliah...': 'Search course code or name...',
    'Urutkan: Kode': 'Sort: Code',
    'Urutkan: Semester': 'Sort: Semester',
    'Urutkan: Nama': 'Sort: Name',
    'Nama Mata Kuliah': 'Course Name',
    'Jenis': 'Type',
    'Status Validasi': 'Validation Status',
    'Tidak ada mata kuliah yang sesuai filter.': 'No courses match these filters.',
    'Detail': 'Details',
    'Edit': 'Edit',
    'Resubmit': 'Resubmit',
    'Hapus': 'Delete',
    '0 prasyarat': 'No prerequisites',
    'Tambah Hubungan Prasyarat': 'Add Prerequisite Relationship',
    'Sistem secara otomatis memblokir relasi diri sendiri maupun hubungan melingkar (circular dependency) agar struktur Pohon Kompetensi tetap valid.': 'The system blocks self-references and circular dependencies to keep the Competency Tree valid.',
    'Mata Kuliah Prasyarat (Harus Selesai Lebih Dulu)': 'Prerequisite Course (Must Be Completed First)',
    '-- Pilih Mata Kuliah Prasyarat --': '-- Select a prerequisite course --',
    'Mata Kuliah Tujuan (Yang Membutuhkan Prasyarat)': 'Target Course (Requires the Prerequisite)',
    '-- Pilih Mata Kuliah Tujuan --': '-- Select a target course --',
    '+ Tambah Relasi Prasyarat': '+ Add Prerequisite',
    'Daftar Relasi Prasyarat Aktif': 'Active Prerequisite Relationships',
    'Pratinjau Langsung Pohon Kompetensi & Ketergantungan': 'Live Competency Tree & Dependency Preview',
    'Relasi prasyarat dihapus.': 'Prerequisite relationship deleted.',
    'Manajemen Jalur Spesialisasi': 'Specialization Path Management',
    'Atur jalur spesialisasi beserta daftar mata kuliah wajib dan pilihan': 'Configure specialization paths and their required and elective courses',
    '+ Tambah Spesialisasi': '+ Add Specialization',
    'Wajib:': 'Required:',
    'Pilihan:': 'Elective:',
    'Manajemen Pemetaan Kompetensi': 'Competency Mapping Management',
    'Tentukan kompetensi program dan aturan mata kuliah untuk membukanya': 'Define program competencies and the course requirements to unlock them',
    '+ Tambah Kompetensi': '+ Add Competency',
    'Nama Kompetensi': 'Competency Name',
    'Deskripsi': 'Description',
    'Mata Kuliah Syarat': 'Required Courses',
    'Aturan Pembukaan': 'Unlock Rules',
    'Edit Aturan': 'Edit Rules',
    'Kode Jalur': 'Path Code',
    'Nama Spesialisasi': 'Specialization Name',
    'Deskripsi Spesialisasi': 'Specialization Description',
    'Mata Kuliah Wajib': 'Required Courses',
    'Mata Kuliah Pilihan': 'Elective Courses',
    'Simpan Spesialisasi': 'Save Specialization',
    'Tambah Spesialisasi Baru': 'Add Specialization',
    'Tambah Kompetensi Baru': 'Add Competency',
    'Aturan Terbukanya Kompetensi': 'Competency Unlock Rules',
    'Semua Mata Kuliah Terkait Harus Selesai (AND)': 'All related courses must be completed (AND)',
    'Minimal Salah Satu Mata Kuliah Selesai (OR)': 'At least one course must be completed (OR)',
    'Mata Kuliah yang Dipetakan': 'Mapped Courses',
    'Simpan Kompetensi': 'Save Competency',
    'Sebagian Belum Tervalidasi': 'Some Not Yet Validated',
    'Hak Akses Dosen Validator:': 'Lecturer Validator Access:',
    'Daftar Pemetaan Kurikulum Mata Kuliah': 'Course Curriculum Mappings',
    'Tampilkan / Sembunyikan Pohon Kompetensi (Read-Only)': 'Show / Hide Competency Tree (Read-Only)',
    'Sem / Jenis': 'Sem. / Type',
    'Lihat Detail & Materi ↗': 'View Details & Materials ↗',
    '✓ Tervalidasi': '✓ Validated',
    '! Perlu Revisi': '! Needs Revision',
    'Visualisasi Pohon Kompetensi (Mode Read-Only)': 'Competency Tree (Read-Only)',
    'Permintaan Revisi:': 'Revision Request:',
    'Hak Akses Dosen Validator: Anda dapat memeriksa struktur mata kuliah, hubungan prasyarat, spesialisasi, pemetaan kompetensi, dan Pohon Kompetensi (read-only), lalu menetapkan status Tervalidasi atau Perlu Revisi.': 'Lecturer Validator Access: Review course structures, prerequisite relationships, specializations, and competency mappings in the read-only Competency Tree, then mark items as Validated or Needs Revision.',
    'Hak Akses Dosen Validator:': 'Lecturer Validator Access:',
    'Anda dapat memeriksa struktur mata kuliah, hubungan prasyarat, spesialisasi, pemetaan kompetensi, dan Pohon Kompetensi (read-only), lalu menetapkan status ': 'You can review course structures, prerequisites, specializations, and competency mappings in the read-only Competency Tree, then set the status ',
    'Tampilkan / Sembunyikan Pohon Kompetensi (Read-Only)': 'Show / Hide Competency Tree (Read-Only)',
    'Keputusan Dosen': 'Lecturer Decision',
    'Program Studi Information Systems': 'Information Systems Program',
    'Administrasi Program Studi Information Systems': 'Information Systems Program Administration',
    'Catatan / Komentar Revisi untuk Program Admin *': 'Revision Note / Comment for Program Admin *',
    'Tuliskan bagian prasyarat, deskripsi, atau pemetaan kompetensi yang perlu diperbaiki...': 'Describe the prerequisite, course description, or competency mapping that needs updating...',
    'Kirim Status Perlu Revisi': 'Submit as Needs Revision',
    'Komentar revisi wajib diisi.': 'A revision comment is required.',
    'Pemetaan Kompetensi & Mata Kuliah Terkait': 'Competency Mapping & Related Courses',
    'Pemeriksaan aturan ketercapaian kompetensi program studi (Mode Read-Only)': 'Review program competency achievement rules (Read-Only)',
    'Deskripsi Capaian': 'Outcome Description',
    'Mata Kuliah Terkait': 'Related Courses',
    'Aturan Pembukaan': 'Unlock Rules',
    'Status Validasi MK': 'Course Validation Status',
    'Belum dipetakan': 'Not mapped',
    'Selesaikan Salah Satu MK': 'Complete Any One Course',
    'Selesaikan Seluruh MK Terkait': 'Complete All Related Courses',
    'Informasi Profil Demo': 'Demo Profile Information',
    'Kode Mata Kuliah *': 'Course Code *',
    'Nama Mata Kuliah *': 'Course Name *',
    'Jenis Mata Kuliah *': 'Course Type *',
    'Bobot SKS': 'Credit Hours',
    'Deskripsi Mata Kuliah *': 'Course Description *',
    'Daftar Prasyarat (Opsional — Otomatis dicek anti-siklus)': 'Prerequisites (Optional — cycles checked automatically)',
    'Spesialisasi Terkait': 'Related Specializations',
    'Kompetensi Terkait': 'Related Competencies',
    'Simpan Perubahan': 'Save Changes',
    'Tambah Mata Kuliah Baru': 'Add Course',
    'Contoh: IS402': 'Example: IS402',
    'Contoh: Cloud Computing': 'Example: Cloud Computing',
    'Contoh: AI': 'Example: AI',
    'Contoh: Artificial Intelligence': 'Example: Artificial Intelligence',
    'Deskripsi capaian dan ruang lingkup mata kuliah...': 'Course outcomes and scope...',
    'Edit Mata Kuliah:': 'Edit Course:',
    'Edit Spesialisasi:': 'Edit Specialization:',
    'Edit Kompetensi:': 'Edit Competency:',
    'Kurikulum ': 'Curriculum ',
    'Mata kuliah terkunci karena ': 'Course locked because ',
    ' terkunci karena ': ' is locked because ',
    ' belum diselesaikan.': ' has not been completed.',
    'Status Terkunci:': 'Locked:',
    'Deskripsi Mata Kuliah': 'Course Description',
    'Prasyarat Mata Kuliah': 'Course Prerequisites',
    'Tidak ada prasyarat': 'No prerequisites',
    '✓ Terpenuhi': '✓ Met',
    'Belum Selesai': 'Not Completed',
    'Spesialisasi & Kompetensi': 'Specializations & Competencies',
    'Mata kuliah dasar umum': 'General foundational course',
    'Daftar Submateri (Klik untuk Membuka Materi & Video)': 'Learning Materials (Select to Open Materials & Videos)',
    'Belum ada submateri terdaftar.': 'No learning materials available.',
    '▶ Video YouTube tersedia': '▶ YouTube video available',
    '🔍 Referensi & pencarian materi': '🔍 References & learning resources',
    '✓ Selesai': '✓ Completed',
    'Buka →': 'Open →',
    'Simulasi Status Mata Kuliah': 'Course Status Simulation',
    'Progres submateri dihitung terpisah dari status kelulusan mata kuliah. Gunakan tombol di bawah untuk mensimulasikan status akademik Anda.': 'Learning material progress is tracked separately from course completion. Use the buttons below to simulate your academic status.',
    'Mulai Pelajari Mata Kuliah': 'Start Course',
    '✓ Tandai Mata Kuliah Selesai': '✓ Mark Course as Completed',
    '✓ Mata Kuliah Ini Sudah Diselesaikan': '✓ This Course Is Completed',
    'Selesaikan prasyarat terlebih dahulu sebelum menandai mata kuliah ini selesai.': 'Complete the prerequisites before marking this course as completed.',
    'Mode Tinjauan (': 'Review Mode (',
    'Anda sedang melihat pratinjau struktur materi mata kuliah sebagaimana tampil pada mahasiswa.': 'You are previewing the course materials as students see them.',
    '← Kembali ke Ringkasan Mata Kuliah': '← Back to Course Overview',
    'Submateri ': 'Learning material ',
    ' dari ': ' of ',
    '✓ Selesai Dipelajari': '✓ Completed',
    'Belum Dipelajari': 'Not Started',
    'Penjelasan Materi': 'Learning Material Description',
    'Tujuan Pembelajaran': 'Learning Objectives',
    'Video Pembelajaran': 'Learning Video',
    'Jika pemutar terblokir jaringan lokal, Anda dapat': 'If the player is blocked on your network, you can',
    'membuka pencarian materi di YouTube ↗': 'search for this topic on YouTube ↗',
    'Video pembelajaran belum ditambahkan untuk submateri ini': 'No learning video has been added for this material',
    'Untuk menjaga keakuratan tautan, sistem tidak menampilkan video acak. Gunakan pencarian terarah di bawah ini:': 'To keep links accurate, the system does not show random videos. Use the targeted search below:',
    'Cari Video "': 'Search for "',
    '" di YouTube ↗': '" on YouTube ↗',
    'Referensi Tambahan': 'Additional References',
    'Belum ada tautan referensi tambahan.': 'No additional references available.',
    'Mata Kuliah Masih Terkunci:': 'Course Is Locked:',
    'Batalkan Penyelesaian Submateri': 'Undo Material Completion',
    '✓ Tandai Submateri Selesai': '✓ Mark Material as Completed',
    'Status submateri dikembalikan ke Belum Dipelajari.': 'Material status changed back to Not Started.',
    'Submateri ditandai Selesai!': 'Learning material marked as completed!',
    'Mata kuliah dasar umum': 'General foundational course',
    'Progres submateri dihitung terpisah': 'Learning material progress is tracked separately',
    'Ya, Tandai Selesai': 'Yes, Mark as Completed',
    'Reset Data Simulasi Demo': 'Reset Demo Data',
    'Ya, Reset Semua Data': 'Yes, Reset All Data',
    'Seluruh data berhasil dikembalikan ke seed awal.': 'All data has been restored to its initial state.',
    'Kurikulum berhasil': 'Curriculum successfully',
    ' berhasil divalidasi.': ' validated.',
    ' berhasil dihapus.': ' deleted.',
    ' dikirim ulang untuk validasi.': ' resubmitted for validation.',
    ' dihapus.': ' deleted.',
    'Data spesialisasi berhasil disimpan.': 'Specialization saved.',
    'Pemetaan kompetensi berhasil disimpan.': 'Competency mapping saved.',
    'Spesialisasi berhasil dihapus.': 'Specialization deleted.',
    'Ya, Hapus': 'Yes, Delete',
    'Hapus Mata Kuliah': 'Delete Course',
    'Yakin ingin menghapus mata kuliah "': 'Are you sure you want to delete course "',
    '"? Relasi prasyarat yang terhubung akan ikut dibersihkan.': '"? Connected prerequisite relationships will also be removed.',
    'Kirim Status Perlu Revisi': 'Submit as Needs Revision',
    'Cari kode atau nama mata kuliah...': 'Search course code or name...',
    'Filter Semester': 'Filter by Semester',
    'Filter Status': 'Filter by Status',
    'Filter Spesialisasi': 'Filter by Specialization',
    'Perlu pemeriksaan dosen': 'Requires lecturer review',
    'Menunggu perbaikan Admin': 'Awaiting admin updates',
    'Pemetaan menunggu validasi': 'mappings awaiting validation',
    'pemetaan berstatus Perlu Revisi.': 'mappings marked Needs Revision.',
    'Mulai Tinjauan Kurikulum →': 'Start Curriculum Review →',
    'Tervalidasi': 'Validated',
    'Dari ': 'Out of ',
    ' total mata kuliah': ' total courses',
    'Daftar Pekerjaan yang Perlu Diperiksa': 'Items Requiring Review',
    'Semua Pemetaan →': 'All Mappings →',
    'Aktivitas Validasi & Kurikulum Terbaru': 'Recent Validation & Curriculum Activity',
    'Aktivitas Pembelajaran Terbaru': 'Recent Learning Activity',
    'Menyelesaikan submateri "': 'Completed learning material "',
    '" pada ': '" in ',
    'Meminta revisi pada ': 'Requested a revision for ',
    ' terkait penambahan capaian pengujian aksesibilitas.': ' to add accessibility testing outcomes.',
    'Menyelesaikan mata kuliah ': 'Completed course ',
    'Menandai submateri': 'Marked learning material',
    'Progres ': 'Progress ',
    'Pemetaan mata kuliah': 'Course mapping',
    ' berhasil divalidasi.': ' validated.',
    'diatur: Kode': 'Sort: Code',
    'Dosen Validator': 'Lecturer Validator',
    'Salah satu': 'Any one',
    'mata kuliah': 'courses',
    'mata kuliah dasar': 'foundational courses',
    'Kirim': 'Submit',
    'Pilih': 'Select',
    'Tema': 'Theme',
    'Wajib': 'Required',
    'Pilihan': 'Elective',
    'Jalur peminatan akademik': 'Academic specialization path',
    'Mode Read-Only': 'Read-Only Mode',
    'Klik node mata kuliah untuk materi & video': 'Select a course node for materials and videos',
    'Fit Layar': 'Fit to Screen',
    'Reset': 'Reset',
    'Tahun Pertama': 'First Year',
    'Tahun Kedua': 'Second Year',
    'Terkait': 'Related',
    'Tidak ada data mata kuliah untuk ditampilkan.': 'No course data to display.',
    'Belum ada data progres untuk ditampilkan.': 'No progress data to display.',
    'Seluruh mata kuliah yang tersedia telah diselesaikan.': 'All available courses have been completed.',
    'Peta interaktif': 'Interactive map',
    'Catatan Revisi:': 'Revision Note:',
    'Resubmit for Validation': 'Resubmit for Validation',
    'Pilih peran': 'Select a role',
    'Data berhasil': 'Data saved',
    ' berhasil diperbarui.': ' updated.',
    ' tidak ditemukan.': ' not found.',
    ' tidak valid.': ' is invalid.',
    'Status Publikasi: ': 'Publication Status: ',
    'Nama mata kuliah': 'Course name',
    'Kode mata kuliah': 'Course code',
    'Wajib (Mandatory)': 'Required',
    'Pilihan (Elective)': 'Elective',
    'Opsional': 'Optional',
    'Perlu ': 'Needs ',
    'Data Analytics': 'Data Analytics',
    'Software Development': 'Software Development',
    'Pengenalan logika pemrograman, variabel, struktur kontrol, fungsi, array, dan pemecahan masalah algoritmik menggunakan bahasa pemrograman modern.': 'An introduction to programming logic, variables, control structures, functions, arrays, and algorithmic problem-solving using a modern programming language.',
    'Konsep matematika diskrit untuk komputasi meliputi logika proposisional, himpunan, relasi, fungsi, kombinatorika, dan teori graf dasar.': 'Discrete mathematics concepts for computing, including propositional logic, sets, relations, functions, combinatorics, and basic graph theory.',
    'Perancangan basis data relasional, pemodelan Entity Relationship Diagram (ERD), normalisasi tabel, dan manipulasi data menggunakan SQL.': 'Relational database design, Entity Relationship Diagram (ERD) modeling, table normalization, and data manipulation using SQL.',
    'Statistika deskriptif, distribusi probabilitas, pengujian hipotesis, korelasi, dan regresi untuk analisis data komputasi.': 'Descriptive statistics, probability distributions, hypothesis testing, correlation, and regression for computational data analysis.',
    'Implementasi dan analisis kompleksitas struktur data linear dan non-linear: linked list, stack, queue, tree, hash table, serta algoritma pencarian dan pengurutan.': 'Implementation and complexity analysis of linear and non-linear data structures: linked lists, stacks, queues, trees, hash tables, and search and sorting algorithms.',
    'Pengembangan aplikasi web modern mencakup arsitektur client-server, HTML5 semantik, CSS3 responsif, JavaScript interaktif, dan integrasi API.': 'Modern web application development, including client-server architecture, semantic HTML5, responsive CSS3, interactive JavaScript, and API integration.',
    'Proses pengolahan data mentah menjadi wawasan bisnis melalui pembersihan data, eksplorasi visual, pemodelan prediktif dasar, dan pelaporan analitik.': 'Transform raw data into business insights through data cleaning, visual exploration, basic predictive modeling, and analytical reporting.',
    'Siklus hidup pengembangan perangkat lunak (SDLC), rekayasa kebutuhan, arsitektur perangkat lunak, pengujian otomatis, dan manajemen proyek tim.': 'Software development life cycle (SDLC), requirements engineering, software architecture, automated testing, and team project management.',
    'Jalur spesialisasi yang berfokus pada pengelolaan basis data skala besar, analisis statistik, pemodelan data, dan pengambilan keputusan berbasis data.': 'A specialization path focused on large-scale database management, statistical analysis, data modeling, and data-driven decision-making.',
    'Jalur spesialisasi yang berfokus pada perancangan arsitektur aplikasi, rekayasa perangkat lunak modern, struktur data efisien, dan pengembangan web full-stack.': 'A specialization path focused on application architecture, modern software engineering, efficient data structures, and full-stack web development.',
    'Mampu menyusun algoritma dasar, struktur kontrol, dan fungsi terstruktur untuk menyelesaikan persoalan komputasi.': 'Able to develop basic algorithms, control structures, and structured functions to solve computational problems.',
    'Mampu menerapkan penalaran logis, struktur diskrit, dan pembuktian matematis dalam pemodelan sistem informasi.': 'Able to apply logical reasoning, discrete structures, and mathematical proofs when modeling information systems.',
    'Mampu merancang skema basis data relasional ternormalisasi serta menulis kueri SQL yang akurat dan efisien.': 'Able to design normalized relational database schemas and write accurate, efficient SQL queries.',
    'Mampu mengolah dataset menggunakan metode statistika dan teknik analitik untuk menghasilkan rekomendasi keputusan.': 'Able to process datasets using statistical methods and analytical techniques to produce decision recommendations.',
    'Mampu merancang, membangun, menguji, dan memelihara aplikasi perangkat lunak sesuai standar rekayasa.': 'Able to design, build, test, and maintain software applications according to engineering standards.',
    'Algoritma, Variabel, dan Tipe Data': 'Algorithms, Variables, and Data Types',
    'Percabangan dan Perulangan (Control Flow)': 'Conditionals and Loops (Control Flow)',
    'Modularisasi Program dengan Fungsi': 'Program Modularization with Functions',
    'Logika Proposisional dan Tabel Kebenaran': 'Propositional Logic and Truth Tables',
    'Teori Himpunan, Relasi, dan Fungsi': 'Set Theory, Relations, and Functions',
    'Pengantar Teori Graf dan Pohon': 'Introduction to Graph Theory and Trees',
    'Pengenalan Database': 'Introduction to Databases',
    'Relasi dan Normalisasi': 'Relations and Normalization',
    'SQL Dasar': 'SQL Fundamentals',
    'Statistika Deskriptif & Visualisasi Distribusi': 'Descriptive Statistics & Distribution Visualization',
    'Probabilitas & Distribusi Normal': 'Probability & Normal Distribution',
    'Uji Hipotesis & Korelasi Linear': 'Hypothesis Testing & Linear Correlation',
    'Analisis Kompleksitas Algoritma (Big-O)': 'Algorithm Complexity Analysis (Big-O)',
    'Struktur Data Linear: Linked List, Stack, dan Queue': 'Linear Data Structures: Linked Lists, Stacks, and Queues',
    'Arsitektur Web & HTML5 Semantik': 'Web Architecture & Semantic HTML5',
    'Layout Modern dengan CSS Flexbox & Grid': 'Modern Layouts with CSS Flexbox & Grid',
    'Manipulasi DOM, State & Web Storage': 'DOM Manipulation, State & Web Storage',
    'Data Wrangling & Pembersihan Dataset': 'Data Wrangling & Dataset Cleaning',
    'SDLC, Agile Scrum & Rekayasa Kebutuhan': 'SDLC, Agile Scrum & Requirements Engineering',
    'Arsitektur Perangkat Lunak & Pengujian': 'Software Architecture & Testing',
    'Kurikulum': 'Curriculum',
    'Pemetaan': 'Mapping',
    'Publikasi': 'Publication',
    'Lanjutkan?': 'Continue?',
    'Tema warna': 'Color theme',
    'Detail & Materi': 'Details & Materials',
    'Status: ': 'Status: ',
    'Syarat mata kuliah (': 'Course requirements (',
    'Salah satu': 'Any one',
    'Semua)': 'All)',
    'Data spesialisasi berhasil disimpan.': 'Specialization data saved.',
    'Kompetensi terbuka': 'Competency unlocked',
    'Tidak ada mata kuliah yang sesuai filter.': 'No courses match these filters.',
    'Konten': 'Content',
    'Catatan': 'Notes',
    'Informasi': 'Information'
  };

  const orderedTranslations = Object.entries(englishTranslations)
    .filter(([source]) => source.length > 0)
    .sort((a, b) => b[0].length - a[0].length);

  function getLanguage() {
    return language;
  }

  function translateText(source) {
    let translated = source;
    orderedTranslations.forEach(([original, english]) => {
      if (/^[\p{L}\p{N}_]+$/u.test(original)) {
        const escaped = original.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        translated = translated.replace(
          new RegExp(`(^|[^\\p{L}\\p{N}_])${escaped}(?=$|[^\\p{L}\\p{N}_])`, 'gu'),
          (_, prefix) => `${prefix}${english}`
        );
      } else {
        translated = translated.split(original).join(english);
      }
    });
    return translated;
  }

  function setTextNode(node) {
    const currentText = node.nodeValue;
    let entry = textSources.get(node);
    if (!entry || (currentText !== entry.source && currentText !== entry.translated)) {
      entry = { source: currentText, translated: currentText };
      textSources.set(node, entry);
    }

    const nextText = language === 'en' ? translateText(entry.source) : entry.source;
    entry.translated = nextText;
    if (currentText !== nextText) node.nodeValue = nextText;
  }

  function setElementAttributes(element) {
    let attributes = attributeSources.get(element);
    if (!attributes) {
      attributes = new Map();
      attributeSources.set(element, attributes);
    }

    attributeNames.forEach(name => {
      if (!element.hasAttribute(name)) return;
      const currentValue = element.getAttribute(name);
      let entry = attributes.get(name);
      if (!entry || (currentValue !== entry.source && currentValue !== entry.translated)) {
        entry = { source: currentValue, translated: currentValue };
        attributes.set(name, entry);
      }

      const nextValue = language === 'en' ? translateText(entry.source) : entry.source;
      entry.translated = nextValue;
      if (currentValue !== nextValue) element.setAttribute(name, nextValue);
    });
  }

  function apply(root) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) {
      setTextNode(root);
      return;
    }

    if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;
    if (root.nodeType === Node.ELEMENT_NODE) setElementAttributes(root);

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let textNode;
    while ((textNode = walker.nextNode())) setTextNode(textNode);
    if (root.querySelectorAll) {
      root.querySelectorAll('*').forEach(setElementAttributes);
    }
  }

  function setLanguage(nextLanguage) {
    if (nextLanguage !== 'id' && nextLanguage !== 'en') return;
    if (language === nextLanguage) {
      updateLanguageOptions();
      return;
    }

    language = nextLanguage;
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch (error) {
      console.error('Gagal menyimpan preferensi bahasa:', error);
    }
    document.documentElement.lang = language;
    apply(document.body);
    apply(document.querySelector('title'));
    updateLanguageOptions();
    window.dispatchEvent(new CustomEvent('academic-language-change', {
      detail: { language }
    }));
  }

  function updateLanguageOptions() {
    document.querySelectorAll('[data-language]').forEach(button => {
      const isActive = button.getAttribute('data-language') === language;
      button.classList.toggle('active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });
  }

  function init() {
    try {
      const savedLanguage = localStorage.getItem(STORAGE_KEY);
      if (savedLanguage === 'id' || savedLanguage === 'en') language = savedLanguage;
    } catch (error) {
      console.error('Gagal memuat preferensi bahasa:', error);
    }

    document.documentElement.lang = language;
    apply(document.querySelector('title'));
    const toggle = document.getElementById('header-language-btn');
    const dropdown = document.getElementById('language-dropdown');

    toggle?.addEventListener('click', event => {
      event.stopPropagation();
      dropdown?.classList.toggle('hidden');
      toggle.setAttribute('aria-expanded', String(!dropdown?.classList.contains('hidden')));
    });

    document.querySelectorAll('[data-language]').forEach(button => {
      button.addEventListener('click', () => {
        setLanguage(button.getAttribute('data-language'));
        dropdown?.classList.add('hidden');
        toggle?.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', event => {
      if (dropdown && toggle && !dropdown.contains(event.target) && !toggle.contains(event.target)) {
        dropdown.classList.add('hidden');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && dropdown && toggle) {
        dropdown.classList.add('hidden');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    updateLanguageOptions();
    const observer = new MutationObserver(records => {
      records.forEach(record => {
        if (record.type === 'characterData') {
          setTextNode(record.target);
        } else if (record.type === 'attributes') {
          setElementAttributes(record.target);
        } else {
          record.addedNodes.forEach(node => apply(node));
        }
      });
    });
    observer.observe(document.body, {
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: attributeNames,
      subtree: true
    });
  }

  return {
    init,
    apply,
    getLanguage,
    setLanguage
  };
})();
