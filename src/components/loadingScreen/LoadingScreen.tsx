"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const LoadingScreen = ({ message = "Loading" }: { message?: string }) => {
  const [dots, setDots] = useState("");

  // Animate dots dynamically (like "Loading.", "Loading..", "Loading...")
  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length < 3 ? prev + "." : ""));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-transparent text-black w-screen">
      {/* Rotating Loader */}
      <motion.div
        className="w-16 h-16 border-t-4 border-blue-500 border-solid rounded-full animate-spin"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
      />

      {/* Loading Text Animation */}
      <motion.p
        className="mt-4 text-lg font-semibold"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ repeat: Infinity, duration: 1, ease: "easeInOut" }}
      >
        {message}
        {dots}
      </motion.p>
    </div>
  );
};

export default LoadingScreen;
