import React, { useEffect, useState } from 'react';
import { motion, useSpring, useTransform } from 'motion/react';
import { TRUST_STATS } from '../../constants';

const Counter = ({ value, suffix }: { value: number; suffix: string }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    const duration = 2000;
    const stepTime = Math.abs(Math.floor(duration / end));
    
    if (end === 0) return;

    let timer = setInterval(() => {
      start += Math.ceil(end / 100);
      if (start >= end) {
        setDisplayValue(end);
        clearInterval(timer);
      } else {
        setDisplayValue(start);
      }
    }, stepTime > 10 ? stepTime : 10);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <div className="text-3xl md:text-5xl font-black text-white italic tracking-tighter">
      {displayValue.toLocaleString()}{suffix}
    </div>
  );
};

export const TrustCounters = () => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
      {TRUST_STATS.map((stat, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="text-center"
        >
          <Counter value={stat.value} suffix={stat.suffix} />
          <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.2em] text-cyan-400 mt-2">
            {stat.label}
          </p>
        </motion.div>
      ))}
    </div>
  );
};
