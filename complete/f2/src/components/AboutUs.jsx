import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
};

export default function AboutUs() {
  const { scrollYProgress } = useScroll();
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, 60]);

  return (
    <div className="min-h-screen px-4 md:px-8 max-w-[1100px] mx-auto w-full">
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-24 py-8"
      >
        {/* Header Section */}
        <section className="text-center md:text-left flex flex-col md:flex-row items-center gap-8 lg:gap-12 pt-12">
          <motion.div variants={item} className="flex-1 z-10">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tighter text-text-primary mb-5 leading-[1.1]">
              Redefining <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-purple-500 to-accent bg-[length:200%_auto] animate-[gradient_4s_linear_infinite]">Exploration</span>
            </h1>
            <p className="text-lg text-text-secondary max-w-lg leading-relaxed">
              We blend cutting-edge design with powerful technology to craft travel experiences that feel intuitive, seamless, and completely yours.
            </p>
          </motion.div>
          <motion.div variants={item} style={{ y: y1 }} className="flex-1 w-full relative max-w-sm mx-auto md:max-w-none">
             <div className="aspect-[4/5] rounded-[2rem] bg-glass border border-border overflow-hidden relative group shadow-xl">
                <img 
                  src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=1000&auto=format&fit=crop" 
                  alt="Explore the world" 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-60" />
             </div>
          </motion.div>
        </section>

        {/* Philosophy Section */}
        <section className="relative z-10 pb-20">
          <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
             <motion.div style={{ y: y2 }} className="order-2 md:order-1 aspect-square rounded-[2rem] bg-glass border border-border overflow-hidden relative group shadow-xl">
               <img 
                 src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=1000&auto=format&fit=crop" 
                 alt="Scenic travel" 
                 className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
               />
               <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
               <div className="absolute bottom-6 left-6 right-6">
                 <h3 className="text-2xl font-bold text-white tracking-tight">Innovation at Core</h3>
               </div>
             </motion.div>
             <div className="order-1 md:order-2 flex flex-col gap-6">
                <div>
                  <h2 className="text-4xl font-bold tracking-tight text-text-primary mb-4">Our Philosophy</h2>
                  <p className="text-lg text-text-secondary leading-relaxed">
                    We believe that software should not just be functional, but a joy to use. Inspired by leading creative studios, we pay attention to the micro-interactions, the typography, and the flow of information.
                  </p>
                </div>
                <div className="h-px w-full bg-border" />
                <ul className="space-y-4">
                  {[
                    { title: 'Craftsmanship', desc: 'Every pixel is placed with intention.' },
                    { title: 'Performance', desc: 'Fluid animations running seamlessly.' },
                    { title: 'Purpose', desc: 'Design that solves real travel problems.' }
                  ].map((li, i) => (
                    <li key={i} className="flex gap-4">
                      <div className="w-10 h-10 rounded-full bg-glass border border-border flex items-center justify-center shrink-0">
                        <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                      </div>
                      <div>
                        <h4 className="text-md font-bold text-text-primary">{li.title}</h4>
                        <p className="text-sm text-text-secondary">{li.desc}</p>
                      </div>
                    </li>
                  ))}
                </ul>
             </div>
          </motion.div>
        </section>

      </motion.div>
    </div>
  );
}
