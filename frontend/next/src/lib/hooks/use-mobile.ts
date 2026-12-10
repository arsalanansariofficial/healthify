import { useEffect, useState } from 'react';

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState<undefined | boolean>();

  useEffect(() => {
    function onChange() {
      setIsMobile(window.innerWidth < 768);
    }

    const mql = window.matchMedia(`(max-width: ${768 - 1}px)`);
    mql.addEventListener('change', onChange);

    return () => mql.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}
