import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

export function Scene3() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500), // options stagger in
      setTimeout(() => setPhase(2), 1800), // select correct
      setTimeout(() => setPhase(3), 4000), // exit
    ];
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  const options = ["a = 1", "D = b² - 4ac", "x = -b"];

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center"
      initial={{ scale: 0.8, opacity: 0, rotateX: 20 }}
      animate={{ scale: 1, opacity: 1, rotateX: 0 }}
      exit={{ scale: 1.2, opacity: 0, filter: "blur(15px)" }}
      transition={{ type: "spring", stiffness: 200, damping: 25 }}
      style={{ perspective: 1000 }}
    >
      <div className="w-[50vw] bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-[3vw] shadow-2xl flex flex-col items-center">
        <motion.div
          className="text-white/60 font-semibold text-[1.4vw] mb-[1vw] tracking-wider uppercase"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Kviz znanja
        </motion.div>
        
        <motion.h2
          className="text-[2.5vw] font-bold text-white mb-[3vw] text-center leading-tight"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          Kako glasi formula za diskriminantu?
        </motion.h2>

        <div className="flex flex-col gap-[1.5vw] w-full">
          {options.map((opt, i) => {
            const isCorrect = i === 1;
            const isSelected = phase >= 2 && isCorrect;

            return (
              <motion.div
                key={i}
                className="relative w-full rounded-xl overflow-hidden"
                initial={{ opacity: 0, x: -30 }}
                animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
                transition={{ delay: phase >= 1 ? 0.4 + i * 0.15 : 0, type: "spring" }}
              >
                <motion.div
                  className={`w-full p-[1.5vw] border rounded-xl flex items-center justify-between text-[1.8vw] font-mono
                    ${isSelected ? "bg-green-500/20 border-green-500 text-green-400" : "bg-white/5 border-white/10 text-white/80"}
                  `}
                  animate={
                    isSelected
                      ? { scale: 1.05, backgroundColor: "rgba(34, 197, 94, 0.2)", borderColor: "rgba(34, 197, 94, 1)" }
                      : { scale: 1 }
                  }
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                >
                  {opt}
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0, rotate: -45 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring" }}
                    >
                      <CheckCircle2 className="text-green-500 w-[2.5vw] h-[2.5vw]" />
                    </motion.div>
                  )}
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
