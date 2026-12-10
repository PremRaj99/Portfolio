'use client';

import Show_Yo from '@/public/images/Show_Yo.png';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { FaLinkedinIn, FaRocket, FaShieldAlt, FaWhatsapp } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import { FiCheckCircle, FiGithub } from 'react-icons/fi';
import Tooltip from '../common/Tooltip';
import HeroImageCard from './HeroImageCard';

export default function Hero() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="relative grid grid-cols-12 items-stretch gap-4 py-2 sm:gap-6 sm:py-4"
    >
      {/* Subtle Ambient Green Background Light Beam */}
      <div className="pointer-events-none absolute -top-10 right-1/3 h-60 w-60 rounded-full bg-emerald-500/10 blur-[90px]" />

      {/* Main Content Card */}
      <div className="col-span-12 flex flex-col justify-center gap-2 md:col-span-8 md:gap-6">
        <div>
          {/* Top Header Row */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Profile Avatar & Name */}
            <div className="flex items-center gap-3">
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full p-0.5 sm:h-12 sm:w-12">
                <Image
                  src={Show_Yo}
                  alt="Prem Raj - Full Stack Engineer"
                  className="h-full w-full rounded-full object-cover"
                  priority
                  sizes="(max-width: 640px) 40px, 48px"
                />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-bold text-white sm:text-lg">Prem Raj</span>
                  <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                    Online
                  </span>
                </div>
                <span className="text-xs font-medium text-orange-400">Full Stack Engineer</span>
              </div>
            </div>

            {/* Action Buttons & Social Links */}
            <div>
              <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                <Tooltip text="Browse my GitHub repositories" touchTrigger="hold">
                  <a
                    href="https://github.com/PremRaj99"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub Profile"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 text-neutral-300 transition-all duration-200 hover:bg-orange-500/10 hover:text-orange-400 sm:h-10 sm:w-10"
                  >
                    <FiGithub className="text-base sm:text-lg" />
                  </a>
                </Tooltip>
                <Tooltip text="View my LinkedIn profile" touchTrigger="hold">
                  <a
                    href="https://www.linkedin.com/in/premraj99"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn Profile"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 text-neutral-300 transition-all duration-200 hover:bg-orange-500/10 hover:text-orange-400 sm:h-10 sm:w-10"
                  >
                    <FaLinkedinIn className="text-base sm:text-lg" />
                  </a>
                </Tooltip>
                <Tooltip text="Find me on X" touchTrigger="hold">
                  <a
                    href="https://x.com/PremRaj0009"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="X Profile"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 text-neutral-300 transition-all duration-200 hover:bg-orange-500/10 hover:text-orange-400 sm:h-10 sm:w-10"
                  >
                    <FaXTwitter className="text-base sm:text-lg" />
                  </a>
                </Tooltip>

                {/* WhatsApp Button with Subtle Green Beam */}
                <div className="group/wa relative">
                  <div className="pointer-events-none absolute -inset-1 rounded-2xl bg-gradient-to-r from-emerald-500/30 to-emerald-400/20 opacity-75 blur-md transition-all duration-500 group-hover/wa:opacity-100 group-hover/wa:blur-lg" />
                  <Tooltip text="Start a WhatsApp chat" touchTrigger="hold">
                    <a
                      href="https://wa.me/916200103129"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="WhatsApp Direct Chat"
                      className="relative flex items-center gap-2 rounded-xl bg-emerald-500/20 px-3.5 py-2.5 text-sm font-semibold text-emerald-400 backdrop-blur-xs transition-all hover:bg-emerald-500/30 hover:text-emerald-300"
                    >
                      <FaWhatsapp size={16} />
                      <span>WhatsApp</span>
                    </a>
                  </Tooltip>
                </div>
              </div>
              <p className="mt-2 hidden text-xs leading-snug text-neutral-400 pointer-coarse:block">
                Press and hold a social button to see its tooltip.
              </p>
            </div>
          </div>

          {/* Primary H1 Headline */}
          <h1 className="mt-6 text-2xl leading-tight font-bold text-white sm:mt-8 sm:text-3xl lg:text-4xl">
            Building fast,{' '}
            <span className="bg-gradient-to-r from-orange-400 to-amber-600 bg-clip-text font-extrabold text-transparent">
              reliable
            </span>{' '}
            web applications and backends.
          </h1>

          {/* Value Proposition Description */}
          <p className="mt-3 max-w-2xl text-xs leading-relaxed text-neutral-300 sm:mt-4 sm:text-sm lg:text-base">
            Full-stack engineer specializing in Next.js, microservices, and event-driven
            architecture. I bridge high-performance backend engineering with refined, product-level
            UI/UX.
          </p>
        </div>

        {/* Feature Badges */}
        <div className="flex flex-wrap items-center gap-2 border-t border-white/5 pt-4 sm:pt-5">
          <div className="flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1 text-xs font-medium text-neutral-300">
            <FaRocket className="text-xs text-orange-400" />
            <span>Full-Stack Development</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1 text-xs font-medium text-neutral-300">
            <FiCheckCircle className="text-xs text-emerald-400" />
            <span>Payment Integrations</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1 text-xs font-medium text-neutral-300">
            <FaShieldAlt className="text-xs text-cyan-400" />
            <span>APIs & System Architecture</span>
          </div>
        </div>
      </div>

      {/* Signature Image Showcase Card Component */}
      <HeroImageCard />
    </motion.div>
  );
}
