import React, { useEffect, useRef, useState } from 'react';
import { useInView, animate } from 'motion/react';

const AnimatedNumber = ({ value, duration = 1.2, decimals = 0, suffix = '', prefix = '' }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!isInView) return;

    const numericValue = typeof value === 'number' ? value : parseFloat(value) || 0;
    const controls = animate(0, numericValue, {
      duration,
      ease: [0.25, 0.1, 0.25, 1],
      onUpdate: (latest) => {
        setDisplayValue(latest.toFixed(decimals));
      },
    });

    return () => controls.stop();
  }, [isInView, value, duration, decimals]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {displayValue}
      {suffix}
    </span>
  );
};

export default AnimatedNumber;

