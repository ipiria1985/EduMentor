import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BrainCircuit } from "lucide-react";

export function Scene5() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 400),
      setTimeout(() => setPhase(2), 1200),
    ];
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center px-[5%]"
      initial={{ scale: 1.2, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div
        className="flex items-center gap-[3%] mb-[6%]"
        initial={{ y: 30, opacity: 0 }}
        animate={phase >= 1 ? { y: 0, opacity: 1 } : { y: 30, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
      >
        <div className="w-[14%] aspect-square rounded-2xl bg-gradient-to-br from-[#6333e8] to-purple-600 flex items-center justify-center shadow-lg shadow-[#6333e8]/30">
          <BrainCircuit className="text-white w-[55%] h-[55%]" />
        </div>
        <span className="font-extrabold text-[6cqw] tracking-tight">EduMentor</span>
      </motion.div>

      <motion.div
        className="text-center"
        initial={{ scale: 0.9, opacity: 0, filter: "blur(10px)" }}
        animate={phase >= 2 ? { scale: 1, opacity: 1, filter: "blur(0px)" } : { scale: 0.9, opacity: 0, filter: "blur(10px)" }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <h2 className="text-[7cqw] font-black text-white leading-none mb-[2%]">
          Besplatno. Uvijek.
        </h2>
        <p className="text-[3cqw] text-white/60 font-medium">
          Tvoj AI mentor za školu.
        </p>
      </motion.div>
    </motion.div>
  );
}
