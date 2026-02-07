
export interface GeneratedImage {
  id: string;
  src: string;
  prompt: string;
}

export interface ImageFile {
  file: File;
  previewUrl: string;
}

export type ModelCategory = 'women' | 'men' | 'kids';
export type KidsGender = 'girl' | 'boy';
