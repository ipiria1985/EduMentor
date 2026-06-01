import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Star } from "lucide-react";

export function Scene4() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1500),
      setTimeout(() => setPhase(3), 4000),
    ];
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center gap-[5%] px-[10%]"
      initial={{ opacity: 0, y: "20%" }}
      animate={{ opacity: 1, y: "0%" }}
      exit={{ opacity: 0, y: "-20%", filter: "blur(10px)" }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="w-full">
        <div className="flex justify-between items-end mb-[2%] text-white font-bold text-[3cqw]">
          <span>Razina 5</span>
          <span className="text-[#a855f7]">450 / 500 XP</span>
        </div>
        <div className="w-full h-[4%] bg-white/10 rounded-full overflow-hidden border border-white/5 shadow-inner" style={{ minHeight: 8 }}>
          <motion.div
            className="h-full bg-gradient-to-r from-[#6333e8] to-[#a855f7] rounded-full relative"
            initial={{ width: "40%" }}
            animate={phase >= 1 ? { width: "90%" } : { width: "40%" }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <motion.div
              className="absolute top-0 bottom-0 left-0 right-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
              animate={{ x: ["-100%", "200%"] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            />
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {phase >= 2 && (
          <motion.div
            className="flex flex-col items-center bg-white/10 backdrop-blur-md border border-white/20 px-[6%] py-[4%] rounded-3xl shadow-2xl relative"
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
          >
            {Array.from({ length: 10 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute top-1/2 left-1/2 w-[1.5%] aspect-square bg-yellow-400 rounded-full"
                initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                animate={{
                  x: `${(Math.random() - 0.5) * 200}%`,
                  y: `${(Math.random() - 0.5) * 200}%`,
                  scale: Math.random() * 1.5 + 0.5,
                  opacity: 0,
                }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            ))}

            <div className="w-[14%] aspect-square bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mb-[4%] shadow-[0_0_30px_rgba(250,204,21,0.4)]">
              <Trophy className="text-white w-[55%] h-[55%]" />
            </div>
            <h3 className="text-[4cqw] font-bold text-white mb-[1%]">Matematičar!</h3>
            <p className="text-[2.5cqw] text-white/70 flex items-center gap-[2%]">
              <Star className="text-yellow-400 w-[2.5cqw] h-[2.5cqw] fill-yellow-400" />
              +50 XP
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
