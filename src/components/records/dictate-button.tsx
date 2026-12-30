'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Icon } from '@/components/ui/icon';
import { t } from '@/i18n';
import { speechRecognitionConstructor, type SpeechRecognitionLike } from '@/lib/dictation';

// Dictates into a note: the phone's speech recognition in Greek turns spoken words into text, which
// is handed to the form as each phrase is recognized. Nothing is shown when the browser cannot do it.
// Speech goes to the browser's own recognizer, not to this app.
export function DictateButton({ onSpoken }: { onSpoken: (text: string) => void }) {
  // The server renders nothing; the browser reports whether it can recognize speech on its first render.
  const supported = useSyncExternalStore(
    () => () => {},
    () => speechRecognitionConstructor(window) !== null,
    () => false,
  );
  const [listening, setListening] = useState(false);
  const [failed, setFailed] = useState(false);
  const recognizer = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => () => recognizer.current?.abort(), []);

  if (!supported) return null;

  function start() {
    const Recognition = speechRecognitionConstructor(window);
    if (!Recognition) return;
    const instance = new Recognition();
    instance.lang = 'el-GR';
    instance.continuous = true;
    instance.interimResults = false;
    instance.onresult = (event) => {
      for (let index = event.resultIndex; index < event.results.length; index++) {
        const result = event.results[index];
        if (result.isFinal) onSpoken(result[0].transcript);
      }
    };
    instance.onerror = (event) => {
      if (event.error !== 'no-speech' && event.error !== 'aborted') setFailed(true);
    };
    instance.onend = () => {
      recognizer.current = null;
      setListening(false);
    };
    recognizer.current = instance;
    setFailed(false);
    setListening(true);
    instance.start();
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => (listening ? recognizer.current?.stop() : start())}
        className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-lg font-semibold text-ink"
      >
        <Icon name="mic" className="size-6" />
        {listening ? t('dictation.stop') : t('dictation.start')}
      </button>
      {listening ? (
        <p aria-live="polite" className="text-muted">
          {t('dictation.listening')}
        </p>
      ) : null}
      {failed ? (
        <p role="alert" className="text-danger">
          {t('dictation.error')}
        </p>
      ) : null}
    </div>
  );
}
