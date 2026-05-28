import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BrainCircuit, User } from "lucide-react";

export function Scene2() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 400), // User message appears
      setTimeout(() => setPhase(2), 1200), // AI typing
      setTimeout(() => setPhase(3), 2000), // AI full response
      setTimeout(() => setPhase(4), 4500), // exit
    ];
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center"
      initial={{ x: "100%", opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: "-50%", opacity: 0, filter: "blur(10px)" }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="w-[60vw] bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-[2vw] shadow-2xl flex flex-col gap-[2vw]">
        
        {/* User Message */}
        <motion.div
          className="flex items-start gap-[1vw] self-end max-w-[80%]"
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={phase >= 1 ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 20, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
          <div className="bg-[#6333e8] text-white px-[2vw] py-[1.2vw] rounded-2xl rounded-tr-none text-[1.8vw] shadow-lg font-medium">
            Objasni mi kvadratne jednadžbe 🤔
          </div>
          <div className="w-[3vw] h-[3vw] rounded-full bg-white/10 flex items-center justify-center shrink-0">
            <User className="w-[1.5vw] h-[1.5vw] text-white/70" />
          </div>
        </motion.div>

        {/* AI Message Container */}
        <motion.div
          className="flex items-start gap-[1vw] max-w-[90%]"
          initial={{ opacity: 0 }}
          animate={phase >= 2 ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="w-[3vw] h-[3vw] rounded-full bg-gradient-to-br from-[#6333e8] to-purple-600 flex items-center justify-center shrink-0 shadow-lg shadow-[#6333e8]/30">
            <BrainCircuit className="w-[1.5vw] h-[1.5vw] text-white" />
          </div>
          <div className="bg-white/10 text-white px-[2vw] py-[1.2vw] rounded-2xl rounded-tl-none text-[1.8vw] shadow-lg border border-white/5 relative overflow-hidden min-h-[4.5vw]">
            
            {/* Typing Indicator */}
            {phase === 2 && (
              <motion.div className="flex gap-[0.4vw] items-center h-full">
                <motion.span className="w-[0.6vw] h-[0.6vw] bg-white/60 rounded-full" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} />
                <motion.span className="w-[0.6vw] h-[0.6vw] bg-white/60 rounded-full" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} />
                <motion.span className="w-[0.6vw] h-[0.6vw] bg-white/60 rounded-full" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }} />
              </motion.div>
            )}

            {/* Final Answer */}
            {phase >= 3 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-medium"
              >
                Kvadratna jednadžba ima oblik{" "}
                <span className="font-mono bg-[#6333e8]/40 px-[0.5vw] py-[0.2vw] rounded text-[#c0a3ff]">
                  ax² + bx + c = 0
                </span>
                .
              </motion.div>
            )}
          </div>
        </motion.div>

      </div>
    </motion.div>
  );
}
