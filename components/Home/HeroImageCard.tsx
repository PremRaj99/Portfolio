'use client';

import { useState } from 'react';
import Prem_Raj_Photo from '@/public/images/Prem_Raj_Photo.jpg';
import Say_Hi from '@/public/images/Say_Hii.png';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';

export default function HeroImageCard() {
  const [showSayHi, setShowSayHi] = useState(false);

  return (
    <div className="group relative col-span-12 hidden min-h-[300px] items-center justify-center p-2 [perspective:1000px] sm:min-h-[340px] md:col-span-4 md:flex">
      <div
        onClick={() => setShowSayHi((prev) => !prev)}
        className="relative h-full w-full [transform:rotateY(-14deg)_rotateX(7deg)_rotate(-3deg)] cursor-pointer overflow-hidden rounded-3xl bg-neutral-950 shadow-2xl shadow-black/80 transition-all duration-700 ease-out [transform-style:preserve-3d] group-hover:[transform:rotateY(-3deg)_rotateX(2deg)_rotate(0deg)_scale(1.03)]"
        title="Click to toggle photo"
      >
        {/* Playing Card Inset Frame Line */}
        <div className="pointer-events-none absolute inset-1.5 z-20 rounded-[20px] border border-white/20" />

        {/* Interactive Hint Badge */}
        <div className="absolute top-3 right-3 z-30 flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-medium text-white/90 backdrop-blur-md transition-opacity">
          <span>{showSayHi ? 'Photo 📸' : 'Say Hi! 👋'}</span>
        </div>

        {/* Portrait / Say_Hi Image Swap with Motion */}
        <AnimatePresence mode="wait">
          <motion.div
            key={showSayHi ? 'say-hi' : 'portrait'}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="relative h-full w-full"
          >
            <Image
              src={showSayHi ? Say_Hi : Prem_Raj_Photo}
              alt={showSayHi ? 'Prem Raj Saying Hi' : 'Prem Raj - Full Stack Developer Portrait'}
              fill
              className={
                showSayHi
                  ? 'scale-85 object-contain p-6 transition-transform duration-700 group-hover:scale-90'
                  : 'object-cover object-top transition-transform duration-700 group-hover:scale-105'
              }
              priority
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </motion.div>
        </AnimatePresence>

        {/* Gradient Lighting & Vignette */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/85 via-black/20 to-black/10" />

        {/* Floating Bio Overlay */}
        <div className="absolute right-4 bottom-4 left-4 z-20 flex items-center justify-between rounded-xl bg-black/60 p-2.5 backdrop-blur-md">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-white">Prem Raj</span>
            <span className="text-[11px] text-neutral-300">
              {showSayHi ? 'Saying Hi! 👋' : 'Full Stack Engineer'}
            </span>
          </div>
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
        </div>
      </div>
    </div>
  );
}
