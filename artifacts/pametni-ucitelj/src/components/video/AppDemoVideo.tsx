import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Scene1 } from "./video_scenes/Scene1";
import { Scene2 } from "./video_scenes/Scene2";
import { Scene3 } from "./video_scenes/Scene3";
import { Scene4 } from "./video_scenes/Scene4";
import { Scene5 } from "./video_scenes/Scene5";

const SCENE_DURATIONS = [3500, 5000, 4500, 4500, 3500];

export default function AppDemoVideo() {
  const [currentScene, setCurrentScene] = useState(0);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    const advanceScene = () => {
      setCurrentScene((prev) => (prev + 1) % SCENE_DURATIONS.length);
    };

    timeoutId = setTimeout(advanceScene, SCENE_DURATIONS[currentScene]);

    return () => clearTimeout(timeoutId);
  }, [currentScene]);

  // Persistent midground layers config based on scene
  const bgBlobs = [
    { x: "10%", y: "20%", scale: 1.5, rotate: 0 },
    { x: "60%", y: "10%", scale: 1, rotate: 45 },
    { x: "30%", y: "60%", scale: 1.2, rotate: 90 },
    { x: "80%", y: "50%", scale: 0.8, rotate: 135 },
    { x: "50%", y: "40%", scale: 2, rotate: 180 },
  ];

  return (
    <div className="relative w-full aspect-video overflow-hidden rounded-2xl bg-[#0f0a1c] text-white">
      {/* Background layer */}
      <div className="absolute inset-0 z-0">
        <motion.div
          className="absolute w-[40vw] h-[40vw] rounded-full opacity-20 blur-3xl"
          style={{ background: "radial-gradient(circle, #6333e8, transparent)" }}
          animate={{
            x: ["-10%", "50%", "20%"],
            y: ["10%", "30%", "60%"],
            scale: [1, 1.2, 0.9],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute w-[30vw] h-[30vw] rounded-full opacity-15 blur-3xl right-0 bottom-0"
          style={{ background: "radial-gradient(circle, #a855f7, transparent)" }}
          animate={{
            x: ["10%", "-40%", "5%"],
            y: ["-10%", "-50%", "-20%"],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* Persistent shapes to add continuity */}
      <motion.div
        className="absolute w-[15vw] h-[15vw] rounded-full bg-[#6333e8]/30 blur-2xl z-10"
        animate={{
          left: bgBlobs[currentScene].x,
          top: bgBlobs[currentScene].y,
          scale: bgBlobs[currentScene].scale,
        }}
        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
      />
      
      <motion.div
        className="absolute w-[2vw] h-[2vw] border border-white/20 rounded-md z-10"
        animate={{
          left: ["80%", "20%", "70%", "10%", "50%"][currentScene],
          top: ["20%", "70%", "30%", "80%", "20%"][currentScene],
          rotate: bgBlobs[currentScene].rotate,
          opacity: currentScene === 4 ? 0 : 0.6,
        }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      />

      <div className="absolute inset-0 bg-noise opacity-[0.03] z-[5] pointer-events-none mix-blend-overlay" />

      {/* Main Content inside AnimatePresence */}
      <div className="absolute inset-0 z-20">
        <AnimatePresence mode="sync">
          {currentScene === 0 && <Scene1 key="scene1" />}
          {currentScene === 1 && <Scene2 key="scene2" />}
          {currentScene === 2 && <Scene3 key="scene3" />}
          {currentScene === 3 && <Scene4 key="scene4" />}
          {currentScene === 4 && <Scene5 key="scene5" />}
        </AnimatePresence>
      </div>
    </div>
  );
}
