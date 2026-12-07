import { animate, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { formatNumber } from '../format.ts';

/**
 * Angka yang menghitung naik saat muncul. Nilai akhir dirender tak terlihat di
 * belakangnya supaya lebar elemen tidak berubah-ubah selama animasi.
 */
export function CountUp({
  value,
  format = formatNumber,
}: {
  value: number;
  format?: (value: number) => string;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const controls = animate(0, value, {
      duration: 1.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: setCurrent,
    });
    return () => controls.stop();
  }, [value, reduceMotion]);

  const final = format(value);
  return (
    <span className="inline-grid tabular-nums">
      <span className="invisible col-start-1 row-start-1">{final}</span>
      <span aria-hidden="true" className="col-start-1 row-start-1">
        {reduceMotion ? final : format(current)}
      </span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
