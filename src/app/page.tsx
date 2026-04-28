'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  ArrowRight, 
  Sparkles, 
  Database, 
  Cpu, 
  Workflow,
  Search,
  Zap,
  Eye,
  ShoppingBag,
  User,
  Globe,
  ChevronRight,
  Code2,
  Layers,
  GitBranch,
  Brain,
  Palette,
  BarChart3
} from 'lucide-react';

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
};

const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md z-40 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-sm flex items-center justify-center">
              <span className="text-white font-light text-sm">A</span>
            </div>
            <span className="font-light text-lg">VibeFit</span>
          </div>
          <div className="flex items-center gap-8">
            <Link href="/style-engine" className="text-sm text-gray-600 hover:text-black transition-colors">
              Try Demo
            </Link>
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-sm text-gray-600 hover:text-black transition-colors"
            >
              <GitBranch className="w-5 h-5" />
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden">
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 via-white to-gray-50" />
        
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="relative max-w-6xl mx-auto text-center z-10"
        >
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mb-6"
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full text-sm text-gray-600">
              <Sparkles className="w-4 h-4" />
              AI-Powered Fashion Intelligence
            </span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-light tracking-tight text-gray-900 mb-6"
          >
            Your Closet,<br />
            <span className="font-normal">Reimagined by AI</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto mb-8 md:mb-12 px-4 sm:px-0"
          >
            Transform your existing wardrobe into personalized outfits using advanced AI 
            that understands your style, body type, and occasions.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link 
              href="/style-engine"
              className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-black text-white rounded-sm hover:bg-gray-900 transition-all hover:gap-3 text-sm sm:text-base"
            >
              Try the Stylist
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link 
              href="/closet"
              className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-white text-black border border-gray-200 rounded-sm hover:bg-gray-50 transition-all text-sm sm:text-base"
            >
              View Demo Closet
            </Link>
          </motion.div>
        </motion.div>

        {/* Decorative Elements */}
        <motion.div
          animate={{ 
            y: [0, -20, 0],
            rotate: [0, 5, 0]
          }}
          transition={{ 
            duration: 6,
            repeat: Infinity,
            repeatType: "reverse"
          }}
          className="absolute top-20 right-10 w-64 h-64 bg-gradient-to-br from-gray-100 to-transparent rounded-full blur-3xl opacity-50"
        />
        <motion.div
          animate={{ 
            y: [0, 20, 0],
            rotate: [0, -5, 0]
          }}
          transition={{ 
            duration: 8,
            repeat: Infinity,
            repeatType: "reverse"
          }}
          className="absolute bottom-20 left-10 w-96 h-96 bg-gradient-to-tr from-gray-100 to-transparent rounded-full blur-3xl opacity-50"
        />
      </section>

      {/* Problem/Solution Section */}
      <section className="py-24 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <motion.div 
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={stagger}
            className="grid md:grid-cols-2 gap-16"
          >
            {/* Problem */}
            <motion.div variants={fadeInUp}>
              <div className="mb-6">
                <div className="w-12 h-12 bg-red-50 rounded-sm flex items-center justify-center mb-4">
                  <Eye className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="text-2xl font-light mb-4">The Problem</h3>
              </div>
              <div className="space-y-4 text-gray-600">
                <p className="leading-relaxed">
                  The average person wears only <span className="font-medium text-black">20% of their wardrobe</span> regularly. 
                  Decision fatigue each morning leads to the same outfit combinations, 
                  while perfectly good clothes remain forgotten.
                </p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 mt-1">•</span>
                    <span>"Nothing to wear" despite a full closet</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 mt-1">•</span>
                    <span>Impulse purchases that don't match existing pieces</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 mt-1">•</span>
                    <span>Wasted time and mental energy on daily decisions</span>
                  </li>
                </ul>
              </div>
            </motion.div>

            {/* Solution */}
            <motion.div variants={fadeInUp}>
              <div className="mb-6">
                <div className="w-12 h-12 bg-green-50 rounded-sm flex items-center justify-center mb-4">
                  <Sparkles className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-2xl font-light mb-4">The Solution</h3>
              </div>
              <div className="space-y-4 text-gray-600">
                <p className="leading-relaxed">
                  VibeFit uses <span className="font-medium text-black">AI-powered vector search</span> to understand 
                  your entire wardrobe and generate personalized outfit combinations based 
                  on your occasion, weather, and style preferences.
                </p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="text-green-500 mt-1">✓</span>
                    <span>Instant outfit recommendations from your actual clothes</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500 mt-1">✓</span>
                    <span>Body-type aware styling that flatters</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500 mt-1">✓</span>
                    <span>Smart purchase suggestions that complement your wardrobe</span>
                  </li>
                </ul>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Tech Showcase Section */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-light mb-4">The Tech Behind the Style</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              A sophisticated orchestration of modern AI technologies working seamlessly 
              to deliver personalized fashion intelligence.
            </p>
          </motion.div>

          <motion.div 
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={stagger}
            className="grid md:grid-cols-3 gap-8"
          >
            {/* Vector Search Card */}
            <motion.div 
              variants={fadeInUp}
              whileHover={{ y: -5 }}
              className="group bg-gradient-to-br from-gray-50 to-white p-8 rounded-sm border border-gray-100 hover:shadow-xl transition-all duration-500"
            >
              <div className="mb-6">
                <div className="w-12 h-12 bg-blue-50 rounded-sm flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors">
                  <Database className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-medium mb-2">Vector Search</h3>
                <p className="text-sm text-gray-600">Semantic wardrobe understanding</p>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Code2 className="w-4 h-4 text-gray-400" />
                  <span className="font-mono text-xs">OpenAI Embeddings</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Layers className="w-4 h-4 text-gray-400" />
                  <span className="font-mono text-xs">Supabase pgvector</span>
                </div>
                <p className="text-sm text-gray-600 pt-3 border-t border-gray-100">
                  Converts wardrobe items into high-dimensional vectors for intelligent matching 
                  based on style, color, and occasion compatibility.
                </p>
              </div>
            </motion.div>

            {/* AI Orchestration Card */}
            <motion.div 
              variants={fadeInUp}
              whileHover={{ y: -5 }}
              className="group bg-gradient-to-br from-gray-50 to-white p-8 rounded-sm border border-gray-100 hover:shadow-xl transition-all duration-500"
            >
              <div className="mb-6">
                <div className="w-12 h-12 bg-purple-50 rounded-sm flex items-center justify-center mb-4 group-hover:bg-purple-100 transition-colors">
                  <Workflow className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-xl font-medium mb-2">AI Orchestration</h3>
                <p className="text-sm text-gray-600">Multi-model pipeline</p>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <GitBranch className="w-4 h-4 text-gray-400" />
                  <span className="font-mono text-xs">n8n Workflow Engine</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Brain className="w-4 h-4 text-gray-400" />
                  <span className="font-mono text-xs">Gemini Pro Vision</span>
                </div>
                <p className="text-sm text-gray-600 pt-3 border-t border-gray-100">
                  Orchestrates the flow from user input through vector search, 
                  style rules, and creative AI generation for contextual recommendations.
                </p>
              </div>
            </motion.div>

            {/* Real-time RAG Card */}
            <motion.div 
              variants={fadeInUp}
              whileHover={{ y: -5 }}
              className="group bg-gradient-to-br from-gray-50 to-white p-8 rounded-sm border border-gray-100 hover:shadow-xl transition-all duration-500"
            >
              <div className="mb-6">
                <div className="w-12 h-12 bg-green-50 rounded-sm flex items-center justify-center mb-4 group-hover:bg-green-100 transition-colors">
                  <Zap className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-xl font-medium mb-2">Real-time RAG</h3>
                <p className="text-sm text-gray-600">Context-aware generation</p>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Search className="w-4 h-4 text-gray-400" />
                  <span className="font-mono text-xs">Retrieval Pipeline</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Cpu className="w-4 h-4 text-gray-400" />
                  <span className="font-mono text-xs">Edge Functions</span>
                </div>
                <p className="text-sm text-gray-600 pt-3 border-t border-gray-100">
                  Combines user preferences, wardrobe data, and style rules 
                  in real-time to generate personalized outfit recommendations.
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* Architecture Flow */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-16 p-8 bg-gray-50 rounded-sm"
          >
            <h4 className="text-center text-sm uppercase tracking-wider text-gray-500 mb-8">
              Request Flow Architecture
            </h4>
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 max-w-4xl mx-auto">
              {['User Input', 'Vector Search', 'Style Rules', 'AI Generation', 'Recommendation'].map((step, index) => (
                <React.Fragment key={step}>
                  <div className="text-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 mx-auto ${
                      index === 0 ? 'bg-black text-white' : 
                      index === 4 ? 'bg-green-600 text-white' : 
                      'bg-white border border-gray-300'
                    }`}>
                      {index + 1}
                    </div>
                    <span className="text-sm text-gray-600">{step}</span>
                  </div>
                  {index < 4 && (
                    <ChevronRight className="hidden md:block w-5 h-5 text-gray-400" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-light mb-4">Engineered for Intelligence</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Every feature is designed to understand and enhance your personal style journey.
            </p>
          </motion.div>

          <motion.div 
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={stagger}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {[
              {
                icon: <Eye className="w-5 h-5" />,
                title: 'Smart Digitization',
                description: 'AI-powered wardrobe cataloging with automatic categorization'
              },
              {
                icon: <User className="w-5 h-5" />,
                title: 'Body-Type Logic',
                description: 'Personalized recommendations based on your silhouette'
              },
              {
                icon: <ShoppingBag className="w-5 h-5" />,
                title: 'Affiliate Integration',
                description: 'Smart purchase suggestions that complement your wardrobe'
              },
              {
                icon: <BarChart3 className="w-5 h-5" />,
                title: 'Style Analytics',
                description: 'Track your style evolution and optimize your closet'
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                whileHover={{ y: -5 }}
                className="bg-white p-6 rounded-sm border border-gray-100 hover:shadow-lg transition-all duration-500"
              >
                <div className="w-10 h-10 bg-gray-100 rounded-sm flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-medium mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 bg-black text-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-light mb-4">
              Ready to Transform Your Wardrobe?
            </h2>
            <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
              Experience the future of personalized styling with AI that understands 
              your unique fashion sense.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="/style-engine"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-black rounded-sm hover:bg-gray-100 transition-all hover:gap-3"
              >
                Try the AI Stylist
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link 
                href="/onboarding"
                className="inline-flex items-center gap-2 px-8 py-4 bg-transparent text-white border border-gray-800 rounded-sm hover:bg-gray-900 transition-all"
              >
                Start Building Your Closet
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-white border-t border-gray-100">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-black rounded-sm flex items-center justify-center">
                <span className="text-white font-light text-sm">A</span>
              </div>
              <span className="font-light text-lg">VibeFit</span>
            </div>
            
            <div className="flex items-center gap-6">
              <a 
                href="https://ankitapatil.dev" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-black transition-colors"
              >
                <Globe className="w-4 h-4" />
                ankitapatil.dev
              </a>
              <a 
                href="https://github.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-black transition-colors"
              >
                <GitBranch className="w-4 h-4" />
                GitHub
              </a>
            </div>
          </div>
          
          <div className="mt-8 pt-8 border-t border-gray-100 text-center text-sm text-gray-500">
            <p>Built with Next.js, Supabase, and AI • Engineered for the future of fashion</p>
          </div>
        </div>
      </footer>
    </div>
  );
}