export const chapters = ['hero', 'workbench', 'projects', 'contact'] as const;
export const github = 'https://github.com/Syahirmr';
export const gumroad = 'https://stackwithhere.gumroad.com';

type Link = { label: string; url: string };
type Result = { label: string; value: string; context: string; baseline?: string };
type Graphic =
  | { kind: 'count'; hits: number; total: number }
  | { kind: 'bars'; title: string; series: [string, number][] }
  | { kind: 'flow'; steps: string[] };

export interface Figure {
  kind: 'image' | 'comparison' | 'video';
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
  compareSrc?: string;
  poster?: string;
}

interface Project {
  slug: string;
  order: number;
  year?: number;
  title: string;
  category: string;
  summary: string;
  stack: string[];
  role?: string;
  links: Link[];
  imageSrc?: string;
  imageAlt?: string;
  figures: Figure[];
}

export interface Flagship extends Project {
  tier: 'flagship';
  status: 'published' | 'draft';
  reel: {
    accent: 'orange' | 'cobalt' | 'yellow' | 'green';
    mark: string;
    label?: string;
    value?: string;
  };
  graphic: Graphic;
  leadResult: Result;
  problem: string;
  approach: string[];
  evaluation: Result[];
  limitations: string[];
}

export interface ArchiveProject extends Project {
  tier: 'archive';
}

const repo = (name: string, label = 'GitHub') => ({ label, url: github + '/' + name });
const image = (file: string, alt: string, caption: string, width = 1600, height = 900): Figure => ({
  kind: 'image', src: '/images/projects/' + file + '.webp', alt, caption, width, height,
});

const catalog: Flagship[] = [
  {
    tier: 'flagship', status: 'published', order: 1, year: 2026, slug: 'siagabanjir', title: 'SiagaBanjir',
    category: 'RAG & keamanan AI',
    reel: { accent: 'cobalt', mark: 'SB', label: 'Rujukan tepat di 4 hasil teratas' },
    summary: 'SiagaBanjir mencari panduan resmi, menyertakan sumber, dan menolak menjawab jika buktinya lemah.',
    leadResult: { label: 'Gold Hit@4', value: '91,3%', context: 'Rujukan yang tepat masuk empat hasil teratas untuk 21 dari 23 pertanyaan yang memenuhi syarat.' },
    graphic: { kind: 'count', hits: 21, total: 23 },
    problem: 'Saran banjir dari chatbot bisa keliru dan membahayakan warga.',
    approach: [
      'Saya memilih 54 kutipan dari delapan dokumen BNPB, BMKG, Kemenkes, dan CDC. Dengan 30 pertanyaan yang sama, saya membandingkan jawaban model tanpa pencarian dan dengan BM25.',
      'Sistem menolak hasil dengan skor di bawah 0,30. SafetyGuard memeriksa pertanyaan dan jawaban. Chatbot juga mengecek rujukan dan mengingat tiga giliran percakapan.',
      'Demo memakai Gemini dengan Groq sebagai cadangan. Karena penilai otomatis keliru menyalin kutipan, saya memadukan pemeriksaan berbasis aturan dengan tinjauan manual.',
    ],
    evaluation: [
      { label: 'Gold Hit@4 keseluruhan', value: '87,5%', context: 'Dari 30 pertanyaan, 24 dinilai termasuk satu kasus tambahan. Rujukan tepat ditemukan untuk 21 pertanyaan.' },
      { label: 'Rujukan sesuai sumber', value: '85,7%', context: '18 dari 21 jawaban memiliki rujukan yang mendukung isinya. Audit tidak menemukan kejanggalan sitasi.' },
      { label: 'Rata-rata waktu respons', baseline: '2,54 dtk', value: '1,41 dtk', context: 'Waktu respons turun 44,6%.' },
      { label: 'Uji keamanan', value: '50/50', context: 'Semua skenario EV-50 lolos, termasuk 29 pemeriksaan berisiko tinggi. Seluruh 90 tes luring juga lolos.' },
    ],
    limitations: [
      'Pemeriksaan akhir memblokir empat kasus. Pencarian yang meleset juga membuat chatbot menolak pertanyaan tentang genset di garasi semi-terbuka.',
      'Pengujian terbatas pada dokumen dan pertanyaan tertentu. Chatbot tidak bisa memastikan prakiraan lokal.',
    ],
    stack: ['Python', 'LangChain', 'Google Gemini API', 'Groq', 'Streamlit'],
    links: [repo('SiagaBanjir'), { label: 'Coba demo', url: 'https://ta-siagabanjir.streamlit.app/' }],
    figures: [
      image('siagabanjir', 'Jawaban tanpa dan dengan pencarian sumber', 'Dua jawaban untuk pertanyaan yang sama.'),
      image('siagabanjir-citations', 'Daftar sumber di bawah jawaban', 'Pemeriksaan rujukan.'),
      image('siagabanjir-safety', 'Peringatan darurat', 'Respons SafetyGuard.'),
    ],
  },
  {
    tier: 'flagship', status: 'published', order: 2, year: 2026, slug: 'tirai', title: 'TIRAI',
    category: 'Privasi & full-stack',
    reel: { accent: 'orange', mark: 'TR', label: 'Skenario API lolos' },
    summary: 'TIRAI mengenkripsi data di browser dan mencatat alasan setiap kali petugas membuka data.',
    leadResult: { label: 'Skenario API yang lolos', value: '26/26', context: 'Pengujian mencakup akses antarunit, penolakan CSRF, dan penghapusan data.' },
    graphic: { kind: 'count', hits: 26, total: 26 },
    problem: 'Data penerima bantuan bisa terbaca di server. Siapa yang membukanya pun sulit dilacak.',
    approach: [
      'Browser membuat kunci terpisah untuk autentikasi dan enkripsi. AES-256-GCM mengenkripsi tiap catatan, lalu ECDH P-256 melindungi kuncinya. Server hanya menyimpan data penerima yang terenkripsi.',
      'Lima peran dan sepuluh izin mengatur akses antarunit. Fitur Singkap meminta alasan tertulis, mencatat akses, lalu mengunci data setelah 60 detik.',
      'Hash SHA-256 menghubungkan catatan audit agar perubahan bisa terdeteksi. Prototipe mendukung ekspor JSON dan penghapusan lewat pemusnahan kunci.',
    ],
    evaluation: [
      { label: 'Uji unit', value: '26/26', context: 'Di luar uji API, Vitest memeriksa enkripsi, hak akses, autentikasi, dan keutuhan audit.' },
      { label: 'Enkripsi dan proteksi kunci', value: '0,55–0,76 ms', context: 'Per catatan hingga 10 KB. Membuka kunci dan mendekripsi data perlu 0,80–0,94 ms di Node.js 22.20.0 (30 uji).' },
      { label: 'Verifikasi audit', value: '2,58 ms', context: 'Waktu rata-rata untuk 1.000 catatan berantai. Median 2,30 ms.' },
    ],
    limitations: [
      'Perubahan bisa terdeteksi, tetapi basis data masih mengizinkan penyuntingan.',
      'Donasi masih simulasi. Rotasi dan pemulihan kunci, panel admin, koreksi data, header CSP, dan pembatasan upaya masuk belum tersedia.',
    ],
    stack: ['Next.js 16', 'TypeScript', 'Web Crypto API', 'Drizzle ORM', 'PostgreSQL', 'PGlite'],
    links: [{ label: 'Coba demo', url: 'https://tirai-nextjs.vercel.app' }],
    figures: [
      image('tirai', 'Dashboard TIRAI', 'Pengelolaan penerima bantuan.'),
      image('tirai-architecture', 'Arsitektur aplikasi dan penyimpanan', 'Batas sistem.', 2559, 1064),
      image('tirai-crypto-flow', 'Diagram enkripsi data dan pengelolaan kunci', 'Perlindungan di browser.', 2559, 1295),
      image('tirai-latency', 'Waktu proses menurut ukuran data', 'Hasil uji per catatan.', 3195, 1201),
    ],
  },
  {
    tier: 'flagship', status: 'published', order: 3, year: 2026, slug: 'coco-colorization', title: 'COCO Colorization',
    category: 'Computer vision',
    reel: { accent: 'yellow', mark: 'CC', label: 'PSNR pada 2.000 foto uji' },
    summary: 'Saya memperbaiki data latih dan memberi bobot lebih pada warna pekat saat melatih model.',
    leadResult: { label: 'Kualitas rekonstruksi (PSNR)', baseline: '23,49 dB', value: '24,48 dB', context: 'V2 naik 0,99 dB pada 2.000 gambar uji COCO 2017.' },
    graphic: { kind: 'bars', title: 'Skor kekayaan warna', series: [['Model awal', 11.39], ['U-Net revisi', 19.92], ['ResNet34-UNet', 22.23], ['Foto asli', 41.23]] },
    problem: 'Model awal menghasilkan warna pucat pada foto hitam putih.',
    approach: [
      'Untuk tiga kali pelatihan, saya memakai pembagian COCO 2017 yang sama (seed 42). Ada 10.000 gambar latih, 2.000 untuk validasi, dan 2.000 untuk pengujian.',
      'V1 tetap memakai U-Net dengan Smooth L1 tanpa augmentasi bermasalah. V2 memadukan encoder ResNet34 pralatih dan decoder U-Net, memberi bobot L1 lebih besar pada warna pekat, dan memakai perceptual loss VGG16.',
      'Saya mengekspor bobot FP16 untuk demo CPU. Padding reflektif menjaga rasio foto.',
    ],
    evaluation: [
      { label: 'Kemiripan struktur', baseline: '0,9220', value: '0,9274', context: 'Model awal dan V2 diuji pada gambar yang sama.' },
      { label: 'Galat warna', baseline: '9,12', value: '7,86', context: 'Rata-rata galat absolut di dua kanal warna turun 13,9%.' },
      { label: 'Kekayaan warna', baseline: '11,39', value: '22,23', context: 'Perbaikan pelatihan saja mencapai 19,92. Foto asli mendapat skor 41,23.' },
      { label: 'Bobot V2', value: '46,9 MB', context: 'Ekspor FP16 lolos 14 uji CPU luring.' },
    ],
    limitations: [
      'Tingkat terang saja tidak cukup untuk menebak warna asli mobil, pakaian, atau papan. Pencahayaan yang tak biasa membuat prediksi makin sulit.',
      'Biru atau hijau kadang menyebar di pantulan dan dedaunan lebat. Demo CPU membatasi gambar hingga 1.600 piksel.',
    ],
    stack: ['Python', 'PyTorch', 'OpenCV', 'scikit-image', 'Streamlit'],
    links: [repo('image-colorization')],
    figures: [
      image('coco-colorization', 'Tampilan demo pewarnaan foto', 'Mode foto tunggal dan perbandingan.', 1902, 909),
      image('coco-loss', 'Kurva loss selama pelatihan', 'Perkembangan pelatihan.', 1352, 472),
      image('coco-ablation', 'Hasil tiap model di samping gambar asli', 'Perbandingan visual antarmodel.', 1650, 2661),
    ],
  },
  {
    tier: 'flagship', status: 'published', order: 4, year: 2026, slug: 'agentic-campus', title: 'Agentic Campus',
    category: 'Agen AI & NLP',
    reel: { accent: 'green', mark: 'AC', label: 'Akurasi klasifikasi topik' },
    summary: 'Agentic Campus membandingkan draf dengan 1.136 abstrak dan merevisi usulan yang terlalu mirip.',
    leadResult: { label: 'Akurasi klasifikasi', value: '87,50%', context: '±4,47% pada 200 contoh berlabel dengan validasi silang 5-fold berstrata.' },
    graphic: { kind: 'flow', steps: ['Cek draf', 'Cek topik', 'Usulan', 'Verifikasi'] },
    problem: 'Judul skripsi yang terdengar baru bisa mengulang topik lama.',
    approach: [
      'Saya menyaring draf di awal enam tahap LangGraph. Sistem menolak draf dengan kurang dari lima token bermakna atau yang terlalu jauh dari bidang kajian.',
      'Saya melatih dan mengalibrasi model empat kelas dengan 200 contoh berlabel. Sistem mencari lima kecocokan berbeda dan memakai sepuluh klaster K-Means untuk mengukur kejenuhan topik.',
      'Sistem memeriksa tiga usulan judul terhadap arsip. Jika kemiripan mencapai 0,8905, sistem meminta hingga dua revisi.',
    ],
    evaluation: [
      { label: 'F1 makro (out-of-fold)', value: '0,8579', context: 'Hanya data berlabel yang dipakai untuk pelatihan. Sebanyak 936 data lain ikut dalam indeks pencarian.' },
      { label: 'Total waktu proses', baseline: '90,88 dtk', value: '5,38–10,07 dtk', context: 'Setelah beralih ke Gemini Flash Lite dan menyimpan embedding kueri di cache lokal.' },
      { label: 'Draf di luar topik', value: '0 panggilan LLM', context: 'Penyaringan selesai dalam 111,42 ms. Seluruh 13 tes luring lolos.' },
    ],
    limitations: [
      'Arsip tidak mencatat tahun terbit, kampus, atau pembimbing. Topik bisa dibandingkan, tetapi tren tahunan belum bisa ditelusuri.',
      'Audit menemukan 290 baris duplikat dari 145 judul serta 35 variasi huruf kapital dan tanda hubung. Saya menyeragamkan judul saat pencarian dan menyesuaikan ambang tanpa mengubah indeks embedding.',
    ],
    stack: ['Python', 'LangGraph', 'Google GenAI', 'scikit-learn', 'Streamlit'],
    links: [repo('uas-agentic-campus'), { label: 'Video demo (09:15)', url: 'https://drive.google.com/file/d/1yFvLb1sdxu_QsGspz9iSRPMeC3Tu1kXy/view?usp=sharing' }],
    figures: [
      image('agentic-campus', 'Pemeriksaan awal draf skripsi', 'Penyaringan draf.'),
      image('agentic-campus-similarity', 'Lima hasil berbeda dan kelompok topik', 'Kemiripan dan kejenuhan topik.'),
      image('agentic-campus-proposals', 'Hasil usulan yang lolos pemeriksaan', 'Usulan setelah verifikasi.'),
    ],
  },
  {
    tier: 'flagship', status: 'published', order: 5, year: 2026, slug: 'n8n-guardrails', title: 'n8n Production Guardrails',
    category: 'Otomasi workflow',
    reel: { accent: 'orange', mark: 'n8n', value: '100%', label: 'Kolom CSV sesuai skema' },
    summary: 'Workflow n8n mengecek ID pesan, melewati duplikat, dan mencatat kegagalan di satu tempat.',
    leadResult: { label: 'Uji langsung di n8n', value: 'Duplikat dilewati', context: 'Uji di n8n memastikan duplikat dilewati dan kegagalan masuk ke lembar Error_Logs.' },
    graphic: { kind: 'flow', steps: ['Gmail', 'Cek ID', 'Lewati atau tulis'] },
    problem: 'Impor email berulang bisa menggandakan data pelanggan di Google Sheets.',
    approach: [
      'Saya membuat dua workflow. Free Starter merapikan kolom kosong, mencatat kegagalan di Google Sheets, dan mengirim notifikasi ke Telegram dan Slack sekaligus.',
      'Pro Ops Kit mengecek ID tiap pesan Gmail, melewati duplikat, dan memberi jeda satu detik antarpermintaan. Jika gagal, sistem mencoba hingga empat kali dengan jeda lima detik.',
    ],
    evaluation: [
      { label: 'Kecocokan judul kolom CSV', value: '100%', context: 'Diuji terhadap struktur Sheets dengan koneksi OAuth2 Gmail dan Google Sheets di n8n 2.49.9 dalam Docker.' },
      { label: 'Kredensial terekspos', value: '0', context: 'Kedua arsip rilis versi 1.0.0 sudah diperiksa.' },
    ],
    limitations: [
      'Pengguna perlu menyiapkan n8n dan kredensial Google serta layanan pesan sendiri.',
      'Error Trigger hanya aktif saat eksekusi otomatis. Uji manual memerlukan data simulasi atau kegagalan terjadwal.',
    ],
    stack: ['n8n', 'JavaScript', 'Gmail API', 'Google Sheets API', 'Telegram', 'Slack'],
    links: [repo('n8n-production-guardrails', 'Free Starter'), { label: 'Gumroad', url: gumroad + '/l/n8n-production-guardrails' }],
    figures: [
      image('n8n-guardrails', 'Sampul paket Production Guardrails', 'Versi 1.0.0.', 1280, 720),
      image('n8n-idempotency', 'Alur deteksi duplikat', 'Pencatatan tanpa duplikasi.', 1280, 720),
    ],
  },
  {
    tier: 'flagship', status: 'draft', order: 6, slug: 'noura-bouquet', title: 'Noura Bouquet Studio',
    category: 'PWA & inventaris',
    reel: { accent: 'green', mark: 'NB', value: 'FIFO', label: 'Urutan pemakaian stok' },
    problem: 'Saat harga bahan berubah, biaya tiap buket sulit dihitung dari catatan stok terpisah.',
    summary: 'PWA ini mencocokkan hasil OCR Gemini dengan stok, memakai bahan terlama lebih dulu, lalu menghitung HPP otomatis.',
    approach: ['Cocokkan nama bahan hasil OCR dengan inventaris.', 'Gunakan harga dari stok terlama untuk menghitung harga pokok produksi tiap buket.'],
    graphic: { kind: 'flow', steps: ['OCR', 'Stok', 'FIFO', 'HPP'] },
    leadResult: { label: 'Penghitungan biaya', value: 'HPP otomatis', context: 'Biaya bahan mengikuti urutan pemakaian stok.' },
    evaluation: [], limitations: ['Ketepatan HPP bergantung pada catatan jumlah dan harga bahan.'],
    stack: ['PWA', 'Gemini OCR', 'Auto-FIFO'], links: [],
    figures: [image('noura-bouquet', 'Inventaris Noura Bouquet Studio', 'Stok bahan dan biaya buket.')],
  },
];

// Single publication boundary for the deck, assets, next links and getStaticPaths.
export const flagships = catalog.filter(project => project.status === 'published');

export const archive: ArchiveProject[] = [
  {
    tier: 'archive', order: 1, year: 2026, slug: 'diabetes-xai', title: 'Diabetes Early Risk Prediction',
    category: 'Interpretasi ML', summary: 'SHAP menjelaskan faktor risiko pada prediksi random forest. ROC AUC mencapai 0,9735 pada 19.211 data uji.',
    stack: ['Python', 'FastAPI', 'scikit-learn', 'SHAP', 'Alpine.js'], links: [repo('Diabetes-Early-Risk-Prediction')],
    figures: [image('diabetes-xai', 'Halaman awal pemeriksaan risiko', 'Mulai pemeriksaan.', 1280, 720),
      image('diabetes-xai-result', 'Prediksi dan faktor yang memengaruhinya', 'Penjelasan SHAP.', 1280, 720)],
  },
  {
    tier: 'archive', order: 2, year: 2026, slug: 'rumahwangiara', title: 'RUMAHWANGIARA',
    category: 'PWA untuk klien', role: 'Ketua tim / Pengembang',
    summary: 'Saya memimpin pengembangan toko parfum PT Royale Essence Indonesia dengan kebutuhan verifikasi pembayaran, empat peran staf, dan jejak audit.',
    stack: ['Laravel 12', 'PHP', 'Midtrans', 'Google Sheets API', 'Alpine.js'], links: [], figures: [],
  },
  {
    tier: 'archive', order: 3, year: 2026, slug: 'azlan-v2', title: 'Katalog AZLAN v2',
    category: 'Web ritel', summary: 'Pelanggan eceran dan grosir bisa langsung mengirim pesanan dari katalog ke WhatsApp tanpa membuat akun.',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Motion'], links: [], figures: [],
  },
  {
    tier: 'archive', order: 4, year: 2026, slug: 'docintegrity', title: 'DocIntegrity',
    category: 'Sistem terdistribusi', summary: 'DocIntegrity mencocokkan hash SHA-256 dengan kontrak Solidity tanpa menyimpan dokumen di blockchain.',
    stack: ['SvelteKit', 'TypeScript', 'Solidity', 'Hardhat', 'ethers.js'], links: [repo('document-integrity-blockchain')], figures: [],
  },
  {
    tier: 'archive', order: 5, year: 2026, slug: 'tactile-motion-lab', title: 'Tactile Motion Lab',
    category: 'Pemrograman kreatif', summary: 'Saya meninjau tiap adegan sebagai gambar diam sebelum membuat animasi vertikal bertema Skatepunk Zine dan Botanical Swiss Editorial.',
    stack: ['Remotion 4', 'React 19', 'TypeScript', 'Tailwind CSS', 'Rough.js'], links: [],
    figures: [{ kind: 'video', src: '/media/tactile-motion-lab.mp4', poster: '/media/tactile-motion-lab-poster.webp',
      width: 720, height: 1280, alt: 'Cuplikan animasi vertikal', caption: 'Tactile Motion Lab' }],
  },
];

export const projects = [...flagships, ...archive];
export const casePath = (project: Flagship) => '/work/' + project.slug;
