"use client";

import { motion } from "framer-motion";
import { Coffee, Pizza, Utensils } from "lucide-react";
import Image from "next/image";
// import Link from "next/link";
// import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";

// interface ShopQRPageProps {
//   shopName: string;
//   shopId: string;
//   shopImage?: string;
// }

const ShopQRPage = () => {
  const [foodIcons, setFoodIcons] = useState<
    {
      id: number;
      Icon: React.ComponentType;
      x: number;
      y: number;
      size: number;
      opacity: number;
      rotation: number;
      delay: number;
    }[]
  >([]);

  // Generate random food icons for the background
  useEffect(() => {
    const icons = [];
    const iconComponents = [Coffee, Utensils, Pizza];

    for (let i = 0; i < 20; i++) {
      const Icon =
        iconComponents[Math.floor(Math.random() * iconComponents.length)];
      icons.push({
        id: i,
        Icon,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 20 + 10,
        opacity: Math.random() * 0.3 + 10,
        rotation: Math.random() * 360,
        delay: Math.random() * 5,
      });
    }

    setFoodIcons(icons);
  }, []);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.5,
        when: "beforeChildren",
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 300, damping: 24 },
    },
  } as const;

//   const qrValue = `${process.env.NEXT_PUBLIC_BASE_URL}/shop/${shopId}`;

  return (
    <div className="relative flex justify-center items-center bg-cover bg-center bg-[url(/images/bg-qr.png)] bg-no-repeat min-h-screen overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-primary/10 to-background/5 z-0">
        {/* <div className="absolute inset-0 bg-[url(/images/fast-food.png)] opacity-5"></div> */}

        {/* Animated Food Icons */}
        {/* {foodIcons.map((icon) => (
          <motion.div
            key={icon.id}
            className="absolute text-primary/20"
            style={{
              top: `${icon.y}%`,
              left: `${icon.x}%`,
              opacity: icon.opacity,
              rotate: icon.rotation,
            }}
            animate={{
              y: [0, -20, 0],
              rotate: [icon.rotation, icon.rotation + 10, icon.rotation],
            }}
            transition={{
              duration: 5 + icon.delay,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          >
            <icon.Icon />
          </motion.div>
        ))} */}

        {/* Animated Gradient Circles */}
        <div className="absolute top-1/4 -left-20 w-80 h-80 bg-primary/20 rounded-full filter blur-3xl animate-blob"></div>
        <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-secondary/20 rounded-full filter blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute top-3/4 left-1/3 w-80 h-80 bg-accent/10 rounded-full filter blur-3xl animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative w-[550px] z-10 px-4">
        {/* Animated Food Icons */}
        {foodIcons.map((icon) => (
          <motion.div
            key={icon.id}
            className="absolute w-[400px] z-20 text-primary/20"
            style={{
              top: `${icon.y}%`,
              left: `${icon.x}%`,
              opacity: icon.opacity,
              rotate: icon.rotation,
            }}
            animate={{
              y: [0, -20, 0],
              rotate: [icon.rotation, icon.rotation + 10, icon.rotation],
            }}
            transition={{
              duration: 5 + icon.delay,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          >
            <icon.Icon />
          </motion.div>
        ))}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="overflow-hidden"
        >
          <motion.div
            className=" rounded-3xl overflow-hidden border-4 border-white/20 backdrop-blur-lg bg-gradient-to-br from-[#0093E9] to-[#80D0C7]"
            transition={{ duration: 0.3 }}
          >
            <div className="relative h-40 bg-gradient-to-r from-[#4E71FF] to-[#0077B6] rounded-sm flex items-center justify-center overflow-hidden">
              {/* <div className="absolute inset-0 bg-[url('/images/fast-food.png')] opacity-10"></div> */}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#FF6B6B]/50"></div>
              <div className="text-center relative z-10">
                <span className="text-5xl bg-transparent text-[#E5C70C] font-mono mb-2 drop-shadow-lg">{"CHAPPAN DUKAN"}</span>
                <p className="text-white/90 font-medium">Scan to view menu and place order</p>
              </div>
            </div>

            <div className="rounded-lg mt-10 mb-7 backdrop-blur-sm">
              <motion.div variants={itemVariants} className="px-14">
                <motion.div
                  variants={itemVariants}
                  className="flex w-[400px] h-[400px] bg-[#E8F9FF] justify-center items-center p-4 rounded-2xl shadow-lg border-gray-100"
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Image
                    alt={"qrcode"}
                    src={"/images/56qr.png"}
                    width={400}
                    height={400}
                    className="bg-transparent rounded-xl"
                  />
                </motion.div>

              </motion.div>
                <div
                  
                  className="flex bg-transparent items-center justify-center gap-2 text-gray-600 p-3 overflow-hidden rounded-lg"
                >
                  {/* <QrCode className="w-5 h-5 text-[#FF6B6B]" /> */}
                  <span className="bg-transparentr text-white mt-4 font-thin">From Kitchen to Customer – Effortless Ordering with OrderEasy</span>
                </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default ShopQRPage; 