/* =========================================================
   DATA.JS — Initial Seed Data (Modular Entities)
   ========================================================= */

window.SeedData = (function () {
  const THEMES = [
    {
      id: 'ocean-breeze',
      name: 'Ocean Breeze (Default)',
      desc: 'Nuansa biru laut profesional yang tenang dan fokus.',
      swatches: ['#093C5D', '#3B7597', '#6FD1D7', '#5DF8D8']
    },
    {
      id: 'forest-green',
      name: 'Forest Green',
      desc: 'Palet hijau akademis yang segar dan seimbang.',
      swatches: ['#092328', '#12544F', '#2A835F', '#8BBB92']
    },
    {
      id: 'sage-neutral',
      name: 'Sage Neutral',
      desc: 'Tampilan hangat minimalis dengan kontras lembut.',
      swatches: ['#8B9A6E', '#F7F2EB', '#EAE2D6', '#EEEEEE']
    },
    {
      id: 'original-violet',
      name: 'Original Violet',
      desc: 'Gaya visual modern terinspirasi referensi dashboard.',
      swatches: ['#8A63FA', '#2B1FB8', '#6C6FE0', '#F28B8B']
    }
  ];

  function createInitialState() {
    return {
      users: {
        student: {
          id: 'stu-001',
          role: 'student',
          name: 'Alex Morgan',
          nim: '2025104201',
          program: 'Information Systems',
          semester: 2,
          avatarInitials: 'AM'
        },
        lecturer: {
          id: 'lec-001',
          role: 'lecturer',
          name: 'Dr. Hendra Wijaya, M.Kom.',
          nip: '198405122010121002',
          department: 'Information Systems — Validator Kurikulum',
          avatarInitials: 'HW'
        },
        admin: {
          id: 'adm-001',
          role: 'admin',
          name: 'Siti Rahmawati, S.Kom.',
          department: 'Administrasi Program Studi Information Systems',
          avatarInitials: 'SR'
        }
      },

      courses: [
        {
          id: 'IS101',
          code: 'IS101',
          name: 'Introduction to Programming',
          semester: 1,
          credits: 3,
          courseType: 'mandatory',
          description: 'Pengenalan logika pemrograman, variabel, struktur kontrol, fungsi, array, dan pemecahan masalah algoritmik menggunakan bahasa pemrograman modern.',
          reviewStatus: 'validated'
        },
        {
          id: 'IS102',
          code: 'IS102',
          name: 'Discrete Mathematics',
          semester: 1,
          credits: 3,
          courseType: 'mandatory',
          description: 'Konsep matematika diskrit untuk komputasi meliputi logika proposisional, himpunan, relasi, fungsi, kombinatorika, dan teori graf dasar.',
          reviewStatus: 'validated'
        },
        {
          id: 'IS201',
          code: 'IS201',
          name: 'Database Fundamentals',
          semester: 2,
          credits: 3,
          courseType: 'mandatory',
          description: 'Perancangan basis data relasional, pemodelan Entity Relationship Diagram (ERD), normalisasi tabel, dan manipulasi data menggunakan SQL.',
          reviewStatus: 'validated'
        },
        {
          id: 'IS202',
          code: 'IS202',
          name: 'Statistics for Computing',
          semester: 2,
          credits: 3,
          courseType: 'mandatory',
          description: 'Statistika deskriptif, distribusi probabilitas, pengujian hipotesis, korelasi, dan regresi untuk analisis data komputasi.',
          reviewStatus: 'validated'
        },
        {
          id: 'IS203',
          code: 'IS203',
          name: 'Data Structures',
          semester: 2,
          credits: 3,
          courseType: 'mandatory',
          description: 'Implementasi dan analisis kompleksitas struktur data linear dan non-linear: linked list, stack, queue, tree, hash table, serta algoritma pencarian dan pengurutan.',
          reviewStatus: 'validated'
        },
        {
          id: 'IS301',
          code: 'IS301',
          name: 'Web Development',
          semester: 3,
          credits: 3,
          courseType: 'mandatory',
          description: 'Pengembangan aplikasi web modern mencakup arsitektur client-server, HTML5 semantik, CSS3 responsif, JavaScript interaktif, dan integrasi API.',
          reviewStatus: 'needs_revision'
        },
        {
          id: 'IS302',
          code: 'IS302',
          name: 'Data Analytics',
          semester: 3,
          credits: 3,
          courseType: 'elective',
          description: 'Proses pengolahan data mentah menjadi wawasan bisnis melalui pembersihan data, eksplorasi visual, pemodelan prediktif dasar, dan pelaporan analitik.',
          reviewStatus: 'pending'
        },
        {
          id: 'IS401',
          code: 'IS401',
          name: 'Software Engineering',
          semester: 4,
          credits: 4,
          courseType: 'mandatory',
          description: 'Siklus hidup pengembangan perangkat lunak (SDLC), rekayasa kebutuhan, arsitektur perangkat lunak, pengujian otomatis, dan manajemen proyek tim.',
          reviewStatus: 'pending'
        }
      ],

      prerequisites: [
        { id: 'pr-1', courseId: 'IS201', prerequisiteCourseId: 'IS101' },
        { id: 'pr-2', courseId: 'IS203', prerequisiteCourseId: 'IS101' },
        { id: 'pr-3', courseId: 'IS203', prerequisiteCourseId: 'IS102' },
        { id: 'pr-4', courseId: 'IS301', prerequisiteCourseId: 'IS101' },
        { id: 'pr-5', courseId: 'IS302', prerequisiteCourseId: 'IS201' },
        { id: 'pr-6', courseId: 'IS302', prerequisiteCourseId: 'IS202' },
        { id: 'pr-7', courseId: 'IS401', prerequisiteCourseId: 'IS301' },
        { id: 'pr-8', courseId: 'IS401', prerequisiteCourseId: 'IS203' }
      ],

      specializations: [
        {
          id: 'spec-da',
          name: 'Data & Analytics',
          code: 'DA',
          description: 'Jalur spesialisasi yang berfokus pada pengelolaan basis data skala besar, analisis statistik, pemodelan data, dan pengambilan keputusan berbasis data.',
          mandatoryCourseIds: ['IS201', 'IS202', 'IS203', 'IS302'],
          electiveCourseIds: ['IS301']
        },
        {
          id: 'spec-sd',
          name: 'Software Development',
          code: 'SD',
          description: 'Jalur spesialisasi yang berfokus pada perancangan arsitektur aplikasi, rekayasa perangkat lunak modern, struktur data efisien, dan pengembangan web full-stack.',
          mandatoryCourseIds: ['IS203', 'IS301', 'IS401'],
          electiveCourseIds: ['IS201']
        }
      ],

      competencies: [
        {
          id: 'comp-prog',
          name: 'Programming Fundamentals',
          description: 'Mampu menyusun algoritma dasar, struktur kontrol, dan fungsi terstruktur untuk menyelesaikan persoalan komputasi.',
          requiredCourseIds: ['IS101'],
          ruleMode: 'ALL'
        },
        {
          id: 'comp-analyt',
          name: 'Analytical Thinking',
          description: 'Mampu menerapkan penalaran logis, struktur diskrit, dan pembuktian matematis dalam pemodelan sistem informasi.',
          requiredCourseIds: ['IS102'],
          ruleMode: 'ALL'
        },
        {
          id: 'comp-db',
          name: 'Database Management',
          description: 'Mampu merancang skema basis data relasional ternormalisasi serta menulis kueri SQL yang akurat dan efisien.',
          requiredCourseIds: ['IS201'],
          ruleMode: 'ALL'
        },
        {
          id: 'comp-data',
          name: 'Data Analysis',
          description: 'Mampu mengolah dataset menggunakan metode statistika dan teknik analitik untuk menghasilkan rekomendasi keputusan.',
          requiredCourseIds: ['IS202', 'IS302'],
          ruleMode: 'ALL'
        },
        {
          id: 'comp-softdev',
          name: 'Software Development',
          description: 'Mampu merancang, membangun, menguji, dan memelihara aplikasi perangkat lunak sesuai standar rekayasa.',
          requiredCourseIds: ['IS203', 'IS301', 'IS401'],
          ruleMode: 'ALL'
        }
      ],

      learningMaterials: [
        // IS101
        {
          id: 'mat-101-1',
          courseId: 'IS101',
          order: 1,
          title: 'Algoritma, Variabel, dan Tipe Data',
          explanation: 'Memahami bagaimana komputer menyimpan informasi melalui variabel, memilih tipe data primitif yang tepat, serta menyusun alur logika program menggunakan pseudocode dan flowchart.',
          objectives: [
            'Menjelaskan konsep variabel, konstanta, dan tipe data dasar.',
            'Menyusun flowchart dan pseudocode untuk masalah sederhana.'
          ],
          videoUrl: 'https://www.youtube.com/embed/zOjov-2OZ0E',
          references: [
            { label: 'MDN Web Docs — Dasar Pemrograman & Struktur Bahasa', url: 'https://developer.mozilla.org/id/' }
          ]
        },
        {
          id: 'mat-101-2',
          courseId: 'IS101',
          order: 2,
          title: 'Percabangan dan Perulangan (Control Flow)',
          explanation: 'Mengendalikan eksekusi instruksi berdasarkan kondisi logika (if-else, switch) serta mengotomatiskan tugas berulang menggunakan loop for dan while secara efisien.',
          objectives: [
            'Menerapkan struktur kondisi bercabang untuk validasi aturan bisnis.',
            'Menghindari infinite loop pada perulangan bersarang.'
          ],
          videoUrl: '',
          references: [
            { label: 'Dokumentasi Struktur Kontrol Algoritma', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling' }
          ]
        },
        {
          id: 'mat-101-3',
          courseId: 'IS101',
          order: 3,
          title: 'Modularisasi Program dengan Fungsi',
          explanation: 'Memecah program besar menjadi unit-unit fungsi yang dapat digunakan kembali (reusable), memahami parameter, nilai kembalian (return value), dan ruang lingkup variabel (scope).',
          objectives: [
            'Merancang fungsi modular dengan parameter dan return value yang jelas.',
            'Membedakan variabel lokal dan global.'
          ],
          videoUrl: '',
          references: [
            { label: 'Panduan Clean Code: Penulisan Fungsi', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions' }
          ]
        },

        // IS102
        {
          id: 'mat-102-1',
          courseId: 'IS102',
          order: 1,
          title: 'Logika Proposisional dan Tabel Kebenaran',
          explanation: 'Dasar penalaran formal menggunakan operator logika (konjungsi, disjungsi, implikasi, biimplikasi), ekuivalensi logis, dan hukum De Morgan.',
          objectives: [
            'Mengevaluasi nilai kebenaran proposisi majemuk.',
            'Membuktikan ekuivalensi dua pernyataan logika.'
          ],
          videoUrl: '',
          references: [
            { label: 'Referensi Logika Matematika Diskrit', url: 'https://discrete.openmathbooks.org/dmoi3.html' }
          ]
        },
        {
          id: 'mat-102-2',
          courseId: 'IS102',
          order: 2,
          title: 'Teori Himpunan, Relasi, dan Fungsi',
          explanation: 'Operasi himpunan, produk Kartesius, sifat-sifat relasi (refleksif, simetris, transitif), serta fungsi injektif, surjektif, dan bijektif sebagai fondasi basis data relasional.',
          objectives: [
            'Menentukan sifat relasi pada himpunan hingga.',
            'Menghubungkan konsep relasi matematis dengan tabel relasional.'
          ],
          videoUrl: '',
          references: [
            { label: 'Open Discrete Mathematics — Sets & Functions', url: 'https://discrete.openmathbooks.org/dmoi3.html' }
          ]
        },
        {
          id: 'mat-102-3',
          courseId: 'IS102',
          order: 3,
          title: 'Pengantar Teori Graf dan Pohon',
          explanation: 'Representasi jaringan menggunakan simpul (vertex) dan sisi (edge), lintasan terpendek, graf berarah (DAG), serta struktur pohon (tree) dalam ilmu komputer.',
          objectives: [
            'Memodelkan ketergantungan prasyarat menggunakan Directed Acyclic Graph (DAG).',
            'Mengidentifikasi siklus pada graf berarah.'
          ],
          videoUrl: '',
          references: [
            { label: 'Visualisasi Teori Graf Interaktif', url: 'https://discrete.openmathbooks.org/dmoi3.html' }
          ]
        },

        // IS201 (Database Fundamentals - 4 submateri sesuai spesifikasi)
        {
          id: 'mat-201-1',
          courseId: 'IS201',
          order: 1,
          title: 'Pengenalan Database',
          explanation: 'Perbedaan sistem pemrosesan file tradisional dengan Database Management System (DBMS), arsitektur tiga skema, serta peran data dalam sistem informasi organisasi.',
          objectives: [
            'Menjelaskan keunggulan DBMS dibanding penyimpanan berbasis file datar.',
            'Mengidentifikasi komponen utama lingkungan basis data.'
          ],
          videoUrl: 'https://www.youtube.com/embed/wR0jg0eQsZA',
          references: [
            { label: 'PostgreSQL Tutorial — Konsep Dasar DBMS', url: 'https://www.postgresql.org/docs/current/tutorial.html' }
          ]
        },
        {
          id: 'mat-201-2',
          courseId: 'IS201',
          order: 2,
          title: 'Entity Relationship Diagram',
          explanation: 'Teknik pemodelan data konseptual menggunakan entitas, atribut, primary key, serta kardinalitas hubungan (one-to-one, one-to-many, many-to-many).',
          objectives: [
            'Mengidentifikasi entitas dan atribut dari studi kasus kebutuhan sistem.',
            'Menentukan kardinalitas relasi antar-entitas secara tepat.'
          ],
          videoUrl: 'https://www.youtube.com/embed/QpdhBUYk7Kk',
          references: [
            { label: 'Panduan Notasi ERD Crow’s Foot', url: 'https://www.postgresql.org/docs/' }
          ]
        },
        {
          id: 'mat-201-3',
          courseId: 'IS201',
          order: 3,
          title: 'Relasi dan Normalisasi',
          explanation: 'Transformasi ERD ke skema tabel relasional dan penerapan aturan normalisasi (1NF, 2NF, 3NF) untuk menghilangkan redundansi serta anomali pembaruan data.',
          objectives: [
            'Mendeteksi ketergantungan fungsional parsial dan transitif.',
            'Melakukan dekomposisi tabel hingga bentuk normal ketiga (3NF).'
          ],
          videoUrl: '',
          references: [
            { label: 'Artikel Normalisasi Basis Data 1NF–3NF', url: 'https://learn.microsoft.com/en-us/office/troubleshoot/access/database-normalization-description' }
          ]
        },
        {
          id: 'mat-201-4',
          courseId: 'IS201',
          order: 4,
          title: 'SQL Dasar',
          explanation: 'Implementasi skema tabel menggunakan DDL (CREATE, ALTER) dan manipulasi serta pengambilan data menggunakan DML (SELECT, INSERT, UPDATE, DELETE, JOIN).',
          objectives: [
            'Membuat tabel beserta constraint Primary Key dan Foreign Key.',
            'Menulis kueri SELECT dengan filter WHERE, agregasi GROUP BY, dan INNER JOIN.'
          ],
          videoUrl: '',
          references: [
            { label: 'SQLite / SQL Interactive Reference', url: 'https://www.sqlite.org/lang.html' }
          ]
        },

        // IS202
        {
          id: 'mat-202-1',
          courseId: 'IS202',
          order: 1,
          title: 'Statistika Deskriptif & Visualisasi Distribusi',
          explanation: 'Ukuran pemusatan data (mean, median, modus), ukuran penyebaran (varians, standar deviasi, IQR), serta deteksi pencilan (outlier) menggunakan boxplot.',
          objectives: [
            'Memilih ukuran pemusatan yang tepat untuk data miring (skewed).',
            'Menginterpretasikan sebaran data menggunakan kuartil.'
          ],
          videoUrl: '',
          references: [
            { label: 'Khan Academy — Descriptive Statistics', url: 'https://www.khanacademy.org/math/statistics-probability' }
          ]
        },
        {
          id: 'mat-202-2',
          courseId: 'IS202',
          order: 2,
          title: 'Probabilitas & Distribusi Normal',
          explanation: 'Aturan probabilitas bersyarat, Teorema Bayes, variabel acak diskrit dan kontinu, serta pemanfaatan kurva distribusi normal standar (Z-score).',
          objectives: [
            'Menghitung probabilitas kejadian menggunakan Z-score.',
            'Menerapkan Teorema Bayes pada klasifikasi sederhana.'
          ],
          videoUrl: '',
          references: [
            { label: 'Seeing Theory — Visualisasi Probabilitas', url: 'https://seeing-theory.brown.edu/' }
          ]
        },
        {
          id: 'mat-202-3',
          courseId: 'IS202',
          order: 3,
          title: 'Uji Hipotesis & Korelasi Linear',
          explanation: 'Perumusan hipotesis nol dan alternatif, nilai p-value, uji-t, serta analisis kekuatan hubungan linear antar-variabel menggunakan koefisien Pearson.',
          objectives: [
            'Menarik kesimpulan statistik berdasarkan tingkat signifikansi alpha.',
            'Membedakan korelasi dan kausalitas pada data.'
          ],
          videoUrl: '',
          references: [
            { label: 'NIST Engineering Statistics Handbook', url: 'https://www.itl.nist.gov/div898/handbook/' }
          ]
        },

        // IS203
        {
          id: 'mat-203-1',
          courseId: 'IS203',
          order: 1,
          title: 'Analisis Kompleksitas Algoritma (Big-O)',
          explanation: 'Mengukur efisiensi waktu dan ruang algoritma menggunakan notasi asimtotik Big-O untuk membandingkan performa solusi pada ukuran masukan besar.',
          objectives: [
            'Menentukan kompleksitas waktu O(1), O(log n), O(n), dan O(n^2).',
            'Memilih struktur data optimal berdasarkan kebutuhan operasi.'
          ],
          videoUrl: '',
          references: [
            { label: 'Big-O Cheat Sheet', url: 'https://www.bigocheatsheet.com/' }
          ]
        },
        {
          id: 'mat-203-2',
          courseId: 'IS203',
          order: 2,
          title: 'Struktur Data Linear: Linked List, Stack, dan Queue',
          explanation: 'Implementasi alokasi memori dinamis melalui Linked List, mekanisme LIFO pada Stack, serta mekanisme FIFO pada Queue untuk penjadwalan proses.',
          objectives: [
            'Mengimplementasikan operasi push/pop dan enqueue/dequeue.',
            'Menerapkan Stack untuk evaluasi ekspresi dan riwayat navigasi.'
          ],
          videoUrl: '',
          references: [
            { label: 'VisuAlgo — Visualisasi Struktur Data', url: 'https://visualgo.net/en' }
          ]
        },
        {
          id: 'mat-203-3',
          courseId: 'IS203',
          order: 3,
          title: 'Binary Search Tree & Hash Table',
          explanation: 'Organisasi data hierarkis untuk pencarian logaritmik pada Binary Search Tree serta pemetaan kunci-nilai berkecepatan konstan menggunakan fungsi hash.',
          objectives: [
            'Melakukan traversal pre-order, in-order, dan post-order pada pohon.',
            'Menjelaskan penanganan kolisi (collision) pada Hash Table.'
          ],
          videoUrl: '',
          references: [
            { label: 'VisuAlgo — BST & Hash Table', url: 'https://visualgo.net/en' }
          ]
        },

        // IS301
        {
          id: 'mat-301-1',
          courseId: 'IS301',
          order: 1,
          title: 'Arsitektur Web & HTML5 Semantik',
          explanation: 'Cara kerja protokol HTTP/HTTPS, siklus request-response browser, serta penyusunan struktur dokumen web yang aksesibel menggunakan tag semantik HTML5.',
          objectives: [
            'Menjelaskan alur komunikasi client-server melalui HTTP.',
            'Membangun struktur halaman menggunakan elemen semantik yang tepat.'
          ],
          videoUrl: '',
          references: [
            { label: 'MDN HTML5 Semantic Elements', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Semantics' }
          ]
        },
        {
          id: 'mat-301-2',
          courseId: 'IS301',
          order: 2,
          title: 'Layout Modern dengan CSS Flexbox & Grid',
          explanation: 'Merancang antarmuka responsif lintas ukuran layar menggunakan CSS Variables, Flexbox untuk tata letak satu dimensi, dan CSS Grid untuk tata letak dua dimensi.',
          objectives: [
            'Menerapkan sistem tema dinamis berbasis CSS Custom Properties.',
            'Membangun dashboard responsif tanpa framework CSS eksternal.'
          ],
          videoUrl: '',
          references: [
            { label: 'MDN CSS Grid & Flexbox Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout' }
          ]
        },
        {
          id: 'mat-301-3',
          courseId: 'IS301',
          order: 3,
          title: 'Manipulasi DOM, State & Web Storage',
          explanation: 'Membangun interaktivitas sisi klien dengan JavaScript ES6+, delegasi event, manajemen state terpusat, serta persistensi data menggunakan Local Storage.',
          objectives: [
            'Memisahkan lapisan state aplikasi dengan fungsi render tampilan.',
            'Menyimpan dan memulihkan objek JSON secara aman pada Local Storage.'
          ],
          videoUrl: '',
          references: [
            { label: 'MDN Web Storage API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage' }
          ]
        },

        // IS302
        {
          id: 'mat-302-1',
          courseId: 'IS302',
          order: 1,
          title: 'Data Wrangling & Pembersihan Dataset',
          explanation: 'Teknik menangani nilai hilang (missing values), duplikasi data, inkonsistensi format, dan transformasi fitur sebelum proses analisis dimulai.',
          objectives: [
            'Mengidentifikasi anomali kualitas data pada dataset mentah.',
            'Menerapkan strategi imputasi nilai hilang secara terukur.'
          ],
          videoUrl: '',
          references: [
            { label: 'Pandas User Guide — Working with Missing Data', url: 'https://pandas.pydata.org/docs/' }
          ]
        },
        {
          id: 'mat-302-2',
          courseId: 'IS302',
          order: 2,
          title: 'Exploratory Data Analysis (EDA) & Storytelling',
          explanation: 'Menemukan pola, tren musiman, dan segmentasi pelanggan menggunakan visualisasi analitik yang efektif untuk mendukung keputusan strategis.',
          objectives: [
            'Memilih jenis grafik yang sesuai untuk perbandingan, komposisi, dan tren.',
            'Menyusun narasi temuan data yang ringkas dan dapat ditindaklanjuti.'
          ],
          videoUrl: '',
          references: [
            { label: 'Data Visualization Catalogue', url: 'https://datavizcatalogue.com/' }
          ]
        },

        // IS401
        {
          id: 'mat-401-1',
          courseId: 'IS401',
          order: 1,
          title: 'SDLC, Agile Scrum & Rekayasa Kebutuhan',
          explanation: 'Perbandingan model Waterfall dan Agile, penyusunan user stories, kriteria penerimaan (acceptance criteria), serta pengelolaan backlog sprint.',
          objectives: [
            'Menulis spesifikasi kebutuhan fungsional dan non-fungsional.',
            'Merancang alur kerja iteratif menggunakan kerangka Scrum.'
          ],
          videoUrl: '',
          references: [
            { label: 'Scrum Guide Resmi', url: 'https://scrumguides.org/' }
          ]
        },
        {
          id: 'mat-401-2',
          courseId: 'IS401',
          order: 2,
          title: 'Arsitektur Perangkat Lunak & Pengujian',
          explanation: 'Prinsip pemisahan tanggung jawab (Separation of Concerns), pola arsitektur modular, pengujian unit dan integrasi, serta pengendalian versi kolaboratif.',
          objectives: [
            'Merancang arsitektur aplikasi yang mudah dipelihara dan diuji.',
            'Menyusun skenario uji fungsional untuk memverifikasi perilaku sistem.'
          ],
          videoUrl: '',
          references: [
            { label: 'Martin Fowler — Software Architecture Guide', url: 'https://martinfowler.com/architecture/' }
          ]
        }
      ],

      // Separated Student Learning Progress
      studentCourseProgress: {
        // Explicit statuses for courses without prerequisites or manually started/completed
        // Note: Locked vs Available is dynamically computed from prerequisites!
        courseStates: {
          IS101: 'completed',
          IS102: 'completed',
          IS201: 'in_progress'
        },
        completedSubmaterials: ['mat-101-1', 'mat-101-2', 'mat-101-3', 'mat-102-1', 'mat-102-2', 'mat-102-3', 'mat-201-1', 'mat-201-2'],
        selectedSpecializationId: 'spec-da',
        activityLogs: [
          {
            id: 'act-1',
            timestamp: '2026-11-26T09:15:00.000Z',
            actor: 'Alex Morgan',
            role: 'student',
            text: 'Menyelesaikan submateri "Entity Relationship Diagram" pada IS201 Database Fundamentals.'
          },
          {
            id: 'act-2',
            timestamp: '2026-11-25T14:30:00.000Z',
            actor: 'Dr. Hendra Wijaya, M.Kom.',
            role: 'lecturer',
            text: 'Meminta revisi pada mata kuliah IS301 Web Development terkait penambahan capaian pengujian aksesibilitas.'
          },
          {
            id: 'act-3',
            timestamp: '2026-11-24T11:00:00.000Z',
            actor: 'Alex Morgan',
            role: 'student',
            text: 'Menyelesaikan mata kuliah IS102 Discrete Mathematics.'
          }
        ]
      },

      curriculumReviews: {
        IS101: { status: 'validated', validatedBy: 'Dr. Hendra Wijaya, M.Kom.', updatedAt: '2026-11-20T08:00:00.000Z' },
        IS102: { status: 'validated', validatedBy: 'Dr. Hendra Wijaya, M.Kom.', updatedAt: '2026-11-20T08:05:00.000Z' },
        IS201: { status: 'validated', validatedBy: 'Dr. Hendra Wijaya, M.Kom.', updatedAt: '2026-11-21T10:15:00.000Z' },
        IS202: { status: 'validated', validatedBy: 'Dr. Hendra Wijaya, M.Kom.', updatedAt: '2026-11-21T10:20:00.000Z' },
        IS203: { status: 'validated', validatedBy: 'Dr. Hendra Wijaya, M.Kom.', updatedAt: '2026-11-21T10:25:00.000Z' },
        IS301: { status: 'needs_revision', validatedBy: 'Dr. Hendra Wijaya, M.Kom.', updatedAt: '2026-11-25T14:30:00.000Z' },
        IS302: { status: 'pending', validatedBy: null, updatedAt: '2026-11-22T09:00:00.000Z' },
        IS401: { status: 'pending', validatedBy: null, updatedAt: '2026-11-22T09:00:00.000Z' }
      },

      revisionComments: [
        {
          id: 'rev-1',
          courseId: 'IS301',
          author: 'Dr. Hendra Wijaya, M.Kom.',
          comment: 'Mohon tambahkan topik pengujian aksesibilitas web (WCAG dasar) dan validasi formulir pada deskripsi serta daftar submateri IS301 Web Development.',
          createdAt: '2026-11-25T14:30:00.000Z',
          resolved: false
        }
      ],

      publicationStatus: {
        status: 'Draft Terkini (Menunggu Validasi Sebagian)',
        isPublished: false,
        lastPublishedAt: '2026-11-18T16:00:00.000Z',
        version: 'v2.4-2026'
      },

      appSettings: {
        theme: 'ocean-breeze',
        activeRole: null, // null forces Demo Sign In screen on first load
        showLockedReasonsOnTree: true
      }
    };
  }

  return {
    THEMES,
    createInitialState
  };
})();
