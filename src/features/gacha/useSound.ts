import { useEffect, useState } from 'react';
import { createSound } from './sound';

const STORAGE_KEY = 'wishdishes.rung-rinh.nhac';

/** HA-09: mặc định tắt, nhớ lựa chọn trên máy này. */
export function useSound() {
  const [sound] = useState(createSound);
  const [on, setOn] = useState(() => localStorage.getItem(STORAGE_KEY) === '1');

  // Trình duyệt chỉ cho phát tiếng sau một cú chạm, nên lựa chọn cũ chờ tới cú chạm đầu.
  useEffect(() => {
    if (!on) {
      sound.setOn(false);
      return;
    }
    const wake = () => sound.setOn(true);
    window.addEventListener('click', wake, { capture: true, once: true });
    window.addEventListener('keydown', wake, { capture: true, once: true });
    return () => {
      window.removeEventListener('click', wake, { capture: true });
      window.removeEventListener('keydown', wake, { capture: true });
    };
  }, [on, sound]);

  useEffect(() => () => sound.close(), [sound]);

  const toggle = () => {
    // Bật ngay trong cú chạm này.
    sound.setOn(!on);
    localStorage.setItem(STORAGE_KEY, on ? '0' : '1');
    setOn(!on);
  };
  return { sound, on, toggle };
}
