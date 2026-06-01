import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BrainCircuit } from "lucide-react";

export function Scene1() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setPhase(2), 600),
      setTimeout(() => setPhase(3), 2800),
    ];
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center bg-transparent px-[5%]"
      initial={{ opacity: 0, scale: 1.1 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div
        className="flex items-center justify-center w-[20%] aspect-square rounded-3xl bg-gradient-to-br from-[#6333e8] to-purple-600 shadow-2xl shadow-[#6333e8]/40 mb-[5%]"
        initial={{ scale: 0, rotate: -15, y: "15%" }}
        animate={
          phase >= 1
            ? { scale: 1, rotate: 0, y: 0 }
            : { scale: 0, rotate: -15, y: "15%" }
        }
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        <BrainCircuit className="text-white w-[50%] h-[50%]" />
      </motion.div>

      <div className="overflow-hidden w-full text-center">
        <motion.h1
          className="text-[5cqw] font-extrabold tracking-tight text-white leading-tight"
          initial={{ y: "100%" }}
          animate={phase >= 2 ? { y: 0 } : { y: "100%" }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
        >
          Učenje nikad nije bilo{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
            ovako lako.
          </span>
        </motion.h1>
      </div>
    </motion.div>
  );
}
