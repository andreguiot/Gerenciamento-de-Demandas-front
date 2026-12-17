import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export function useFocoFragmento<T extends HTMLElement>(id: string) {
  const { hash, key } = useLocation();
  const elemento = useRef<T>(null);

  useEffect(() => {
    if (hash === '#' + id) {
      elemento.current?.focus({ preventScroll: true });
      elemento.current?.scrollIntoView({ block: 'start' });
    }
  }, [hash, id, key]);

  return elemento;
}
