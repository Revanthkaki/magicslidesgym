import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FitnessPlan, Meal } from '../types';
import { Dumbbell, Utensils, Download, RefreshCw, Pause, ChevronDown, Info, Flame, Headphones, StopCircle, Loader2 } from 'lucide-react';
import { generateSpeech, generateMotivation } from '../services/geminiService';
import ImageModal from './ImageModal';

declare global {
  interface Window {
    html2pdf: any;
    webkitAudioContext: typeof AudioContext;
  }
}

interface Props {
  plan: FitnessPlan;
  onRegenerate: () => void;
  userDataName: string;
}

const PlanDisplay: React.FC<Props> = ({ plan, onRegenerate, userDataName }) => {
  const [activeTab, setActiveTab] = useState<'workout' | 'diet'>('workout');
  const [expandedDay, setExpandedDay] = useState<string | null>('Day 1');
  const [modalPrompt, setModalPrompt] = useState<string | null>(null);
  const [quote, setQuote] = useState("Loading motivation...");
  
  // Audio State
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioMenuOpen, setAudioMenuOpen] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [audioSource, setAudioSource] = useState<AudioBufferSourceNode | null>(null);
  
  const audioMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    generateMotivation().then(setQuote);

    // Click outside listener for audio menu
    const handleClickOutside = (event: MouseEvent) => {
      if (audioMenuRef.current && !audioMenuRef.current.contains(event.target as Node)) {
        setAudioMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleExport = () => {
    const element = document.getElementById('plan-content');
    if (element && window.html2pdf) {
      const opt = {
        margin: 0.5,
        filename: `${userDataName}_MagicSlides_Plan.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
      };
      window.html2pdf().set(opt).from(element).save();
    } else {
      window.print();
    }
  };

  const stopAudio = () => {
    if (audioSource) {
      try { audioSource.stop(); } catch (e) {}
    }
    if (audioContext) {
      try { audioContext.close(); } catch (e) {}
    }
    setAudioSource(null);
    setAudioContext(null);
    setIsPlaying(false);
  };

  const playSection = async (section: 'workout' | 'diet') => {
    setAudioMenuOpen(false);
    stopAudio();
    setIsGeneratingAudio(true);

    try {
      let textToRead = "";
      
      if (section === 'workout') {
        textToRead = `Ready to train, ${userDataName}? Here is your workout protocol. `;
        plan.workoutPlan.forEach(day => {
          textToRead += ` ${day.day}. Focus on ${day.focus}. `;
          const exercises = day.exercises.map(e => `${e.name} for ${e.sets} sets`).join(", ");
          textToRead += `Exercises include: ${exercises}. `;
        });
      } else {
        textToRead = `Here is your nutrition strategy, ${userDataName}. `;
        plan.dietPlan.forEach(day => {
          textToRead += ` ${day.day}. `;
          textToRead += `Breakfast: ${day.meals.breakfast.name}. `;
          textToRead += `Lunch: ${day.meals.lunch.name}. `;
          textToRead += `Dinner: ${day.meals.dinner.name}. `;
        });
      }

      const audioBuffer = await generateSpeech(textToRead);
      
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const buffer = await ctx.decodeAudioData(audioBuffer);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      
      source.onended = () => setIsPlaying(false);
      source.start(0);
      
      setAudioContext(ctx);
      setAudioSource(source);
      setIsPlaying(true);
    } catch (e) {
      console.error("TTS Error", e);
      alert("Could not generate audio. Please try again.");
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      <ImageModal prompt={modalPrompt} onClose={() => setModalPrompt(null)} />
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-dark-700 pb-6">
        <div>
          <h1 className="text-4xl font-display font-bold text-white mb-2 uppercase tracking-wide">
            Magic<span className="text-gym-500">Slides</span> Plan
          </h1>
          <p className="text-gray-400">Prepared for <span className="text-white font-semibold">{userDataName}</span></p>
        </div>
        
        <div className="flex gap-2 no-print relative">
          {/* Audio Controls */}
          <div className="relative" ref={audioMenuRef}>
            {isPlaying ? (
              <button 
                onClick={stopAudio}
                className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/50 text-red-400 rounded-lg text-sm font-medium transition-colors animate-pulse"
              >
                <StopCircle className="w-4 h-4" />
                Stop Audio
              </button>
            ) : (
              <button 
                onClick={() => !isGeneratingAudio && setAudioMenuOpen(!audioMenuOpen)}
                disabled={isGeneratingAudio}
                className="flex items-center gap-2 px-4 py-2 bg-dark-800 hover:bg-dark-700 rounded-lg text-sm font-medium transition-colors border border-dark-700 text-gray-300"
              >
                {isGeneratingAudio ? <Loader2 className="w-4 h-4 animate-spin text-gym-500" /> : <Headphones className="w-4 h-4 text-gym-500" />}
                {isGeneratingAudio ? "Generating..." : "Listen"}
                {!isGeneratingAudio && <ChevronDown className={`w-3 h-3 transition-transform ${audioMenuOpen ? 'rotate-180' : ''}`} />}
              </button>
            )}

            <AnimatePresence>
              {audioMenuOpen && !isPlaying && !isGeneratingAudio && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full right-0 mt-2 w-48 bg-dark-800 border border-dark-700 rounded-xl shadow-2xl z-50 overflow-hidden"
                >
                  <button 
                    onClick={() => playSection('workout')}
                    className="w-full text-left px-4 py-3 hover:bg-dark-700 text-sm text-white border-b border-dark-700/50 flex items-center gap-2"
                  >
                    <Dumbbell className="w-4 h-4 text-gym-400" />
                    Workout Protocol
                  </button>
                  <button 
                    onClick={() => playSection('diet')}
                    className="w-full text-left px-4 py-3 hover:bg-dark-700 text-sm text-white flex items-center gap-2"
                  >
                    <Utensils className="w-4 h-4 text-gym-400" />
                    Nutrition Protocol
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-dark-800 hover:bg-dark-700 rounded-lg text-sm font-medium transition-colors border border-dark-700 text-gray-300"
          >
            <Download className="w-4 h-4" />
            PDF
          </button>
          <button 
            onClick={onRegenerate}
            className="flex items-center gap-2 px-4 py-2 bg-gym-600 hover:bg-gym-500 rounded-lg text-sm font-medium transition-colors text-white shadow-lg shadow-gym-900/20"
          >
            <RefreshCw className="w-4 h-4" />
            Regenerate
          </button>
        </div>
      </div>

      {/* Motivation Banner */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-gym-900/50 to-dark-900 border-l-4 border-gym-500 p-6 rounded-r-lg"
      >
        <div className="flex items-start gap-4">
          <div className="p-3 bg-gym-950/50 rounded-full">
            <Flame className="w-6 h-6 text-gym-500" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gym-400 uppercase tracking-wider mb-1">Daily Motivation</h3>
            <p className="text-xl font-display italic text-white">"{quote}"</p>
          </div>
        </div>
      </motion.div>

      {/* Content Container for PDF */}
      <div id="plan-content">
        {/* Tabs */}
        <div className="flex gap-1 bg-dark-800/50 p-1 rounded-xl mb-8 no-print">
          <button
            onClick={() => setActiveTab('workout')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'workout' 
                ? 'bg-gym-600 text-white shadow-lg shadow-gym-900/50' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Dumbbell className="w-5 h-5" />
            Workout Protocol
          </button>
          <button
            onClick={() => setActiveTab('diet')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'diet' 
                ? 'bg-gym-600 text-white shadow-lg shadow-gym-900/50' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Utensils className="w-5 h-5" />
            Nutrition Protocol
          </button>
        </div>

        {/* Plan Content */}
        <motion.div
          key={activeTab}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-4"
        >
          {activeTab === 'workout' ? (
            <div className="grid gap-4">
               {plan.workoutPlan.map((day, idx) => (
                 <motion.div key={idx} variants={itemVariants} className="bg-dark-800 border border-dark-700 rounded-xl overflow-hidden">
                   <button 
                    onClick={() => setExpandedDay(expandedDay === day.day ? null : day.day)}
                    className="w-full flex items-center justify-between p-5 text-left hover:bg-dark-700/50 transition-colors"
                   >
                     <div>
                       <h3 className="text-lg font-bold text-white font-display">{day.day}</h3>
                       <p className="text-sm text-gym-400 font-medium">{day.focus}</p>
                     </div>
                     <ChevronDown className={`w-5 h-5 text-gray-500 transition-transform ${expandedDay === day.day ? 'rotate-180' : ''}`} />
                   </button>
                   
                   {expandedDay === day.day && (
                     <div className="p-5 pt-0 border-t border-dark-700/50 bg-dark-900/30">
                       <div className="mt-4 space-y-3">
                         {day.exercises.map((ex, i) => (
                           <div key={i} className="group flex items-start justify-between p-3 rounded-lg hover:bg-dark-800 transition-colors border border-transparent hover:border-dark-700">
                             <div className="space-y-1">
                               <button 
                                onClick={(e) => { e.stopPropagation(); setModalPrompt(ex.name); }}
                                className="font-semibold text-white group-hover:text-gym-400 transition-colors text-left flex items-center gap-2"
                               >
                                 {ex.name}
                                 <Info className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                               </button>
                               <p className="text-xs text-gray-500">{ex.notes}</p>
                             </div>
                             <div className="text-right text-sm font-mono text-gray-300 bg-dark-950 px-2 py-1 rounded border border-dark-800">
                               {ex.sets} x {ex.reps}
                             </div>
                           </div>
                         ))}
                       </div>
                     </div>
                   )}
                 </motion.div>
               ))}
            </div>
          ) : (
            <div className="grid gap-6">
              {plan.dietPlan.map((day, idx) => (
                <motion.div key={idx} variants={itemVariants} className="bg-dark-800 border border-dark-700 rounded-xl p-6">
                  <h3 className="text-xl font-bold text-white font-display mb-4 border-b border-dark-700 pb-2">{day.day}</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {Object.entries(day.meals).map(([type, meal]: [string, Meal]) => (
                      <div key={type} className="bg-dark-900/50 p-4 rounded-lg border border-dark-700/50 hover:border-gym-500/30 transition-colors group">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-gym-500 uppercase tracking-wider">{type}</span>
                          <span className="text-xs font-mono text-gray-500">{meal.calories} kcal</span>
                        </div>
                        <button 
                          onClick={() => setModalPrompt(meal.name)}
                          className="font-semibold text-lg text-white mb-1 text-left group-hover:text-gym-400 transition-colors w-full"
                        >
                          {meal.name}
                        </button>
                        <p className="text-sm text-gray-400 mb-3 line-clamp-2">{meal.description}</p>
                        <div className="flex gap-3 text-xs text-gray-500 font-mono">
                          <span>P: {meal.protein}g</span>
                          <span>C: {meal.carbs}g</span>
                          <span>F: {meal.fats}g</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Tips */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="mt-8 grid md:grid-cols-2 gap-6 print-break">
          <div className="bg-dark-800 p-6 rounded-xl border border-dark-700">
             <h3 className="font-display font-bold text-lg text-white mb-4 flex items-center gap-2">
               <Info className="w-5 h-5 text-gym-500" />
               Coach's Tips
             </h3>
             <ul className="space-y-3">
               {plan.tips.map((tip, i) => (
                 <li key={i} className="flex items-start gap-3 text-sm text-gray-300">
                   <span className="block w-1.5 h-1.5 mt-1.5 rounded-full bg-gym-500 flex-shrink-0" />
                   {tip}
                 </li>
               ))}
             </ul>
          </div>
          <div className="bg-dark-800 p-6 rounded-xl border border-dark-700">
            <h3 className="font-display font-bold text-lg text-white mb-4">Plan Summary</h3>
            <p className="text-sm text-gray-300 leading-relaxed">{plan.motivation}</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PlanDisplay;