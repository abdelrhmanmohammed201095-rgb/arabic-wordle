import { useEffect, useState } from 'react';
export function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try { const v = localStorage.getItem(key); if (v) return JSON.parse(v); } catch {}
    return typeof initial === 'function' ? initial() : initial;
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }, [key, value]);
  return [value, setValue];
}
