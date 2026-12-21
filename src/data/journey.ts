export interface JourneyEntry {
  id: string;
  order: number;
  src: string;
  width: number;
  height: number;
  alt: string;
  location: string;
  caption: string;
  date?: string;
  storyNode?: 'mobile' | 'ml' | 'rag';
}

// Add only approved photographs with confirmed locations and captions.
export const journey: JourneyEntry[] = [];
