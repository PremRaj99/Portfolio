'use client';

import { useState } from 'react';
import Image from 'next/image';
import { FiGithub, FiExternalLink, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { motion } from 'framer-motion';
import Show_Feast from '@/public/images/Show_Feast.png';
import Tooltip from '../common/Tooltip';

type ProjectItem = {
  id: string;
  title: string;
  description: string;
  image: string;
  showcase?: boolean;
  github?: string;
  demo?: string;
  tags: string[];
  featured?: boolean;
};

const projects: ProjectItem[] = [
  {
    id: 'strat-ai',
    title: 'Strat AI — Crypto Market Research Terminal',
    description:
      'An AI-powered research terminal for crypto markets. It combines real-time charts, market scanning, and pre-trade analysis with live monitoring of trade setups.',
    image: '/projects/strat-ai-showcase.webp',
    showcase: true,
    demo: 'https://stratai.live',
    tags: ['AI Analysis', 'Real-Time Market Data', 'TradingView'],
    featured: true,
  },
  {
    id: 'physiobuddies',
    title: 'PhysioBuddies — Healthcare SaaS Platform',
    description:
      'Multi-tenant healthcare SaaS engineered for patient management and recovery tracking. Designed database isolation and indexed MongoDB query pipelines to reduce response latencies down to <50ms for practitioner analytics.',
    image: '/projects/physiobuddies-showcase.webp',
    showcase: true,
    github: 'https://github.com/PremRaj99/PhysioBuddies-Monorepo',
    demo: 'https://physiobuddies.in',
    tags: ['MERN Stack', 'TypeScript', 'MongoDB Indexing', 'Multi-Tenant', 'Express'],
    featured: true,
  },
  {
    id: 'deera-games',
    title: 'Deera Games — Game Top-Up Store',
    description:
      'An e-commerce storefront for buying in-game credits and digital vouchers for titles such as Mobile Legends and PUBG Mobile.',
    image: '/projects/deera-games-banner-showcase.webp',
    showcase: true,
    demo: 'https://deeragames.in',
    tags: ['React', 'Node.js', 'E-Commerce', 'Game Top-Ups'],
    featured: true,
  },
  {
    id: 'yogalife',
    title: 'YogaLife Kolkata — Booking & Storefront',
    description:
      'High-converting studio storefront built with Next.js SSG/ISR, integrated with Razorpay/Stripe APIs and automated scheduling. Optimized asset prefetching to achieve sub-second page loads.',
    image: '/projects/yogalife-studio-showcase.webp',
    showcase: true,
    github: 'https://github.com/PremRaj99/Yogalife-Kolkata',
    demo: 'https://yogalifekolkata.com/',
    tags: ['Next.js', 'React', 'ISR Rendering', 'Payment Gateways', 'Tailwind CSS'],
    featured: false,
  },
  {
    id: 'naya-savera-parivar',
    title: 'Naya Savera Parivar — Trust Management Website',
    description:
      'A bilingual website and management portal for a charitable trust. Visitors can explore notices and events in English or Hindi, while administrators manage donation receipts, cash and bank records, and monthly reports.',
    image: '/projects/naya-savera-parivar-showcase.webp',
    showcase: true,
    demo: 'https://nsp.premraj.online',
    tags: ['Next.js', 'Supabase', 'Bilingual', 'Trust Accounting'],
    featured: false,
  },
  {
    id: 'schoolerp',
    title: 'School ERP — Institutional Management System',
    description:
      'A comprehensive mono-repo School ERP system built for organizations, featuring Attendance Management, Fee Management, Academic Management, Exam Management, and Result Declaration — all from a unified admin dashboard with role-based access for admins, teachers, students, and parents.',
    image: '/projects/schoolerp-showcase.webp',
    showcase: true,
    github: 'https://github.com/PremRaj99/School-ERP',
    demo: 'https://erp.premraj.online/',
    tags: ['Mono Repo', 'MERN Stack', 'RBAC', 'ERP System', 'TypeScript'],
    featured: false,
  },
  {
    id: 'videocall',
    title: 'WebRTC Video Call & Real-Time Chat',
    description:
      'Implemented peer-to-peer WebRTC mesh routing paired with Socket.io signaling servers on a Node.js microservices architecture, maintaining sub-100ms video frame synchronization.',
    image: '/projects/videocall.png',
    github: 'https://github.com/PremRaj99/Web-RTC-Video-Call',
    tags: ['WebRTC', 'Socket.io', 'Node.js', 'Microservices', 'React'],
    featured: false,
  },
  {
    id: 'emerginet',
    title: 'EmergiNet — Emergency Dispatch System',
    description:
      'Designed a real-time emergency dispatch engine leveraging MongoDB GeoJSON spatial indexing to calculate dynamic proximity matches between drivers and repair providers within seconds.',
    image: '/projects/emerginet-showcase.webp',
    showcase: true,
    github: 'https://github.com/PremRaj99/EmergiNet-Frontend',
    tags: ['React', 'Node.js', 'GeoJSON Indexing', 'MongoDB', 'REST API'],
    featured: false,
  },
];

export default function Project() {
  const [showAllSecondary, setShowAllSecondary] = useState(false);

  const featuredProjects = projects.filter((p) => p.featured);
  const secondaryProjects = projects.filter((p) => !p.featured);

  return (
    <div className="relative overflow-hidden">
      {/* Section Header */}
      <div className="mb-10 flex flex-col items-center text-center sm:mb-16">
        <div className="mb-2 flex items-center gap-2">
          <Image
            src={Show_Feast}
            alt="Signature Element"
            className="h-6 w-6 rounded-full border border-white/10 object-cover"
          />
          <span className="text-xs font-semibold tracking-wider text-orange-400 uppercase">
            Projects
          </span>
        </div>
        <h2 className="text-2xl font-extrabold text-white sm:text-4xl">
          Featured Work & Applications
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-xs text-neutral-400 sm:mt-3 sm:text-sm">
          A selection of full-stack web applications, real-time tools, and software projects I have
          engineered.
        </p>
      </div>

      {/* FEATURED SHOWCASES */}
      <div className="flex flex-col gap-10 sm:gap-14 lg:gap-18">
        {featuredProjects.map((project, index) => {
          const isEven = index % 2 === 0;

          return (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.25, delay: index * 0.05 }}
              className={`flex flex-col items-center gap-6 sm:gap-8 lg:gap-10 ${
                isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'
              }`}
            >
              <div className="group relative w-full lg:w-3/5">
                <Tooltip text={project.title} touchTrigger="tap">
                  <div
                    tabIndex={0}
                    className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/10 bg-neutral-950/60 shadow-[0_0_30px_rgba(0,0,0,0.8)] transition-all duration-300 group-hover:border-orange-500/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-400"
                  >
                    <Image
                      src={project.image}
                      alt={`${project.title} ${project.showcase ? 'on a laptop and phone' : 'project cover'}`}
                      fill
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      sizes="(max-width: 1023px) 100vw, 60vw"
                    />
                  </div>
                </Tooltip>
              </div>

              {/* Content Info */}
              <div className="flex w-full flex-col items-start lg:w-2/5">
                <span className="text-xs font-semibold text-orange-400 uppercase">
                  Project 0{index + 1}
                </span>

                <h3 className="mt-1.5 text-xl font-bold text-white sm:text-2xl">{project.title}</h3>

                <p className="mt-2.5 text-xs leading-relaxed text-neutral-300 sm:text-sm">
                  {project.description}
                </p>

                {/* Tech Stack Badges */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="rounded-md border border-neutral-800 bg-neutral-900/90 px-2.5 py-1 text-xs font-medium text-neutral-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Direct Action Buttons */}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {project.demo && (
                    <a
                      href={project.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-semibold text-black transition-all hover:bg-orange-400"
                    >
                      <span>Live Demo</span>
                      <FiExternalLink size={14} />
                    </a>
                  )}

                  {project.github && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 rounded-xl border border-neutral-700 bg-neutral-900/90 px-4 py-2.5 text-xs font-semibold text-neutral-200 transition-all hover:border-neutral-500 hover:bg-neutral-800 hover:text-white"
                    >
                      <FiGithub size={14} />
                      <span>Source Code</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* SECONDARY PROJECTS SECTION */}
      <div className="mt-12 sm:mt-16">
        {!showAllSecondary ? (
          <div className="flex flex-col items-center justify-center text-center">
            <button
              type="button"
              onClick={() => setShowAllSecondary(true)}
              className="group flex cursor-pointer items-center gap-2 rounded-xl border border-orange-500/40 bg-neutral-900/90 px-6 py-3 text-xs font-semibold text-orange-400 transition-all hover:bg-orange-500 hover:text-black active:scale-95"
            >
              <span>View More Projects</span>
              <FiChevronDown
                size={18}
                className="transition-transform duration-200 group-hover:translate-y-0.5"
              />
            </button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <h3 className="mb-6 text-center text-lg font-bold text-white sm:mb-8 sm:text-xl">
              More Projects & Lab Work
            </h3>

            <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
              {secondaryProjects.map((project) => (
                <motion.div
                  key={project.id}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2 }}
                  className="group flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-neutral-950/40 transition-all hover:border-orange-500/40 hover:bg-neutral-950/80"
                >
                  {/* Image Preview */}
                  <Tooltip text={project.title} touchTrigger="tap">
                    <div
                      tabIndex={0}
                      className="relative aspect-video w-full overflow-hidden bg-black focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-400"
                    >
                      <Image
                        src={project.image}
                        alt={`${project.title} ${project.showcase ? 'on a laptop and phone' : 'project cover'}`}
                        fill
                        className={`object-cover transition-transform duration-300 group-hover:scale-105 ${
                          project.showcase ? 'object-center' : 'object-top'
                        }`}
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                      {!project.showcase && (
                        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent opacity-80" />
                      )}
                    </div>
                  </Tooltip>

                  {/* Content Body */}
                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div>
                      <h4 className="text-sm font-bold text-white transition-colors group-hover:text-orange-300">
                        {project.title}
                      </h4>
                      <p className="mt-2 text-xs leading-relaxed text-neutral-400">
                        {project.description}
                      </p>
                    </div>

                    <div className="mt-5">
                      {/* Tech Tags */}
                      <div className="mb-3 flex flex-wrap gap-1.5">
                        {project.tags.map((tag, tagIdx) => (
                          <span
                            key={tagIdx}
                            className="rounded border border-neutral-800 bg-neutral-900/90 px-2 py-0.5 text-[11px] font-medium text-neutral-400"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-4 border-t border-neutral-800/80 pt-3">
                        {project.demo && (
                          <a
                            href={project.demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs font-semibold text-orange-400 transition-colors hover:text-orange-300"
                          >
                            <span>Live Demo</span>
                            <FiExternalLink size={12} />
                          </a>
                        )}

                        {project.github && (
                          <a
                            href={project.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs font-medium text-neutral-400 transition-colors hover:text-white"
                          >
                            <FiGithub size={12} />
                            <span>Code</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllSecondary(false)}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-700 bg-neutral-900 px-5 py-2.5 text-xs font-semibold text-neutral-300 transition-all hover:bg-neutral-800 active:scale-95"
              >
                <span>Show Less</span>
                <FiChevronUp size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
