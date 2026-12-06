import type { QuizDifficulty } from '../types';

export type SimKind =
  | 'integer-add'
  | 'factor-tree'
  | 'powers'
  | 'ratio'
  | 'algebra-linear'
  | 'inequality'
  | 'angles'
  | 'area-perimeter'
  | 'venn'
  | 'data-bar'
  | 'pythagoras';

export interface KssmSubtopic {
  code: string;
  title: string;
  summary: string;
  teacherPrompt: string;
  studentSummary: string;
  definitionTitle: string;
  definitionText: string;
  definitionBoxes: Array<{
    label: string;
    example: string;
    tone: 'pink' | 'purple' | 'blue' | 'emerald' | 'amber';
  }>;
  realLifeScenarios: Array<{
    badge: string;
    title: string;
    caption: string;
    mathTag: string;
    tone: 'sky' | 'amber' | 'cyan' | 'emerald' | 'purple';
  }>;
  concepts: Array<{
    title: string;
    explanation: string;
    formula: string;
  }>;
  workedExample: {
    title: string;
    problem: string;
    steps: Array<{
      label: string;
      math: string;
      explanation: string;
    }>;
    finalAnswer: string;
  };
  applications: Array<{
    context: string;
    scenario: string;
    question: string;
    answer: string;
    explanation: string;
  }>;
  visualTakeaways: string[];
}

export interface KssmChapter {
  id: string;
  babNumber: number;
  title: string;
  shortDesc: string;
  cardBg: string;
  accentBg: string;
  simKind: SimKind;
  subtopics: KssmSubtopic[];
}

export interface KssmQuizItem {
  id: string;
  chapterId: string;
  difficulty: QuizDifficulty;
  topic: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  solution: string;
}

export interface KssmFlashcard {
  id: string;
  chapterId: string;
  topic: string;
  front: string;
  frontFormula: string;
  back: string;
  backFormula: string;
}

export const KSSM_CHAPTERS: KssmChapter[] = [
  {
    id: 'bab-1',
    babNumber: 1,
    title: 'Nombor Nisbah',
    shortDesc: 'Integer, garis nombor, operasi asas, pecahan dan perpuluhan positif serta negatif.',
    cardBg: 'from-sky-200 to-cyan-100',
    accentBg: 'bg-sky-500',
    simKind: 'integer-add',
    subtopics: [
      {
        code: '1.1',
        title: 'Integer',
        summary: 'Mengenal nombor positif, sifar dan nombor negatif dalam kehidupan seharian serta perwakilannya pada garis nombor.',
        teacherPrompt: 'Apakah yang kamu faham tentang integer?',
        studentSummary:
          'Jadi, integer ialah nombor bulat yang merangkumi nombor positif, sifar dan nombor negatif.',
        definitionTitle: 'Integer',
        definitionText:
          'Integer ialah nombor bulat yang terdiri daripada nombor negatif, sifar dan nombor positif.',
        definitionBoxes: [
          { label: 'Nombor negatif', example: 'contoh: −3, −2, −1', tone: 'pink' },
          { label: 'Sifar', example: 'contoh: 0', tone: 'purple' },
          { label: 'Nombor positif', example: 'contoh: 1, 2, 3', tone: 'blue' },
        ],
        realLifeScenarios: [
          {
            badge: 'Tingkat Lif',
            title: 'Pergerakan Atas & Bawah',
            caption: 'Lif boleh bergerak ke tingkat atas (+1, +2, +3) dan ke tingkat bawah tanah (−1, −2).',
            mathTag: '3, 2, 1, 0, −1, −2',
            tone: 'sky',
          },
          {
            badge: 'Suhu +45°C',
            title: 'Kawasan Padang Pasir',
            caption: 'Di kawasan padang pasir, suhu boleh mencecah +45°C di atas takat beku.',
            mathTag: '+45°C',
            tone: 'amber',
          },
          {
            badge: 'Suhu −10°C',
            title: 'Kawasan Berais',
            caption: 'Di kawasan berais, suhu boleh serendah −10°C di bawah takat beku.',
            mathTag: '−10°C',
            tone: 'cyan',
          },
        ],
        concepts: [
          {
            title: 'Integer Positif & Negatif',
            explanation: 'Nombor lebih besar daripada $0$ ditulis dengan tanda $+$ (atau tanpa tanda), manakala nombor kurang daripada $0$ ditulis dengan tanda $-$.',
            formula: '\\mathbb{Z} = \\{\\dots, -3, -2, -1, 0, 1, 2, 3, \\dots\\}',
          },
          {
            title: 'Susunan pada Garis Nombor',
            explanation: 'Semakin ke kanan pada garis nombor, nilai integer semakin besar. Semakin ke kiri, nilai integer semakin kecil.',
            formula: '-4 < -1 < 0 < 2 < 5',
          },
        ],
        workedExample: {
          title: 'Penambahan & Penolakan Integer pada Garis Nombor',
          problem: 'Nilaikan $2 + (-3) - (-4)$ dengan tertib langkah yang betul.',
          steps: [
            {
              label: 'Langkah 1: Tambahkan integer pertama dan kedua',
              math: '2 + (-3) = -1',
              explanation: 'Mulakan di $2$, bergerak $3$ unit ke kiri kerana menambah integer negatif $(-3)$ sehingga tiba di $-1$.',
            },
            {
              label: 'Langkah 2: Tukar penolakan negatif kepada penambahan positif',
              math: '-1 - (-4) = -1 + 4',
              explanation: 'Menolak nombor negatif bersamaan dengan menambah songsangannya yang positif.',
            },
            {
              label: 'Langkah 3: Bergerak ke kanan pada garis nombor',
              math: '-1 + 4 = 3',
              explanation: 'Dari $-1$, bergerak $4$ unit ke kanan menghasilkan $3$.',
            },
          ],
          finalAnswer: '3',
        },
        applications: [
          {
            context: 'Paras Laut & Gunung',
            scenario: 'Sebuah kapal selam berada $120\\text{ m}$ di bawah paras laut ($-120\\text{ m}$). Kapal itu naik setinggi $45\\text{ m}$.',
            question: 'Apakah kedudukan baharu kapal selam tersebut?',
            answer: '$-75\\text{ m}$ ($75\\text{ m}$ di bawah paras laut)',
            explanation: '$-120 + 45 = -75\\text{ m}$.',
          },
          {
            context: 'Perubahan Suhu',
            scenario: 'Suhu bilik sejuk ialah $-6^{\\circ}\\text{C}$ pada waktu pagi dan meningkat sebanyak $9^{\\circ}\\text{C}$ pada waktu tengah hari.',
            question: 'Berapakah suhu baharu bilik sejuk itu?',
            answer: '$+3^{\\circ}\\text{C}$',
            explanation: '$-6 + 9 = +3^{\\circ}\\text{C}$.',
          },
        ],
        visualTakeaways: [
          'Integer merangkumi nombor bulat negatif, sifar (0) dan nombor bulat positif — pecahan dan perpuluhan bukan integer.',
          'Menambah nombor positif bergerak ke KANAN; menambah nombor negatif bergerak ke KIRI.',
          'Setiap pasangan $(+1)$ dan $(-1)$ membentuk pasangan sifar yang saling membatalkan.',
        ],
      },
      {
        code: '1.2',
        title: 'Operasi Asas Aritmetik Integer',
        summary: 'Hukum tanda bagi pendaraban, pembahagian, serta gabungan operasi mengikut tertib BODMAS.',
        teacherPrompt: 'Bagaimanakah hukum tanda apabila mendarab atau membahagi integer?',
        studentSummary:
          'Tanda yang sama menghasilkan jawapan positif, manakala tanda berbeza menghasilkan jawapan negatif!',
        definitionTitle: 'Hukum Tanda Darab & Bahagi',
        definitionText:
          'Apabila dua integer bertanda sama didarab atau dibahagi, hasilnya positif. Jika tandanya berbeza, hasilnya negatif.',
        definitionBoxes: [
          { label: 'Tanda Sama (+)', example: '(+)×(+) = + · (−)×(−) = +', tone: 'blue' },
          { label: 'Tanda Berbeza (−)', example: '(+)×(−) = − · (−)×(+) = −', tone: 'pink' },
          { label: 'Tertib Operasi', example: 'Kurungan → × / ÷ → + / −', tone: 'purple' },
        ],
        realLifeScenarios: [
          {
            badge: 'Simpanan',
            title: 'Potongan Bulanan',
            caption: 'Potongan RM15 selama 4 bulan diwakili sebagai $4 \\times (-15) = -60$.',
            mathTag: '4 × (−15) = −60',
            tone: 'sky',
          },
          {
            badge: 'Penurunan Suhu',
            title: 'Kadar Penyejukan',
            caption: 'Suhu turun $3^{\\circ}\\text{C}$ setiap jam selama $5$ jam: $5 \\times (-3) = -15^{\\circ}\\text{C}$.',
            mathTag: '−15°C',
            tone: 'cyan',
          },
          {
            badge: 'Skor Kuiz',
            title: 'Penalti Jawapan Salah',
            caption: 'Setiap jawapan salah ditolak $2$ markah; $6$ kesalahan memberi $-12$ markah.',
            mathTag: '6 × (−2) = −12',
            tone: 'amber',
          },
        ],
        concepts: [
          {
            title: 'Hukum Kalis Tukar Tertib & Sekutuan',
            explanation: 'Penambahan dan pendaraban integer mematuhi hukum kalis tukar tertib serta kalis sekutuan untuk memudahkan pengiraan.',
            formula: 'a + b = b + a, \\quad a \\times (b + c) = ab + ac',
          },
        ],
        workedExample: {
          title: 'Gabungan Operasi Integer',
          problem: 'Hitung nilai bagi $-8 + (-4) \\times 3 \\div (-2)$.',
          steps: [
            {
              label: 'Langkah 1: Lakukan pendaraban dari kiri ke kanan dahulu',
              math: '(-4) \\times 3 = -12',
              explanation: 'Tanda berbeza menghasilkan hasil darab negatif.',
            },
            {
              label: 'Langkah 2: Lakukan pembahagian',
              math: '(-12) \\div (-2) = +6',
              explanation: 'Negatif dibahagi negatif menghasilkan positif.',
            },
            {
              label: 'Langkah 3: Lengkapkan penambahan terakhir',
              math: '-8 + 6 = -2',
              explanation: 'Bergerak $6$ unit ke kanan dari $-8$ menghasilkan $-2$.',
            },
          ],
          finalAnswer: '-2',
        },
        applications: [
          {
            context: 'Akaun Koperasi',
            scenario: 'Amir berhutang RM4 setiap hari selama 3 hari, kemudian membayar RM20.',
            question: 'Berapakah baki wang Amir?',
            answer: 'RM8',
            explanation: '$3 \\times (-4) + 20 = -12 + 20 = 8$.',
          },
        ],
        visualTakeaways: [
          'Utamakan kurungan, diikuti darab/bahagi dari kiri ke kanan, kemudian tambah/tolak.',
          'Gunakan hukum kalis agihan $a(b+c) = ab + ac$ untuk pengiraan mental yang pantas.',
        ],
      },
    ],
  },
  {
    id: 'bab-2',
    babNumber: 2,
    title: 'Faktor dan Gandaan',
    shortDesc: 'Faktor perdana, pokok faktor, FSTB dan GSTK untuk penyelesaian masalah.',
    cardBg: 'from-emerald-200 to-lime-100',
    accentBg: 'bg-emerald-500',
    simKind: 'factor-tree',
    subtopics: [
      {
        code: '2.1',
        title: 'Faktor, Faktor Perdana & FSTB',
        summary: 'Mengungkapkan nombor bulat sebagai hasil darab faktor perdana dan menentukan Faktor Sepunya Terbesar (FSTB).',
        teacherPrompt: 'Bagaimanakah kita memecahkan 12 kepada faktor perdananya?',
        studentSummary:
          'Dengan pokok faktor, setiap nombor komposit boleh dipecahkan kepada hasil darab nombor perdana yang unik!',
        definitionTitle: 'Faktor Perdana & FSTB',
        definitionText:
          'Faktor perdana ialah faktor bagi sesuatu nombor yang juga merupakan nombor perdana ($2, 3, 5, 7, 11, \\dots$).',
        definitionBoxes: [
          { label: 'Pokok Faktor 12', example: '12 = 2 × 2 × 3', tone: 'emerald' },
          { label: 'FSTB', example: 'Faktor sepunya terbesar', tone: 'blue' },
          { label: 'GSTK', example: 'Gandaan sepunya terkecil', tone: 'amber' },
        ],
        realLifeScenarios: [
          {
            badge: 'Bungkusan Hadiah',
            title: 'Pembahagian Sama Rata',
            caption: 'Membahagikan 24 buku dan 36 pen ke dalam bilangan pek maksimum yang sama banyak menggunakan FSTB.',
            mathTag: 'FSTB(24, 36) = 12',
            tone: 'emerald',
          },
          {
            badge: 'Jadual Bas',
            title: 'Waktu Bertemu Semula',
            caption: 'Bas A bertolak setiap 12 minit dan Bas B setiap 18 minit. Kedua-duanya serentak semula selepas GSTK minit.',
            mathTag: 'GSTK(12, 18) = 36',
            tone: 'sky',
          },
          {
            badge: 'Jubin Lantai',
            title: 'Saiz Jubin Terbesar',
            caption: 'Mencari sisi jubin segi empat sama terbesar untuk lantai $240\\text{ cm} \\times 180\\text{ cm}$.',
            mathTag: 'FSTB = 60 cm',
            tone: 'amber',
          },
        ],
        concepts: [
          {
            title: 'Pemfaktoran Perdana',
            explanation: 'Setiap nombor bulat lebih besar daripada $1$ dapat ditulis secara unik sebagai hasil darab nombor perdana.',
            formula: '36 = 2^2 \\times 3^2, \\quad 24 = 2^3 \\times 3',
          },
          {
            title: 'Hubungan FSTB dan GSTK',
            explanation: 'Bagi dua nombor positif $a$ dan $b$, hasil darab FSTB dan GSTK menyamai hasil darab kedua-dua nombor itu.',
            formula: '\\text{FSTB}(a,b) \\times \\text{GSTK}(a,b) = a \\times b',
          },
        ],
        workedExample: {
          title: 'Menentukan FSTB dan GSTK bagi 24 dan 36',
          problem: 'Cari FSTB dan GSTK bagi $24$ dan $36$ menggunakan kaedah pemfaktoran perdana.',
          steps: [
            {
              label: 'Langkah 1: Tulis pemfaktoran perdana setiap nombor',
              math: '24 = 2 \\times 2 \\times 2 \\times 3, \\quad 36 = 2 \\times 2 \\times 3 \\times 3',
              explanation: 'Bahagikan berulang kali dengan nombor perdana terkecil ($2, 3, \\dots$).',
            },
            {
              label: 'Langkah 2: Ambil faktor sepunya untuk FSTB',
              math: '\\text{FSTB} = 2 \\times 2 \\times 3 = 12',
              explanation: 'Pilih kuasa terendah bagi setiap faktor perdana yang dikongsi.',
            },
            {
              label: 'Langkah 3: Ambil kuasa tertinggi semua faktor untuk GSTK',
              math: '\\text{GSTK} = 2^3 \\times 3^2 = 8 \\times 9 = 72',
              explanation: 'Semakan: $12 \\times 72 = 864 = 24 \\times 36$.',
            },
          ],
          finalAnswer: '\\text{FSTB} = 12, \\quad \\text{GSTK} = 72',
        },
        applications: [
          {
            context: 'Lampu Isyarat',
            scenario: 'Dua lampu berkelip setiap 8 saat dan 12 saat. Kedua-duanya menyala serentak pada jam 8:00 pagi.',
            question: 'Selepas berapa saat kedua-duanya akan menyala serentak lagi?',
            answer: '24 saat',
            explanation: '$\\text{GSTK}(8, 12) = 24$ saat.',
          },
        ],
        visualTakeaways: [
          'Nombor perdana hanya boleh dibahagi tepat dengan $1$ dan dirinya sendiri ($2$ ialah satu-satunya nombor perdana genap).',
          'Gunakan FSTB untuk masalah pembahagian sama rata terbesar; gunakan GSTK untuk peristiwa berulang yang bertemu serentak.',
        ],
      },
    ],
  },
  {
    id: 'bab-3',
    babNumber: 3,
    title: 'Kuasa dan Punca Kuasa',
    shortDesc: 'Kuasa dua sempurna, punca kuasa dua, kuasa tiga dan punca kuasa tiga.',
    cardBg: 'from-violet-200 to-purple-100',
    accentBg: 'bg-violet-500',
    simKind: 'powers',
    subtopics: [
      {
        code: '3.1',
        title: 'Kuasa Dua, Kuasa Tiga & Punca',
        summary: 'Memahami kaitan geometri luas segi empat sama dengan kuasa dua serta isi padu kubus dengan kuasa tiga.',
        teacherPrompt: 'Mengapakah $5^2$ dipanggil lima kuasa dua dan $\\sqrt[3]{27} = 3$?',
        studentSummary:
          'Kuasa dua ialah luas segi empat sama sisi $n$, manakala kuasa tiga ialah isi padu kubus bersisi $n$!',
        definitionTitle: 'Kuasa & Punca Songsang',
        definitionText:
          'Punca kuasa dua ($\\sqrt{\\phantom{x}}$) ialah operasi songsang kepada kuasa dua, dan punca kuasa tiga ($\\sqrt[3]{\\phantom{x}}$) ialah songsangan kuasa tiga.',
        definitionBoxes: [
          { label: 'Kuasa Dua', example: '5² = 5 × 5 = 25', tone: 'purple' },
          { label: 'Punca Kuasa Dua', example: '√25 = 5', tone: 'blue' },
          { label: 'Punca Kuasa Tiga', example: '∛27 = 3', tone: 'amber' },
        ],
        realLifeScenarios: [
          {
            badge: 'Luas Taman',
            title: 'Segi Empat Sama',
            caption: 'Sebuah tapak segi empat sama bersisi $5\\text{ m}$ mempunyai luas $5^2 = 25\\text{ m}^2$.',
            mathTag: '5² = 25 m²',
            tone: 'purple',
          },
          {
            badge: 'Kiub Rubik',
            title: 'Isi Padu Kubus',
            caption: 'Kiub $3 \\times 3 \\times 3$ mengandungi $3^3 = 27$ kubus kecil. Maka $\\sqrt[3]{27} = 3$.',
            mathTag: '∛27 = 3',
            tone: 'amber',
          },
          {
            badge: 'Tangki Air',
            title: 'Mencari Panjang Sisi',
            caption: 'Tangki kubus berkapasiti $64\\text{ m}^3$ mempunyai panjang sisi $\\sqrt[3]{64} = 4\\text{ m}$.',
            mathTag: '∛64 = 4 m',
            tone: 'sky',
          },
        ],
        concepts: [
          {
            title: 'Hubungan Kuasa dan Punca',
            explanation: 'Bagi nombor bukan negatif $a$, kuasa dua dan punca kuasa dua saling menyongsang.',
            formula: '(\\sqrt{a})^2 = a, \\quad \\sqrt[3]{b^3} = b',
          },
        ],
        workedExample: {
          title: 'Menilai Ungkapan Kuasa dan Punca',
          problem: 'Nilaikan $\\sqrt{49} + (-3)^2 - \\sqrt[3]{-64}$.',
          steps: [
            {
              label: 'Langkah 1: Hitung setiap sebutan kuasa dan punca',
              math: '\\sqrt{49} = 7, \\quad (-3)^2 = 9, \\quad \\sqrt[3]{-64} = -4',
              explanation: 'Punca kuasa tiga bagi nombor negatif kekal negatif kerana $(-4)^3 = -64$.',
            },
            {
              label: 'Langkah 2: Gantikan nilai ke dalam ungkapan',
              math: '7 + 9 - (-4) = 16 + 4 = 20',
              explanation: 'Menolak $(-4)$ bersamaan menambah $4$.',
            },
          ],
          finalAnswer: '20',
        },
        applications: [
          {
            context: 'Bingkai Foto',
            scenario: 'Luas sekeping jubin segi empat sama ialah $144\\text{ cm}^2$.',
            question: 'Berapakah perimeter jubin itu?',
            answer: '$48\\text{ cm}$',
            explanation: 'Panjang sisi $= \\sqrt{144} = 12\\text{ cm}$, maka perimeter $= 4 \\times 12 = 48\\text{ cm}$.',
          },
        ],
        visualTakeaways: [
          'Hafal kuasa dua sempurna $1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144$.',
          'Hafal kuasa tiga sempurna $1, 8, 27, 64, 125, 216$.',
        ],
      },
    ],
  },
  {
    id: 'bab-4',
    babNumber: 4,
    title: 'Nisbah, Kadar dan Kadaran',
    shortDesc: 'Nisbah setara, bentuk termudah, kadar unit dan kadaran tiga kuantiti.',
    cardBg: 'from-amber-200 to-orange-100',
    accentBg: 'bg-amber-500',
    simKind: 'ratio',
    subtopics: [
      {
        code: '4.1',
        title: 'Nisbah & Kadaran',
        summary: 'Membandingkan dua atau tiga kuantiti sama unit dalam bentuk termudah dan menyelesaikan masalah kadaran.',
        teacherPrompt: 'Mengapakah nisbah $2 : 3$ setara dengan $6 : 9$?',
        studentSummary:
          'Apabila kedua-dua bahagian nisbah didarab dengan faktor yang sama ($\\times 3$), nisbah setara terhasil!',
        definitionTitle: 'Nisbah, Kadar & Kadaran',
        definitionText:
          'Nisbah membandingkan kuantiti sejenis ($a:b$), kadar membandingkan dua kuantiti berlainan unit (contoh: $\\text{km/j}$), dan kadaran menyatakan kesamaan dua nisbah.',
        definitionBoxes: [
          { label: 'Nisbah Setara', example: '2 : 3 = 6 : 9', tone: 'amber' },
          { label: 'Kadar', example: 'RM12 / 3 kg = RM4/kg', tone: 'blue' },
          { label: 'Kadaran', example: 'a/b = c/d', tone: 'emerald' },
        ],
        realLifeScenarios: [
          {
            badge: 'Resipi Sirap',
            title: 'Bancuhan Minuman',
            caption: 'Nisbah sirap kepada air $2 : 3$ bermaksud $2$ cawan sirap bagi setiap $3$ cawan air.',
            mathTag: '2 : 3 → 6 : 9',
            tone: 'amber',
          },
          {
            badge: 'Laju Kereta',
            title: 'Kadar Jarak & Masa',
            caption: 'Kereta bergerak $180\\text{ km}$ dalam $2$ jam menghasilkan kadar $90\\text{ km/j}$.',
            mathTag: '90 km/j',
            tone: 'sky',
          },
          {
            badge: 'Peta Skala',
            title: 'Kadaran Peta',
            caption: 'Skala $1 : 50\\,000$ menukar jarak pada peta kepada jarak sebenar.',
            mathTag: '1 cm : 0.5 km',
            tone: 'emerald',
          },
        ],
        concepts: [
          {
            title: 'Nisbah Setara & Kadaran',
            explanation: 'Darab atau bahagi semua bahagian nisbah dengan pemalar bukan sifar $k$ untuk memperoleh nisbah setara.',
            formula: 'a : b = ka : kb, \\quad \\frac{a}{b} = \\frac{c}{d} \\implies ad = bc',
          },
        ],
        workedExample: {
          title: 'Membahagi Wang Mengikut Nisbah',
          problem: 'RM150 dibahagikan antara Aina dan Haris mengikut nisbah $2 : 3$. Berapakah bahagian Haris?',
          steps: [
            {
              label: 'Langkah 1: Jumlahkan bahagian nisbah',
              math: '2 + 3 = 5 \\text{ bahagian}',
              explanation: 'Keseluruhan RM150 dibahagi kepada $5$ bahagian yang sama.',
            },
            {
              label: 'Langkah 2: Cari nilai 1 bahagian',
              math: '\\frac{\\text{RM}150}{5} = \\text{RM}30',
              explanation: 'Setiap satu bahagian bernilai RM30.',
            },
            {
              label: 'Langkah 3: Hitung bahagian Haris (3 bahagian)',
              math: '3 \\times \\text{RM}30 = \\text{RM}90',
              explanation: 'Aina menerima RM60 dan Haris menerima RM90 ($60 + 90 = 150$).',
            },
          ],
          finalAnswer: '\\text{RM}90',
        },
        applications: [
          {
            context: 'Membeli Buah',
            scenario: 'Harga $4\\text{ kg}$ epal ialah RM22.00.',
            question: 'Berapakah harga bagi $7\\text{ kg}$ epal yang sama?',
            answer: 'RM38.50',
            explanation: 'Kadar unit $= \\text{RM}5.50/\\text{kg}$, maka $7 \\times 5.50 = \\text{RM}38.50$.',
          },
        ],
        visualTakeaways: [
          'Sentiasa tukar kuantiti kepada unit yang sama sebelum menulis nisbah.',
          'Gunakan kaedah unitari (cari nilai $1$ bahagian) untuk menyelesaikan masalah kadaran dengan cepat.',
        ],
      },
    ],
  },
  {
    id: 'bab-5',
    babNumber: 5,
    title: 'Ungkapan Algebra',
    shortDesc: 'Pemboleh ubah, sebutan serupa, pemudahan ungkapan dan penggantian nilai.',
    cardBg: 'from-pink-200 to-rose-100',
    accentBg: 'bg-pink-500',
    simKind: 'algebra-linear',
    subtopics: [
      {
        code: '5.1',
        title: 'Pemboleh Ubah & Ungkapan Algebra',
        summary: 'Mewakilkan kuantiti tidak diketahui dengan huruf dan mempermudah ungkapan algebra.',
        teacherPrompt: 'Apakah maksud ungkapan $2x + y$ dalam kehidupan seharian?',
        studentSummary:
          'Huruf seperti $x$ dan $y$ ialah pemboleh ubah yang mewakili nilai yang boleh berubah!',
        definitionTitle: 'Ungkapan Algebra',
        definitionText:
          'Ungkapan algebra menggabungkan nombor, pemboleh ubah dan operasi aritmetik. Hanya sebutan serupa boleh ditambah atau ditolak.',
        definitionBoxes: [
          { label: 'Pemboleh Ubah', example: 'Huruf x, y, m', tone: 'pink' },
          { label: 'Pekali', example: 'Dalam 3x, pekali = 3', tone: 'purple' },
          { label: 'Sebutan Serupa', example: '2x dan 5x → 7x', tone: 'blue' },
        ],
        realLifeScenarios: [
          {
            badge: 'Kantin Sekolah',
            title: 'Jumlah Harga Makanan',
            caption: 'Membeli 2 pinggan nasi lemak ($x$) dan 1 air ($y$) berjumlah $2x + y$.',
            mathTag: '2x + y',
            tone: 'purple',
          },
          {
            badge: 'Perimeter',
            title: 'Ukuran Tanah',
            caption: 'Segi empat tepat panjang $p$ dan lebar $q$ mempunyai perimeter $2p + 2q$.',
            mathTag: '2p + 2q',
            tone: 'sky',
          },
          {
            badge: 'Ganti Nilai',
            title: 'Mengira Kos Sebenar',
            caption: 'Jika $x = 3$ dan $y = 2$, maka $2(3) + 2 = \\text{RM}8$.',
            mathTag: 'RM8',
            tone: 'emerald',
          },
        ],
        concepts: [
          {
            title: 'Mengumpul Sebutan Serupa',
            explanation: 'Gabungkan pekali bagi sebutan yang mempunyai pemboleh ubah dan kuasa yang sama.',
            formula: '4x + 3y - x + 2y = 3x + 5y',
          },
        ],
        workedExample: {
          title: 'Mempermudah Ungkapan Algebra',
          problem: 'Permudahkan $(5x - 2y) + (3x + 7y)$ dan cari nilainya apabila $x = 2, y = -1$.',
          steps: [
            {
              label: 'Langkah 1: Kumpulkan sebutan serupa',
              math: '(5x + 3x) + (-2y + 7y) = 8x + 5y',
              explanation: 'Tambah pekali $x$ bersama $x$, dan pekali $y$ bersama $y$.',
            },
            {
              label: 'Langkah 2: Gantikan nilai $x = 2$ dan $y = -1$',
              math: '8(2) + 5(-1) = 16 - 5 = 11',
              explanation: 'Gunakan kurungan semasa menggantikan nombor negatif.',
            },
          ],
          finalAnswer: '8x + 5y = 11',
        },
        applications: [
          {
            context: 'Tiket Muzium',
            scenario: 'Tiket dewasa berharga RM$a$ dan kanak-kanak RM$b$. Keluarga En. Kamal membeli 2 tiket dewasa dan 3 kanak-kanak.',
            question: 'Tulis ungkapan jumlah bayaran dan nilainya jika $a=10, b=4$.',
            answer: '$2a + 3b = \\text{RM}32$',
            explanation: '$2(10) + 3(4) = 20 + 12 = \\text{RM}32$.',
          },
        ],
        visualTakeaways: [
          'Sebutan serupa mempunyai huruf dan kuasa yang tepat sama (contoh: $4ab$ dan $-2ba$).',
          'Jangan sekali-kali menggabungkan sebutan tak serupa seperti $2x + 3y$.',
        ],
      },
    ],
  },
  {
    id: 'bab-6',
    babNumber: 6,
    title: 'Persamaan Linear',
    shortDesc: 'Menyelesaikan persamaan linear satu pemboleh ubah dan persamaan serentak.',
    cardBg: 'from-sky-200 to-blue-100',
    accentBg: 'bg-blue-500',
    simKind: 'algebra-linear',
    subtopics: [
      {
        code: '6.1',
        title: 'Persamaan Linear dalam Satu Pemboleh Ubah',
        summary: 'Konsep keseimbangan neraca untuk mencari nilai pemboleh ubah yang memenuhi persamaan.',
        teacherPrompt: 'Jika $x + 2 = 5$, bagaimanakah kita mengekalkan keseimbangan kedua-dua belah?',
        studentSummary:
          'Apa sahaja operasi yang dilakukan di sebelah kiri mesti dilakukan sama rata di sebelah kanan!',
        definitionTitle: 'Persamaan Linear',
        definitionText:
          'Persamaan linear mempunyai kuasa tertinggi pemboleh ubah sama dengan $1$ dan dihubungkan oleh tanda sama dengan ($=$).',
        definitionBoxes: [
          { label: 'Bentuk Am', example: 'ax + b = c', tone: 'blue' },
          { label: 'Konsep Neraca', example: 'Kiri = Kanan', tone: 'emerald' },
          { label: 'Penyelesaian', example: 'x + 2 = 5 → x = 3', tone: 'purple' },
        ],
        realLifeScenarios: [
          {
            badge: 'Neraca Seimbang',
            title: 'Mencari Jisim Kotak',
            caption: 'Kotak $x$ bersama pemberat $2\\text{ kg}$ seimbang dengan $5\\text{ kg}$. Jadi $x = 3\\text{ kg}$.',
            mathTag: 'x + 2 = 5',
            tone: 'sky',
          },
          {
            badge: 'Tabung Simpanan',
            title: 'Sasaran Simpanan',
            caption: 'Simpan RM5 sehari ditambah RM20 sedia ada untuk mencapai RM70: $5d + 20 = 70$.',
            mathTag: 'd = 10 hari',
            tone: 'emerald',
          },
          {
            badge: 'Graf Garis Lurus',
            title: 'Dua Pemboleh Ubah',
            caption: 'Persamaan $y = mx + c$ membentuk garis lurus pada satah Cartes.',
            mathTag: 'y = 2x + 1',
            tone: 'purple',
          },
        ],
        concepts: [
          {
            title: 'Kaedah Pengimbangan (Pematahbalikan)',
            explanation: 'Asingkan pemboleh ubah menggunakan operasi songsang pada kedua-dua belah persamaan.',
            formula: 'ax + b = c \\implies x = \\frac{c - b}{a}',
          },
        ],
        workedExample: {
          title: 'Menyelesaikan Persamaan Linear',
          problem: 'Selesaikan persamaan $3x - 4 = 11$.',
          steps: [
            {
              label: 'Langkah 1: Tambah 4 pada kedua-dua belah',
              math: '3x - 4 + 4 = 11 + 4 \\implies 3x = 15',
              explanation: 'Menghapuskan $-4$ di sebelah kiri.',
            },
            {
              label: 'Langkah 2: Bahagi kedua-dua belah dengan 3',
              math: 'x = \\frac{15}{3} = 5',
              explanation: 'Semakan: $3(5) - 4 = 15 - 4 = 11$ (Betul).',
            },
          ],
          finalAnswer: 'x = 5',
        },
        applications: [
          {
            context: 'Umur Adik-Beradik',
            scenario: 'Umur Farah ialah $4$ tahun lebih tua daripada adiknya. Jumlah umur mereka ialah $28$ tahun.',
            question: 'Berapakah umur adik Farah?',
            answer: '12 tahun',
            explanation: '$x + (x + 4) = 28 \\implies 2x = 24 \\implies x = 12$.',
          },
        ],
        visualTakeaways: [
          'Sentiasa semak jawapan dengan menggantikan semula nilai $x$ ke dalam persamaan asal.',
          'Dalam sistem serentak dua pemboleh ubah, titik persilangan dua garis lurus ialah penyelesaiannya.',
        ],
      },
    ],
  },
  {
    id: 'bab-7',
    babNumber: 7,
    title: 'Ketaksamaan Linear',
    shortDesc: 'Simbol ketaksamaan, perwakilan pada garis nombor dan hukum pembalikan tanda.',
    cardBg: 'from-rose-200 to-pink-100',
    accentBg: 'bg-rose-500',
    simKind: 'inequality',
    subtopics: [
      {
        code: '7.1',
        title: 'Ketaksamaan Linear Satu Pemboleh Ubah',
        summary: 'Membandingkan nilai menggunakan simbol $<, >, \\le, \\ge$ dan menyelesaikan ketaksamaan pada garis nombor.',
        teacherPrompt: 'Apakah perbezaan antara bulatan kosong ($\\circ$) dengan bulatan penuh ($\\bullet$) pada garis nombor?',
        studentSummary:
          'Bulatan penuh termasuk nilai sempadan ($\\le, \\ge$), manakala bulatan kosong tidak termasuk nilai itu ($<, >$)!',
        definitionTitle: 'Hukum Pembalikan Ketaksamaan',
        definitionText:
          'Apabila kedua-dua belah ketaksamaan didarab atau dibahagi dengan nombor NEGATIF, arah simbol ketaksamaan mesti diterbalikkan.',
        definitionBoxes: [
          { label: 'Bulatan Penuh ●', example: 'x ≥ 3 atau x ≤ 3', tone: 'pink' },
          { label: 'Bulatan Kosong ○', example: 'x > 3 atau x < 3', tone: 'blue' },
          { label: 'Darab/Bahagi Negatif', example: '−2x < 6 → x > −3', tone: 'amber' },
        ],
        realLifeScenarios: [
          {
            badge: 'Had Laju',
            title: 'Lebuh Raya Malaysia',
            caption: 'Had laju maksimum $110\\text{ km/j}$ ditulis sebagai $v \\le 110$.',
            mathTag: 'v ≤ 110',
            tone: 'sky',
          },
          {
            badge: 'Taman Tema',
            title: 'Had Ketinggian',
            caption: 'Ketinggian minimum $120\\text{ cm}$ untuk menaiki roller coaster: $h \\ge 120$.',
            mathTag: 'h ≥ 120',
            tone: 'amber',
          },
          {
            badge: 'Had Muatan Lif',
            title: 'Keselamatan Penumpang',
            caption: 'Jumlah jisim penumpang tidak melebihi $600\\text{ kg}$: $m \\le 600$.',
            mathTag: 'm ≤ 600',
            tone: 'emerald',
          },
        ],
        concepts: [
          {
            title: 'Sifat Pembalikan Tanda',
            explanation: 'Mendarab atau membahagi dengan $k < 0$ menukar $>$ kepada $<$ dan $\\ge$ kepada $\\le$.',
            formula: '-ax \\le b \\iff x \\ge -\\frac{b}{a} \\quad (a > 0)',
          },
        ],
        workedExample: {
          title: 'Menyelesaikan Ketaksamaan dengan Pekali Negatif',
          problem: 'Selesaikan ketaksamaan $5 - 2x \\le 11$.',
          steps: [
            {
              label: 'Langkah 1: Tolak 5 daripada kedua-dua belah',
              math: '-2x \\le 6',
              explanation: 'Operasi tolak mengekalkan arah tanda $\\le$.',
            },
            {
              label: 'Langkah 2: Bahagi dengan −2 dan terbalikkan tanda',
              math: 'x \\ge -3',
              explanation: 'Membahagi dengan nombor negatif membalikkan $\\le$ menjadi $\\ge$.',
            },
          ],
          finalAnswer: 'x \\ge -3',
        },
        applications: [
          {
            context: 'Bajet Buku',
            scenario: 'Hafiz mempunyai RM50. Sebuah buku latihan berharga RM6.',
            question: 'Berapakah bilangan maksimum buku yang boleh dibeli Hafiz?',
            answer: '8 buah buku',
            explanation: '$6n \\le 50 \\implies n \\le 8.33$, maka maksimum $8$ buah buku.',
          },
        ],
        visualTakeaways: [
          'Sentiasa berwaspada apabila membahagi dengan nombor negatif — balikkan tanda ketaksamaan!',
          'Gunakan anak panah ke kanan untuk $>$ atau $\\ge$, dan ke kiri untuk $<$ atau $\\le$.',
        ],
      },
    ],
  },
  {
    id: 'bab-8',
    babNumber: 8,
    title: 'Garis dan Sudut',
    shortDesc: 'Sudut pelengkap, penggenap, konjugat, sudut bertentang bucu dan garis selari.',
    cardBg: 'from-lime-200 to-emerald-100',
    accentBg: 'bg-green-500',
    simKind: 'angles',
    subtopics: [
      {
        code: '8.1',
        title: 'Jenis Sudut & Garis Selari',
        summary: 'Mengenal hubungan sudut pelengkap ($90^{\\circ}$), sudut penggenap ($180^{\\circ}$) dan sudut pada garis selari.',
        teacherPrompt: 'Bagaimanakah kita mengenal pasti sudut sepadan dan sudut selang-seli?',
        studentSummary:
          'Pada garis selari yang dipotong garis rentas lintang, sudut sepadan (bentuk F) dan sudut selang-seli (bentuk Z) sentiasa sama besar!',
        definitionTitle: 'Hubungan Sudut',
        definitionText:
          'Sudut dikelaskan mengikut jumlah darjahnya: pelengkap ($90^{\\circ}$), penggenap ($180^{\\circ}$), dan konjugat ($360^{\\circ}$).',
        definitionBoxes: [
          { label: 'Pelengkap', example: 'a + b = 90°', tone: 'emerald' },
          { label: 'Penggenap', example: 'a + b = 180°', tone: 'blue' },
          { label: 'Konjugat', example: 'a + b = 360°', tone: 'purple' },
        ],
        realLifeScenarios: [
          {
            badge: 'Landasan Kereta Api',
            title: 'Garis Selari',
            caption: 'Dua rel kereta api sentiasa mengekalkan jarak tetap dan tidak pernah bersilang.',
            mathTag: 'AB ∥ CD',
            tone: 'emerald',
          },
          {
            badge: 'Gunting',
            title: 'Sudut Bertentang Bucu',
            caption: 'Bilah gunting yang bersilang membentuk sudut bertentang bucu yang sama besar.',
            mathTag: '∠a = ∠b',
            tone: 'sky',
          },
          {
            badge: 'Bumbung Rumah',
            title: 'Sudut Garis Lurus',
            caption: 'Sudut pada satu garis lurus sentiasa berjumlah $180^{\\circ}$.',
            mathTag: '180°',
            tone: 'amber',
          },
        ],
        concepts: [
          {
            title: 'Sudut Garis Selari & Rentas Lintang',
            explanation: 'Sudut sepadan sama besar, sudut selang-seli sama besar, dan hasil tambah sudut pedalaman ialah $180^{\\circ}$.',
            formula: '\\angle \\text{sepadan}: a = b, \\quad \\angle \\text{pedalaman}: c + d = 180^{\\circ}',
          },
        ],
        workedExample: {
          title: 'Mencari Sudut pada Garis Lurus',
          problem: 'Dua sudut pada satu garis lurus ialah $3x^{\\circ}$ dan $60^{\\circ}$. Cari nilai $x$.',
          steps: [
            {
              label: 'Langkah 1: Bentuk persamaan sudut penggenap',
              math: '3x + 60 = 180',
              explanation: 'Hasil tambah sudut pada garis lurus ialah $180^{\\circ}$.',
            },
            {
              label: 'Langkah 2: Selesaikan bagi x',
              math: '3x = 120 \\implies x = 40',
              explanation: 'Maka sudut tersebut ialah $3(40^{\\circ}) = 120^{\\circ}$.',
            },
          ],
          finalAnswer: 'x = 40',
        },
        applications: [
          {
            context: 'Tangga Dinding',
            scenario: 'Tangga membentuk sudut $65^{\\circ}$ dengan lantai mengufuk.',
            question: 'Berapakah sudut pelengkapnya dengan dinding menegak?',
            answer: '$25^{\\circ}$',
            explanation: '$90^{\\circ} - 65^{\\circ} = 25^{\\circ}$.',
          },
        ],
        visualTakeaways: [
          'Ingat huruf F (Sepadan sama), huruf Z (Selang-seli sama), dan huruf U/C (Pedalaman berjumlah $180^{\\circ}$).',
        ],
      },
    ],
  },
  {
    id: 'bab-9',
    babNumber: 9,
    title: 'Poligon Asas',
    shortDesc: 'Sifat segi tiga, sisi empat, sudut pedalaman dan sudut peluaran poligon.',
    cardBg: 'from-purple-200 to-fuchsia-100',
    accentBg: 'bg-purple-500',
    simKind: 'angles',
    subtopics: [
      {
        code: '9.1',
        title: 'Poligon, Segi Tiga & Sisi Empat',
        summary: 'Mengenal bilangan sisi, bucu, pepenjuru serta hasil tambah sudut pedalaman segi tiga dan sisi empat.',
        teacherPrompt: 'Berapakah jumlah sudut pedalaman bagi segi tiga dan sisi empat?',
        studentSummary:
          'Jumlah sudut pedalaman segi tiga ialah $180^{\\circ}$, manakala setiap sisi empat ialah $360^{\\circ}$!',
        definitionTitle: 'Sifat Poligon Asas',
        definitionText:
          'Poligon ialah bentuk tertutup 2D yang dibina daripada 3 atau lebih garis lurus. Bilangan pepenjuru bagi poligon $n$ sisi ialah $\\frac{n(n-3)}{2}$.',
        definitionBoxes: [
          { label: 'Segi Tiga (n=3)', example: 'Jumlah sudut = 180°', tone: 'blue' },
          { label: 'Sisi Empat (n=4)', example: 'Jumlah sudut = 360°', tone: 'purple' },
          { label: 'Pentagon (n=5)', example: 'Jumlah sudut = 540°', tone: 'pink' },
        ],
        realLifeScenarios: [
          {
            badge: 'Papan Tanda',
            title: 'Bentuk Poligon Jalan Raya',
            caption: 'Tanda amaran berbentuk segi tiga, tanda berhenti berbentuk oktagon 8 sisi.',
            mathTag: 'n = 3, 8',
            tone: 'purple',
          },
          {
            badge: 'Sarang Lebah',
            title: 'Heksagon Sekata',
            caption: 'Heksagon sekata mempunyai 6 sisi sama panjang dan sudut pedalaman $120^{\\circ}$.',
            mathTag: '6 sisi',
            tone: 'amber',
          },
          {
            badge: 'Kekuda Jambatan',
            title: 'Kestabilan Segi Tiga',
            caption: 'Struktur segi tiga digunakan pada jambatan kerana bentuknya tidak mudah berubah.',
            mathTag: '180°',
            tone: 'sky',
          },
        ],
        concepts: [
          {
            title: 'Rumus Sudut Poligon',
            explanation: 'Hasil tambah sudut pedalaman poligon $n$ sisi ialah $(n-2) \\times 180^{\\circ}$.',
            formula: '\\text{Jumlah Sudut Pedalaman} = (n - 2) \\times 180^{\\circ}',
          },
        ],
        workedExample: {
          title: 'Mencari Sudut Segi Tiga Sama Kaki',
          problem: 'Dalam segi tiga sama kaki, sudut puncaknya ialah $40^{\\circ}$. Cari nilai setiap sudut tapak.',
          steps: [
            {
              label: 'Langkah 1: Tolak sudut puncak daripada 180°',
              math: '180^{\\circ} - 40^{\\circ} = 140^{\\circ}',
              explanation: 'Baki $140^{\\circ}$ dikongsi sama rata oleh kedua-dua sudut tapak.',
            },
            {
              label: 'Langkah 2: Bahagi dengan 2',
              math: '\\frac{140^{\\circ}}{2} = 70^{\\circ}',
              explanation: 'Kedua-dua sudut tapak masing-masing ialah $70^{\\circ}$.',
            },
          ],
          finalAnswer: '70^{\\circ}',
        },
        applications: [
          {
            context: 'Reka Bentuk Jubin',
            scenario: 'Sebuah pentagon mempunyai empat sudut $100^{\\circ}, 110^{\\circ}, 120^{\\circ}, 105^{\\circ}$.',
            question: 'Berapakah nilai sudut kelima?',
            answer: '$105^{\\circ}$',
            explanation: 'Jumlah sudut pentagon $= (5-2)\\times 180^{\\circ} = 540^{\\circ}$. Sudut kelima $= 540^{\\circ} - 435^{\\circ} = 105^{\\circ}$.',
          },
        ],
        visualTakeaways: [
          'Sudut peluaran segi tiga menyamai hasil tambah dua sudut pedalaman bertentangan.',
          'Hasil tambah semua sudut peluaran mana-mana poligon sentiasa $360^{\\circ}$.',
        ],
      },
    ],
  },
  {
    id: 'bab-10',
    babNumber: 10,
    title: 'Perimeter dan Luas',
    shortDesc: 'Mengira perimeter dan luas segi tiga, segi empat selari, lelayang serta trapezium.',
    cardBg: 'from-yellow-200 to-amber-100',
    accentBg: 'bg-yellow-500',
    simKind: 'area-perimeter',
    subtopics: [
      {
        code: '10.1',
        title: 'Perimeter & Luas Bentuk 2D',
        summary: 'Membezakan perimeter (ukur lilit) daripada luas permukaan dan mengaplikasi rumus bagi trapezium serta segi empat selari.',
        teacherPrompt: 'Bagaimanakah kita mencari luas trapezium menggunakan dua sisi selarinya?',
        studentSummary:
          'Puratakan kedua-dua sisi selari $(a + b)/2$, kemudian darab dengan tinggi tegak $t$!',
        definitionTitle: 'Rumus Perimeter & Luas',
        definitionText:
          'Perimeter ialah jumlah panjang semua sisi luar. Luas ialah ukuran ruang permukaan di dalam sempadan bentuk 2D.',
        definitionBoxes: [
          { label: 'Segi Empat Tepat', example: 'P = 2(l+w) · L = l×w', tone: 'amber' },
          { label: 'Segi Tiga', example: 'L = ½ × tapak × tinggi', tone: 'blue' },
          { label: 'Trapezium', example: 'L = ½(a + b) × t', tone: 'emerald' },
        ],
        realLifeScenarios: [
          {
            badge: 'Pagar Kebun',
            title: 'Mengukur Perimeter',
            caption: 'Panjang pagar yang diperlukan mengelilingi kebun $8\\text{ m} \\times 5\\text{ m}$ ialah $26\\text{ m}$.',
            mathTag: 'P = 26 m',
            tone: 'amber',
          },
          {
            badge: 'Permaidani',
            title: 'Mengukur Luas',
            caption: 'Luas bilik $8\\text{ m} \\times 5\\text{ m}$ memerlukan $40\\text{ m}^2$ permaidani.',
            mathTag: 'L = 40 m²',
            tone: 'sky',
          },
          {
            badge: 'Layang-Layang',
            title: 'Luas Lelayang',
            caption: 'Luas wau atau lelayang ialah $\\frac{1}{2} \\times d_1 \\times d_2$ menggunakan dua pepenjuru.',
            mathTag: '½ × d₁ × d₂',
            tone: 'emerald',
          },
        ],
        concepts: [
          {
            title: 'Rumus Luas Utama',
            explanation: 'Pastikan tinggi $t$ sentiasa berserenjang ($90^{\\circ}$) dengan tapak.',
            formula: 'L_{\\triangle} = \\frac{1}{2}bt, \\quad L_{\\text{trapezium}} = \\frac{1}{2}(a+b)t',
          },
        ],
        workedExample: {
          title: 'Mengira Luas Trapezium',
          problem: 'Sebuah trapezium mempunyai dua sisi selari $8\\text{ cm}$ dan $14\\text{ cm}$ dengan tinggi tegak $6\\text{ cm}$. Cari luasnya.',
          steps: [
            {
              label: 'Langkah 1: Jumlahkan kedua-dua sisi selari',
              math: 'a + b = 8 + 14 = 22\\text{ cm}',
              explanation: 'Kenal pasti sisi selari $a$ dan $b$.',
            },
            {
              label: 'Langkah 2: Gantikan ke dalam rumus trapezium',
              math: 'L = \\frac{1}{2}(22)(6) = 11 \\times 6 = 66\\text{ cm}^2',
              explanation: 'Unit luas ditulis dalam sentimeter persegi ($\\text{cm}^2$).',
            },
          ],
          finalAnswer: '66\\text{ cm}^2',
        },
        applications: [
          {
            context: 'Mengecat Dinding',
            scenario: 'Dinding berukuran $6\\text{ m} \\times 3\\text{ m}$ mempunyai tingkap segi empat $2\\text{ m} \\times 1.5\\text{ m}$.',
            question: 'Berapakah luas bahagian dinding yang perlu dicat?',
            answer: '$15\\text{ m}^2$',
            explanation: 'Luas dicat $= (6 \\times 3) - (2 \\times 1.5) = 18 - 3 = 15\\text{ m}^2$.',
          },
        ],
        visualTakeaways: [
          'Perimeter menggunakan unit panjang ($\\text{cm}, \\text{m}$), manakala luas menggunakan unit persegi ($\\text{cm}^2, \\text{m}^2$).',
        ],
      },
    ],
  },
  {
    id: 'bab-11',
    babNumber: 11,
    title: 'Pengenalan Set',
    shortDesc: 'Tatatanda set, bilangan unsur, gambar rajah Venn, set semesta, pelengkap dan subset.',
    cardBg: 'from-violet-200 to-indigo-100',
    accentBg: 'bg-indigo-500',
    simKind: 'venn',
    subtopics: [
      {
        code: '11.1',
        title: 'Set & Gambar Rajah Venn',
        summary: 'Mengelaskan objek ke dalam set, menulis tatatanda set dan mentafsir gambar rajah Venn.',
        teacherPrompt: 'Apakah maksud simbol $\\in$, $\\subset$ dan $A\'$ dalam teori set?',
        studentSummary:
          '$\\in$ bermaksud ahli set, $\\subset$ bermaksud subset, dan $A\'$ ialah semua unsur di luar set $A$!',
        definitionTitle: 'Pengenalan Set',
        definitionText:
          'Set ialah himpunan objek yang mempunyai ciri sepunya tertentu, ditulis dalam kurungan dakap $\\{\\dots\\}$ dengan huruf besar.',
        definitionBoxes: [
          { label: 'Unsur ∈', example: '2 ∈ {2, 4, 6}', tone: 'purple' },
          { label: 'Subset ⊂', example: '{2, 4} ⊂ {2, 4, 6}', tone: 'blue' },
          { label: 'Pelengkap A′', example: 'Unsur dalam ξ bukan A', tone: 'pink' },
        ],
        realLifeScenarios: [
          {
            badge: 'Kelab Sekolah',
            title: 'Gambar Rajah Venn',
            caption: 'Murid yang menyertai Kelab Robotik ($A$) dan Kelab Catur ($B$) boleh bertindih di tengah.',
            mathTag: 'A ∩ B',
            tone: 'purple',
          },
          {
            badge: 'Set Kosong',
            title: 'Tiada Unsur',
            caption: 'Set bulan yang mempunyai 32 hari ialah set kosong $\\emptyset$ atau $\\{\\}$.',
            mathTag: 'n(∅) = 0',
            tone: 'sky',
          },
          {
            badge: 'Set Semesta',
            title: 'Semua Murid Kelas',
            caption: 'Set semesta $\\xi$ merangkumi semua unsur yang dibincangkan dalam satu kajian.',
            mathTag: 'ξ',
            tone: 'emerald',
          },
        ],
        concepts: [
          {
            title: 'Bilangan Unsur & Pelengkap',
            explanation: 'Jumlah unsur dalam set $A$ dan pelengkapnya $A\'$ sentiasa menyamai bilangan unsur set semesta $\\xi$.',
            formula: 'n(A) + n(A\') = n(\\xi)',
          },
        ],
        workedExample: {
          title: 'Menentukan Pelengkap Set',
          problem: 'Diberi $\\xi = \\{1, 2, 3, 4, 5, 6, 7, 8\\}$ dan $A = \\{\\text{nombor genap}\\}$. Senaraikan $A\'$ dan cari $n(A\')$.',
          steps: [
            {
              label: 'Langkah 1: Senaraikan unsur set A',
              math: 'A = \\{2, 4, 6, 8\\}',
              explanation: 'Pilih nombor genap yang berada dalam set semesta $\\xi$.',
            },
            {
              label: 'Langkah 2: Senaraikan unsur selebihnya bagi pelengkap A′',
              math: 'A\' = \\{1, 3, 5, 7\\} \\implies n(A\') = 4',
              explanation: 'Semua unsur dalam $\\xi$ yang bukan ahli $A$.',
            },
          ],
          finalAnswer: 'A\' = \\{1, 3, 5, 7\\}, \\; n(A\') = 4',
        },
        applications: [
          {
            context: 'Kaji Selidik Sukan',
            scenario: 'Daripada 30 murid, 18 suka bola sepak, 15 suka badminton, dan 7 suka kedua-duanya.',
            question: 'Berapa orang murid yang suka bola sepak sahaja?',
            answer: '11 orang murid',
            explanation: '$18 - 7 = 11$ orang murid.',
          },
        ],
        visualTakeaways: [
          'Unsur yang sama dalam satu set hanya perlu disenaraikan sekali sahaja.',
          'Set kosong $\\emptyset$ ialah subset kepada setiap set.',
        ],
      },
    ],
  },
  {
    id: 'bab-12',
    babNumber: 12,
    title: 'Pengendalian Data',
    shortDesc: 'Jadual kekerapan, carta palang, carta pai, graf garis dan plot titik.',
    cardBg: 'from-cyan-200 to-sky-100',
    accentBg: 'bg-cyan-500',
    simKind: 'data-bar',
    subtopics: [
      {
        code: '12.1',
        title: 'Perwakilan & Tafsiran Data',
        summary: 'Memilih perwakilan data yang sesuai (carta palang, carta pai, graf garis) dan membuat kesimpulan tepat.',
        teacherPrompt: 'Bilakah carta palang lebih sesuai digunakan berbanding graf garis?',
        studentSummary:
          'Carta palang sesuai untuk membandingkan kategori, manakala graf garis menunjukkan perubahan mengikut masa!',
        definitionTitle: 'Perwakilan Data',
        definitionText:
          'Data disusun dalam jadual kekerapan terlebih dahulu sebelum diwakilkan secara visual agar corak mudah ditafsir.',
        definitionBoxes: [
          { label: 'Carta Palang', example: 'Bandingkan kategori', tone: 'blue' },
          { label: 'Carta Pai', example: 'Sudut sektor = (f/N)×360°', tone: 'amber' },
          { label: 'Graf Garis', example: 'Trend mengikut masa', tone: 'emerald' },
        ],
        realLifeScenarios: [
          {
            badge: 'Kajian Kantin',
            title: 'Makanan Kegemaran',
            caption: 'Carta palang membandingkan bilangan murid yang memilih setiap jenis menu.',
            mathTag: 'Kekerapan tertinggi',
            tone: 'sky',
          },
          {
            badge: 'Perbelanjaan',
            title: 'Sudut Carta Pai',
            caption: 'Jika $25\\%$ wang digunakan untuk buku, sudut sektornya ialah $0.25 \\times 360^{\\circ} = 90^{\\circ}$.',
            mathTag: '90°',
            tone: 'amber',
          },
          {
            badge: 'Suhu Mingguan',
            title: 'Graf Garis',
            caption: 'Menjejak kenaikan dan penurunan suhu harian dari Isnin hingga Ahad.',
            mathTag: 'Trend masa',
            tone: 'emerald',
          },
        ],
        concepts: [
          {
            title: 'Rumus Sudut Sektor Carta Pai',
            explanation: 'Setiap kategori menduduki pecahan daripada bulatan penuh $360^{\\circ}$.',
            formula: '\\text{Sudut Sektor} = \\frac{\\text{Kekerapan}}{\\text{Jumlah Kekerapan}} \\times 360^{\\circ}',
          },
        ],
        workedExample: {
          title: 'Mengira Sudut Sektor Carta Pai',
          problem: 'Daripada 40 murid, 10 orang datang ke sekolah dengan basikal. Hitung sudut sektor bagi basikal.',
          steps: [
            {
              label: 'Langkah 1: Bentuk pecahan kekerapan',
              math: '\\frac{10}{40} = \\frac{1}{4}',
              explanation: 'Suku daripada jumlah murid menaiki basikal.',
            },
            {
              label: 'Langkah 2: Darab dengan 360°',
              math: '\\frac{1}{4} \\times 360^{\\circ} = 90^{\\circ}',
              explanation: 'Sektor basikal melingkupi sudut tepat $90^{\\circ}$.',
            },
          ],
          finalAnswer: '90^{\\circ}',
        },
        applications: [
          {
            context: 'Ujian Matematik',
            scenario: 'Markah 5 murid ialah 72, 85, 90, 78, dan 85.',
            question: 'Apakah nilai mod dan purata markah tersebut?',
            answer: 'Mod = 85, Purata = 82',
            explanation: '85 muncul paling kerap (2 kali); purata $= (72+85+90+78+85)/5 = 410/5 = 82$.',
          },
        ],
        visualTakeaways: [
          'Sentiasa semak skala paksi-y supaya carta tidak mengelirukan pembaca.',
          'Jumlah semua sudut sektor dalam carta pai mesti tepat $360^{\\circ}$.',
        ],
      },
    ],
  },
  {
    id: 'bab-13',
    babNumber: 13,
    title: 'Teorem Pythagoras',
    shortDesc: 'Hubungan hipotenus segi tiga bersudut tegak c² = a² + b² dan akasnya.',
    cardBg: 'from-fuchsia-200 to-purple-100',
    accentBg: 'bg-fuchsia-600',
    simKind: 'pythagoras',
    subtopics: [
      {
        code: '13.1',
        title: 'Teorem Pythagoras & Akasnya',
        summary: 'Mengenal pasti hipotenus dan mengira sisi tidak diketahui bagi segi tiga bersudut tegak.',
        teacherPrompt: 'Sisi manakah yang sentiasa paling panjang dalam segi tiga bersudut tegak?',
        studentSummary:
          'Hipotenus $c$ berada bertentangan dengan sudut $90^{\\circ}$ dan memenuhi $c^2 = a^2 + b^2$!',
        definitionTitle: 'Teorem Pythagoras',
        definitionText:
          'Dalam mana-mana segi tiga bersudut tegak, kuasa dua hipotenus ($c$) menyamai hasil tambah kuasa dua dua sisi lain ($a$ dan $b$).',
        definitionBoxes: [
          { label: 'Cari Hipotenus', example: 'c = √(a² + b²)', tone: 'purple' },
          { label: 'Cari Sisi Pendek', example: 'a = √(c² − b²)', tone: 'blue' },
          { label: 'Tigaan Pythagoras', example: '(3, 4, 5) · (5, 12, 13)', tone: 'emerald' },
        ],
        realLifeScenarios: [
          {
            badge: 'Tangga Bomba',
            title: 'Ketinggian Bangunan',
            caption: 'Tangga $5\\text{ m}$ diletakkan $3\\text{ m}$ dari dinding mencapai ketinggian $4\\text{ m}$.',
            mathTag: '3² + 4² = 5²',
            tone: 'purple',
          },
          {
            badge: 'Skrin TV',
            title: 'Saiz Pepenjuru',
            caption: 'Saiz skrin diukur sepanjang pepenjuru menggunakan $c = \\sqrt{a^2 + b^2}$.',
            mathTag: 'c² = a² + b²',
            tone: 'sky',
          },
          {
            badge: 'Akas Teorem',
            title: 'Uji Sudut 90°',
            caption: 'Jika $c^2 = a^2 + b^2$, maka segi tiga itu pasti bersudut tegak!',
            mathTag: '∠C = 90°',
            tone: 'emerald',
          },
        ],
        concepts: [
          {
            title: 'Persamaan Pythagoras & Akas',
            explanation: 'Bandingkan $c^2$ dengan $a^2 + b^2$ (dengan $c$ sisi terpanjang) untuk menguji jenis sudut segi tiga.',
            formula: 'c^2 = a^2 + b^2 \\iff \\text{Sudut Tegak } (90^{\\circ})',
          },
        ],
        workedExample: {
          title: 'Mengira Panjang Hipotenus',
          problem: 'Sebuah segi tiga bersudut tegak mempunyai dua sisi tegak $a = 6\\text{ cm}$ dan $b = 8\\text{ cm}$. Cari panjang hipotenus $c$.',
          steps: [
            {
              label: 'Langkah 1: Tulis rumus Teorem Pythagoras',
              math: 'c^2 = a^2 + b^2',
              explanation: 'Hipotenus $c$ bertentangan dengan sudut $90^{\\circ}$.',
            },
            {
              label: 'Langkah 2: Gantikan nilai a = 6 dan b = 8',
              math: 'c^2 = 6^2 + 8^2 = 36 + 64 = 100',
              explanation: 'Tambahkan kuasa dua kedua-dua sisi tegak.',
            },
            {
              label: 'Langkah 3: Ambil punca kuasa dua',
              math: 'c = \\sqrt{100} = 10\\text{ cm}',
              explanation: 'Panjang sentiasa positif, jadi $c = 10\\text{ cm}$.',
            },
          ],
          finalAnswer: 'c = 10\\text{ cm}',
        },
        applications: [
          {
            context: 'Jalan Pintas Padang',
            scenario: 'Padang segi empat tepat berukuran $9\\text{ m}$ lebar dan $12\\text{ m}$ panjang.',
            question: 'Berapakah jarak berjalan secara pepenjuru merentas padang itu?',
            answer: '$15\\text{ m}$',
            explanation: '$c = \\sqrt{9^2 + 12^2} = \\sqrt{81 + 144} = \\sqrt{225} = 15\\text{ m}$.',
          },
        ],
        visualTakeaways: [
          'Kenal pasti hipotenus dahulu — ia sentiasa sisi bertentangan sudut tegak $90^{\\circ}$.',
          'Kenali tigaan popular $(3,4,5)$, $(6,8,10)$, $(5,12,13)$ dan $(8,15,17)$ untuk pengiraan pantas.',
        ],
      },
    ],
  },
];

export const KSSM_QUIZZES: KssmQuizItem[] = [
  {
    id: 'kssm-q-1',
    chapterId: 'bab-1',
    difficulty: 'foundational',
    topic: '1.1 Integer',
    prompt: 'Antara berikut, yang manakah merupakan susunan integer mengikut tertib menaik?',
    options: [
      '$-5, -2, 0, 3, 7$',
      '$7, 3, 0, -2, -5$',
      '$-2, -5, 0, 3, 7$',
      '$0, -2, -5, 3, 7$',
    ],
    correctIndex: 0,
    hint: 'Pada garis nombor, nilai semakin besar apabila bergerak dari kiri ke kanan.',
    solution:
      'Tertib menaik bermula dari nilai paling kecil di sebelah kiri garis nombor: $-5 < -2 < 0 < 3 < 7$.',
  },
  {
    id: 'kssm-q-2',
    chapterId: 'bab-1',
    difficulty: 'standard',
    topic: '1.2 Operasi Integer',
    prompt: 'Hitung nilai bagi $2 + (-3) - (-5)$.',
    options: ['$4$', '$-6$', '$0$', '$-4$'],
    correctIndex: 0,
    hint: 'Ingat bahawa menolak negatif $-(-5)$ bersamaan dengan $+5$.',
    solution: '$2 + (-3) = -1$. Kemudian $-1 - (-5) = -1 + 5 = 4$.',
  },
  {
    id: 'kssm-q-3',
    chapterId: 'bab-1',
    difficulty: 'challenge',
    topic: '1.2 Gabungan Operasi',
    prompt: 'Suhu awal sebuah peti sejuk ialah $-4^{\\circ}\\text{C}$. Selepas bekalan elektrik terputus, suhu naik $2^{\\circ}\\text{C}$ setiap jam selama $3$ jam, kemudian turun semula $5^{\\circ}\\text{C}$. Berapakah suhu akhirnya?',
    options: ['$-3^{\\circ}\\text{C}$', '$+3^{\\circ}\\text{C}$', '$-7^{\\circ}\\text{C}$', '$+1^{\\circ}\\text{C}$'],
    correctIndex: 0,
    hint: 'Tulis persamaan $-4 + (3 \\times 2) - 5$.',
    solution: '$-4 + 6 - 5 = 2 - 5 = -3^{\\circ}\\text{C}$.',
  },
  {
    id: 'kssm-q-4',
    chapterId: 'bab-2',
    difficulty: 'foundational',
    topic: '2.1 Faktor Perdana',
    prompt: 'Ungkapkan $12$ sebagai hasil darab faktor-faktor perdananya.',
    options: ['$2 \\times 2 \\times 3$', '$2 \\times 6$', '$3 \\times 4$', '$1 \\times 2 \\times 2 \\times 3$'],
    correctIndex: 0,
    hint: 'Setiap faktor mestilah nombor perdana ($1, 4, 6$ bukan nombor perdana).',
    solution: '$12 = 2 \\times 6 = 2 \\times 2 \\times 3$. Kedua-dua $2$ dan $3$ ialah nombor perdana.',
  },
  {
    id: 'kssm-q-5',
    chapterId: 'bab-2',
    difficulty: 'standard',
    topic: '2.2 GSTK',
    prompt: 'Cari Gandaan Sepunya Terkecil (GSTK) bagi $6$ dan $8$.',
    options: ['$24$', '$12$', '$48$', '$16$'],
    correctIndex: 0,
    hint: 'Senaraikan gandaan $6$: $6, 12, 18, 24, \\dots$ dan gandaan $8$: $8, 16, 24, \\dots$.',
    solution: 'Gandaan sepunya pertama yang dikongsi oleh $6$ dan $8$ ialah $24$.',
  },
  {
    id: 'kssm-q-6',
    chapterId: 'bab-3',
    difficulty: 'foundational',
    topic: '3.1 Kuasa & Punca',
    prompt: 'Nilaikan $5^2 - \\sqrt[3]{27}$.',
    options: ['$22$', '$16$', '$28$', '$2$'],
    correctIndex: 0,
    hint: 'Hitung $5^2 = 25$ dan $\\sqrt[3]{27} = 3$ dahulu.',
    solution: '$5^2 - \\sqrt[3]{27} = 25 - 3 = 22$.',
  },
  {
    id: 'kssm-q-7',
    chapterId: 'bab-4',
    difficulty: 'standard',
    topic: '4.1 Nisbah Setara',
    prompt: 'Jika $2 : 3 = x : 15$, apakah nilai $x$?',
    options: ['$10$', '$6$', '$9$', '$12$'],
    correctIndex: 0,
    hint: '$3$ didarab dengan $5$ untuk menjadi $15$. Darab $2$ dengan nombor yang sama.',
    solution: '$\\frac{2}{3} = \\frac{x}{15} \\implies x = 2 \\times 5 = 10$.',
  },
  {
    id: 'kssm-q-8',
    chapterId: 'bab-5',
    difficulty: 'foundational',
    topic: '5.1 Ungkapan Algebra',
    prompt: 'Permudahkan $5x + 3y - 2x + y$.',
    options: ['$3x + 4y$', '$7x + 4y$', '$3x + 2y$', '$7xy$'],
    correctIndex: 0,
    hint: 'Gabungkan sebutan $x$ dengan $x$, dan $y$ dengan $y$.',
    solution: '$(5x - 2x) + (3y + y) = 3x + 4y$.',
  },
  {
    id: 'kssm-q-9',
    chapterId: 'bab-6',
    difficulty: 'foundational',
    topic: '6.1 Persamaan Linear',
    prompt: 'Selesaikan persamaan $2x + 3 = 11$.',
    options: ['$x = 4$', '$x = 7$', '$x = 5$', '$x = 3$'],
    correctIndex: 0,
    hint: 'Tolak $3$ daripada kedua-dua belah, kemudian bahagi dengan $2$.',
    solution: '$2x = 11 - 3 = 8 \\implies x = 4$.',
  },
  {
    id: 'kssm-q-10',
    chapterId: 'bab-7',
    difficulty: 'standard',
    topic: '7.2 Ketaksamaan Linear',
    prompt: 'Selesaikan ketaksamaan $-3x \\le 12$.',
    options: ['$x \\ge -4$', '$x \\le -4$', '$x \\ge 4$', '$x \\le 4$'],
    correctIndex: 0,
    hint: 'Membahagi kedua-dua belah dengan nombor negatif $-3$ membalikkan arah tanda!',
    solution: '$-3x \\le 12 \\implies x \\ge \\frac{12}{-3} \\implies x \\ge -4$.',
  },
  {
    id: 'kssm-q-11',
    chapterId: 'bab-8',
    difficulty: 'foundational',
    topic: '8.1 Sudut Penggenap',
    prompt: 'Apakah sudut penggenap bagi $115^{\\circ}$?',
    options: ['$65^{\\circ}$', '$25^{\\circ}$', '$75^{\\circ}$', '$245^{\\circ}$'],
    correctIndex: 0,
    hint: 'Hasil tambah dua sudut penggenap ialah $180^{\\circ}$.',
    solution: '$180^{\\circ} - 115^{\\circ} = 65^{\\circ}$.',
  },
  {
    id: 'kssm-q-12',
    chapterId: 'bab-9',
    difficulty: 'standard',
    topic: '9.2 Poligon',
    prompt: 'Berapakah hasil tambah sudut pedalaman bagi sebuah pentagon ($5$ sisi)?',
    options: ['$540^{\\circ}$', '$360^{\\circ}$', '$720^{\\circ}$', '$450^{\\circ}$'],
    correctIndex: 0,
    hint: 'Gunakan rumus $(n - 2) \\times 180^{\\circ}$ dengan $n = 5$.',
    solution: '$(5 - 2) \\times 180^{\\circ} = 3 \\times 180^{\\circ} = 540^{\\circ}$.',
  },
  {
    id: 'kssm-q-13',
    chapterId: 'bab-10',
    difficulty: 'standard',
    topic: '10.2 Luas Trapezium',
    prompt: 'Cari luas trapezium dengan sisi selari $6\\text{ cm}$ dan $10\\text{ cm}$ serta tinggi $5\\text{ cm}$.',
    options: ['$40\\text{ cm}^2$', '$80\\text{ cm}^2$', '$30\\text{ cm}^2$', '$50\\text{ cm}^2$'],
    correctIndex: 0,
    hint: 'Gunakan $L = \\frac{1}{2}(a + b) \\times t$.',
    solution: '$L = \\frac{1}{2}(6 + 10) \\times 5 = 8 \\times 5 = 40\\text{ cm}^2$.',
  },
  {
    id: 'kssm-q-14',
    chapterId: 'bab-11',
    difficulty: 'foundational',
    topic: '11.1 Pengenalan Set',
    prompt: 'Diberi $P = \\{\\text{huruf vokal dalam perkataan MATEMATIK}\\}$. Berapakah $n(P)$?',
    options: ['$3$', '$4$', '$5$', '$2$'],
    correctIndex: 0,
    hint: 'Huruf vokal yang muncul ialah A, E, I (unsur berulang hanya ditulis sekali).',
    solution: '$P = \\{\\text{A, E, I}\\}$, maka bilangan unsur $n(P) = 3$.',
  },
  {
    id: 'kssm-q-15',
    chapterId: 'bab-12',
    difficulty: 'standard',
    topic: '12.1 Carta Pai',
    prompt: 'Dalam satu tinjauan $60$ murid, $15$ orang memilih Sains. Berapakah sudut sektor Sains pada carta pai?',
    options: ['$90^{\\circ}$', '$60^{\\circ}$', '$120^{\\circ}$', '$45^{\\circ}$'],
    correctIndex: 0,
    hint: 'Hitung $\\frac{15}{60} \\times 360^{\\circ}$.',
    solution: '$\\frac{15}{60} \\times 360^{\\circ} = \\frac{1}{4} \\times 360^{\\circ} = 90^{\\circ}$.',
  },
  {
    id: 'kssm-q-16',
    chapterId: 'bab-13',
    difficulty: 'foundational',
    topic: '13.1 Teorem Pythagoras',
    prompt: 'Cari panjang hipotenus bagi segi tiga bersudut tegak dengan sisi tegak $3\\text{ cm}$ dan $4\\text{ cm}$.',
    options: ['$5\\text{ cm}$', '$7\\text{ cm}$', '$6\\text{ cm}$', '$25\\text{ cm}$'],
    correctIndex: 0,
    hint: 'Gunakan $c = \\sqrt{3^2 + 4^2}$.',
    solution: '$c = \\sqrt{9 + 16} = \\sqrt{25} = 5\\text{ cm}$.',
  },
];

export const KSSM_FLASHCARDS: KssmFlashcard[] = [
  {
    id: 'kssm-fc-1',
    chapterId: 'bab-1',
    topic: '1.1 Integer',
    front: 'Apakah definisi integer?',
    frontFormula: '\\mathbb{Z}',
    back: 'Nombor bulat yang terdiri daripada nombor negatif, sifar ($0$) dan nombor positif.',
    backFormula: '\\{\\dots, -3, -2, -1, 0, 1, 2, 3, \\dots\\}',
  },
  {
    id: 'kssm-fc-2',
    chapterId: 'bab-1',
    topic: '1.2 Operasi Integer',
    front: 'Apakah hasil apabila menambah integer negatif pada garis nombor?',
    frontFormula: 'a + (-b)',
    back: 'Bergerak $b$ unit ke arah KIRI daripada kedudukan $a$ pada garis nombor.',
    backFormula: '2 + (-3) = -1',
  },
  {
    id: 'kssm-fc-3',
    chapterId: 'bab-2',
    topic: '2.1 FSTB & GSTK',
    front: 'Apakah hubungan hasil darab FSTB dan GSTK bagi dua nombor $a$ dan $b$?',
    frontFormula: '\\text{FSTB}(a,b) \\times \\text{GSTK}(a,b)',
    back: 'Sama dengan hasil darab kedua-dua nombor itu sendiri.',
    backFormula: '\\text{FSTB}(a,b) \\times \\text{GSTK}(a,b) = a \\times b',
  },
  {
    id: 'kssm-fc-4',
    chapterId: 'bab-3',
    topic: '3.2 Punca Kuasa Tiga',
    front: 'Berapakah nilai $\\sqrt[3]{27}$ dan $\\sqrt[3]{-64}$?',
    frontFormula: '\\sqrt[3]{27}, \\quad \\sqrt[3]{-64}',
    back: 'Punca kuasa tiga mengekalkan tanda nombor asalnya.',
    backFormula: '\\sqrt[3]{27} = 3, \\quad \\sqrt[3]{-64} = -4',
  },
  {
    id: 'kssm-fc-5',
    chapterId: 'bab-4',
    topic: '4.3 Kadaran',
    front: 'Bagaimanakah menyemak sama ada dua nisbah $a:b$ dan $c:d$ adalah berkadaran?',
    frontFormula: '\\frac{a}{b} = \\frac{c}{d}',
    back: 'Darab silang kedua-dua pecahan; hasilnya mestilah sama ($ad = bc$).',
    backFormula: 'a \\times d = b \\times c',
  },
  {
    id: 'kssm-fc-6',
    chapterId: 'bab-7',
    topic: '7.2 Ketaksamaan',
    front: 'Apakah berlaku apabila kedua-dua belah ketaksamaan dibahagi dengan nombor negatif?',
    frontFormula: '-2x < 6',
    back: 'Arah simbol ketaksamaan mesti diterbalikkan!',
    backFormula: 'x > -3',
  },
  {
    id: 'kssm-fc-7',
    chapterId: 'bab-10',
    topic: '10.2 Luas Trapezium',
    front: 'Nyatakan rumus luas trapezium dengan sisi selari $a, b$ dan tinggi $t$.',
    frontFormula: 'L_{\\text{trapezium}} = \\; ?',
    back: 'Separuh daripada hasil tambah sisi selari didarab dengan tinggi tegak.',
    backFormula: 'L = \\frac{1}{2}(a + b)t',
  },
  {
    id: 'kssm-fc-8',
    chapterId: 'bab-13',
    topic: '13.1 Teorem Pythagoras',
    front: 'Nyatakan rumus Teorem Pythagoras bagi segi tiga bersudut tegak dengan hipotenus $c$.',
    frontFormula: 'c^2 = \\; ?',
    back: 'Kuasa dua hipotenus menyamai hasil tambah kuasa dua dua sisi tegak yang lain.',
    backFormula: 'c^2 = a^2 + b^2',
  },
];
