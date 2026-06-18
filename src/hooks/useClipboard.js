import { useState, useCallback } from 'react';

const useClipboard = (timeoutDuration = 2000) => {
  const [copied, setCopied] = useState(false);

  const copy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(text)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), timeoutDuration);
      })
      .catch((err) => {
        console.warn('Clipboard write failed:', err);
      });
  }, [timeoutDuration]);

  return [copied, copy];
};

export default useClipboard;
