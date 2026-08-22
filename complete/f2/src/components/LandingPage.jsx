import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Sparkles, Zap, Layers, Globe } from 'lucide-react';
import Chatbot from './Chatbot';

const fadeIn = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const MagneticButton = ({ children, onClick, className }) => {
  const buttonRef = useRef(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!buttonRef.current) return;
    const { clientX, clientY } = e;
    const { left, top, width, height } = buttonRef.current.getBoundingClientRect();
    const x = (clientX - (left + width / 2)) * 0.3;
    const y = (clientY - (top + height / 2)) * 0.3;
    setPosition({ x, y });
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <motion.button
      ref={buttonRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: 'spring', stiffness: 150, damping: 15, mass: 0.1 }}
      onClick={onClick}
      className={className}
    >
      {children}
    </motion.button>
  );
};

export default function LandingPage({ setActiveTab }) {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, -200]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[calc(100vh-160px)] flex flex-col justify-center items-center px-4 overflow-hidden">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="text-center z-10 w-full max-w-5xl mx-auto"
        >
          <motion.div variants={fadeIn} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-glass border border-border mb-8 backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-accent" />
            <span className="text-sm font-medium text-text-primary uppercase tracking-wider">Welcome to the future</span>
          </motion.div>
          
          <motion.h1 
            variants={fadeIn}
            className="text-6xl md:text-8xl lg:text-9xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-text-primary to-text-muted mb-6"
          >
            GlobeTrotter
          </motion.h1>
          
          <motion.p 
            variants={fadeIn}
            className="max-w-2xl mx-auto text-xl text-text-secondary mb-12"
          >
            Experience seamless travel planning with intelligent insights, stunning visuals, and a touch of magic. Your next journey begins here.
          </motion.p>
          
          <motion.div variants={fadeIn} className="flex flex-wrap justify-center gap-4">
            <MagneticButton 
              onClick={() => setActiveTab('builder')}
              className="group relative inline-flex items-center justify-center px-8 py-4 bg-text-primary text-bg-main rounded-full text-lg font-medium overflow-hidden transition-all hover:scale-105"
            >
              <span className="relative z-10 flex items-center gap-2">
                Start Building <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
              <div className="absolute inset-0 bg-accent translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out rounded-full" />
            </MagneticButton>
            
            <MagneticButton 
              onClick={() => setActiveTab('about')}
              className="group relative inline-flex items-center justify-center px-8 py-4 bg-glass border border-border text-text-primary rounded-full text-lg font-medium overflow-hidden transition-all hover:scale-105 hover:bg-glass-hover"
            >
              <span className="relative z-10 flex items-center gap-2">
                Our Story
              </span>
            </MagneticButton>
          </motion.div>
        </motion.div>

        {/* Decorative elements */}
        <motion.div 
          style={{ y }}
          className="absolute inset-0 pointer-events-none z-0 opacity-50 flex items-center justify-center"
        >
          <div className="absolute w-[40vw] h-[40vw] bg-accent/20 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2 mix-blend-screen" />
          <div className="absolute w-[30vw] h-[30vw] bg-purple-500/20 rounded-full blur-[100px] translate-x-1/4 translate-y-1/4 mix-blend-screen" />
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-4 md:px-8 max-w-[1200px] mx-auto w-full">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {[
            { icon: Zap, title: "Lightning Fast", desc: "Plan entire itineraries in seconds with our intelligent builder. No more endless tabs and spreadsheets." },
            { icon: Layers, title: "Seamless UI", desc: "Immersive, glassmorphic design that feels native and fluid. Built with attention to every pixel." },
            { icon: Globe, title: "Global Reach", desc: "Discover hidden gems and popular spots across the world with our integrated city and activity search." },
          ].map((feature, i) => (
            <motion.div
              key={i}
              variants={fadeIn}
              whileHover={{ y: -10, transition: { duration: 0.3 } }}
              className="p-8 rounded-3xl bg-glass border border-border backdrop-blur-xl relative overflow-hidden group cursor-pointer"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-glass-hover flex items-center justify-center mb-6 border border-border transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 group-hover:border-accent/50">
                  <feature.icon className="w-6 h-6 text-text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-text-primary mb-3">{feature.title}</h3>
                <p className="text-text-secondary leading-relaxed">{feature.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>
      <Chatbot />
    </div>
  );
}
