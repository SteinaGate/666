export interface ProcessedImage {
  originalUrl: string;
  generatedUrl: string | null;
  originalBase64: string;
  mimeType: string;
}

export enum AppState {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  EDITING = 'EDITING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export type AspectRatio = "1:1" | "3:4" | "4:3" | "16:9" | "9:16";

export interface GenerationConfig {
  aspectRatio: AspectRatio;
}