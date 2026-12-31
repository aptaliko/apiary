import { NOTE_MAX } from '@/domain/schemas';

// The parts of the browser's speech recognition that the app uses. The browser provides it as
// SpeechRecognition, or webkitSpeechRecognition in Safari and older Chromium.
export interface SpeechResultLike {
  readonly isFinal: boolean;
  readonly [index: number]: { readonly transcript: string };
}

export interface SpeechEventLike {
  readonly resultIndex: number;
  readonly results: { readonly length: number; readonly [index: number]: SpeechResultLike };
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((event: SpeechEventLike) => void) | null;
  onerror: ((event: { readonly error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type RecognitionConstructor = new () => SpeechRecognitionLike;

// The recognizer's class, or null when this browser cannot recognize speech.
export function speechRecognitionConstructor(scope: Window): RecognitionConstructor | null {
  const scoped = scope as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return scoped.SpeechRecognition ?? scoped.webkitSpeechRecognition ?? null;
}

// Adds spoken words to the end of a note: one space between, nothing added for a blank result, and
// never more than the note's limit (the extra characters are dropped).
export function appendDictation(current: string, spoken: string, max: number = NOTE_MAX): string {
  const words = spoken.trim();
  if (words === '') return current;
  const joined = current === '' || /\s$/.test(current) ? `${current}${words}` : `${current} ${words}`;
  return Array.from(joined).slice(0, max).join('');
}
