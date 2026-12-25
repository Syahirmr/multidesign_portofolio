export interface JourneyEntry {
  id: string;
  order: number;
  src: string;
  width: number;
  height: number;
  alt: string;
  moment: string;
  location: string;
  caption: string;
  date: string;
  story?: string;
  storyNode?: 'mobile' | 'ml' | 'rag';
}

// Add only approved photographs with confirmed locations and captions.
export const journey: JourneyEntry[] = [
  {
    id: 'campus', order: 1, moment: 'Sains Data', date: 'Des 2026', location: 'Kelas',
    src: '/images/journey/01-campus.webp', width: 1440, height: 810,
    alt: 'Mahasiswa Sains Data berkumpul di depan papan tulis.',
    caption: 'Bersama teman sekelas di depan papan tulis.',
    story: 'Diagram di papan tulis belum sempat dihapus waktu kami berfoto.',
  },
  {
    id: 'collaboration', order: 2, moment: 'Deep Learning', date: 'Des 2026', location: 'Kelas',
    src: '/images/journey/03-collaboration.webp', width: 1440, height: 960,
    alt: 'Teman sekelas Deep Learning di antara dua baris meja.',
    caption: 'Satu kelas di antara dua baris meja.',
    story: 'Sebagian duduk di lantai di antara meja, sisanya merapat di belakang.',
  },
  {
    id: 'seminar', order: 3, moment: 'Seminar', date: 'Des 2026', location: 'Aula FST',
    src: '/images/journey/04-seminar.webp', width: 960, height: 1200,
    alt: 'Swafoto bersama teman sekelas di aula FST.',
    caption: 'Swafoto dari kursi seminar.',
    story: 'Kami berfoto dari deretan kursi yang sama di aula FST.',
  },
  {
    id: 'field', order: 4, moment: 'KKN', date: 'Agu 2026', location: 'Sukabumi',
    src: '/images/journey/05-field.webp', width: 1440, height: 960,
    alt: 'Mahasiswa dan warga Sukabumi berfoto seusai rembug warga.',
    caption: 'Seusai rembug warga di Sukabumi.',
    story: 'Saat KKN di Sukabumi, kami berfoto bersama warga setelah rembug.',
  },
  {
    id: 'milestone', order: 5, moment: 'Manasik Haji', date: 'Des 2026', location: 'Kampus 2',
    src: '/images/journey/06-milestone.webp', width: 1440, height: 960,
    alt: 'Mahasiswa berbaju putih berpayung di halaman Kampus 2.',
    caption: 'Baju putih dan payung di halaman kampus.',
    story: 'Kami mengenakan baju putih dan membawa payung saat berlatih tata cara haji.',
  },
  {
    id: 'community', order: 6, moment: 'Warga', date: 'Agu 2026', location: 'Cijengkol, Sukabumi',
    src: '/images/journey/07-community.webp', width: 960, height: 1200,
    alt: 'Foto bersama warga Cijengkol di teras yang teduh.',
    caption: 'Di teras bersama warga Cijengkol.',
    story: 'Sebagian dari kami duduk di tangga, sebagian lagi merapat di ambang pintu.',
  },
];
