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
    id: 'campus', order: 1, moment: 'Data Science', date: 'Dec 2026', location: 'Classroom',
    src: '/images/journey/01-campus.webp', width: 1440, height: 810,
    alt: 'The Data Science class gathered in front of a whiteboard.',
    caption: 'Data Science classmates by the whiteboard.',
    story: 'The diagrams were still on the board when we gathered for this photo.',
  },
  {
    id: 'collaboration', order: 2, moment: 'Deep Learning', date: 'Dec 2026', location: 'Classroom',
    src: '/images/journey/03-collaboration.webp', width: 1440, height: 960,
    alt: 'Deep Learning classmates posing between two rows of desks.',
    caption: 'Our Deep Learning class in one frame.',
    story: 'Some of us sat on the floor between the desks, with the rest of the class gathered behind us.',
  },
  {
    id: 'seminar', order: 3, moment: 'Seminar', date: 'Dec 2026', location: 'FST Auditorium',
    src: '/images/journey/04-seminar.webp', width: 960, height: 1200,
    alt: 'A selfie with classmates seated together in the FST auditorium.',
    caption: 'A selfie from our row at the seminar.',
    story: 'A closer look at the people sitting next to me in the auditorium.',
  },
  {
    id: 'field', order: 4, moment: 'KKN', date: 'Aug 2026', location: 'Sukabumi',
    src: '/images/journey/05-field.webp', width: 1440, height: 960,
    alt: 'Students and residents posing together after a community meeting in Sukabumi.',
    caption: 'After the rembug warga in Sukabumi.',
    story: 'We took this photo with residents after the community meeting during our KKN placement.',
  },
  {
    id: 'milestone', order: 5, moment: 'Manasik Haji', date: 'Dec 2026', location: 'Campus 2',
    src: '/images/journey/06-milestone.webp', width: 1440, height: 960,
    alt: 'Students dressed in white standing outdoors under umbrellas on Campus 2.',
    caption: 'Hajj practice on Campus 2.',
    story: 'White shirts and open umbrellas during our manasik haji, a rehearsal of the pilgrimage rites.',
  },
  {
    id: 'community', order: 6, moment: 'Community', date: 'Aug 2026', location: 'Cijengkol, Sukabumi',
    src: '/images/journey/07-community.webp', width: 960, height: 1200,
    alt: 'A group portrait with Cijengkol residents on a shaded front porch.',
    caption: 'On the porch with Cijengkol residents.',
    story: 'A group photo from Cijengkol, with some of us sitting on the steps and others gathered in the doorway.',
  },
];
