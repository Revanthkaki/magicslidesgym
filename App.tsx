import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Onboarding from './components/Onboarding';
import PlanDisplay from './components/PlanDisplay';
import { FitnessPlan, UserData } from './types';
import { generateFitnessPlan } from './services/geminiService';
import { Loader2, ChevronRight, Bike, Activity, Zap } from 'lucide-react';

const MagicSlidesLogo = () => {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative w-12 h-12 flex items-center justify-center">
        <motion.div
          animate={{
            x: [-1, 1, -1],
            rotate: [0, 2, 0],
          }}
          transition={{
            duration: 0.2,
            repeat: Infinity,
            ease: "linear"
          }}
          className="relative z-10"
        >
          <div className="bg-gym-600 p-2.5 rounded-full shadow-lg shadow-gym-500/30 border border-gym-400/30">
            <Bike className="w-6 h-6 text-white" />
          </div>
        </motion.div>
        <motion.div
          animate={{
            opacity: [0, 0.5, 0],
            scale: [0.9, 1.1, 0.9],
            x: -10
          }}
          transition={{
            duration: 0.5,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute inset-0 bg-gym-400/30 rounded-full blur-md -z-10"
        />
      </div>
      <span className="text-2xl font-display font-bold uppercase tracking-wider">
        Magic<span className="text-gym-500 drop-shadow-[0_0_10px_rgba(56,167,99,0.5)]">Slides</span>
        <span className="text-sm ml-1 text-gray-400 lowercase font-sans font-normal">(gym)</span>
      </span>
    </div>
  );
};

const FloatingEmbers = () => {
  const embers = Array.from({ length: 6 });
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {embers.map((_, i) => (
        <motion.div
          key={i}
          initial={{ 
            y: "120vh", 
            x: Math.random() * 100 + "vw",
            opacity: 0 
          }}
          animate={{ 
            y: "-20vh", 
            opacity: [0, 0.4, 0],
            x: `calc(${Math.random() * 100 + "vw"} + ${Math.random() * 100 - 50}px)`
          }}
          transition={{ 
            duration: 12 + Math.random() * 8, 
            repeat: Infinity,
            delay: Math.random() * 10,
            ease: "linear"
          }}
          className="absolute w-1 h-1 bg-gym-500 rounded-full blur-[1px]"
        />
      ))}
    </div>
  );
};

const App: React.FC = () => {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [plan, setPlan] = useState<FitnessPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    const savedPlan = localStorage.getItem('magicslides_gym_plan');
    const savedUser = localStorage.getItem('magicslides_gym_user');
    
    if (savedPlan && savedUser) {
      try {
        setPlan(JSON.parse(savedPlan));
        setUserData(JSON.parse(savedUser));
        setHasStarted(true);
      } catch (e) {
        localStorage.clear();
      }
    }
  }, []);

  const handleOnboardingComplete = async (data: UserData) => {
    setUserData(data);
    setIsLoading(true);
    setError(null);
    try {
      const generatedPlan = await generateFitnessPlan(data);
      setPlan(generatedPlan);
      localStorage.setItem('magicslides_gym_plan', JSON.stringify(generatedPlan));
      localStorage.setItem('magicslides_gym_user', JSON.stringify(data));
    } catch (e: any) {
      setError(e.message || "Failed to generate plan. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerate = () => {
    if (window.confirm("Are you sure? This will clear your current plan.")) {
      setPlan(null);
      setUserData(null);
      localStorage.removeItem('magicslides_gym_plan');
      localStorage.removeItem('magicslides_gym_user');
      setHasStarted(false);
    }
  };

  const bgImage = "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop";

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center p-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 z-0">
            <img src={bgImage} className="w-full h-full object-cover opacity-20 blur-sm" alt="Background" />
            <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/80 to-dark-950/80" />
        </div>
        <FloatingEmbers />
        <div className="relative z-10 flex flex-col items-center">
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-gym-500 blur-2xl opacity-20 rounded-full animate-pulse-slow"></div>
              <Loader2 className="w-16 h-16 text-gym-500 animate-spin relative z-10" />
            </div>
            <h2 className="text-4xl font-display font-bold text-white mb-3 tracking-tight">Forging Your Legacy</h2>
            <p className="text-gray-400 max-w-md animate-pulse text-lg">
              Analyzing biometrics and constructing your elite protocol...
            </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-950 text-white font-sans selection:bg-gym-500 selection:text-white relative overflow-x-hidden">
      {!plan && (
        <div className="fixed inset-0 z-0">
          <img src={bgImage} className="w-full h-full object-cover opacity-40" alt="Background" />
          <div className="absolute inset-0 bg-gradient-to-r from-dark-950 via-dark-950/90 to-dark-950/60" />
          <FloatingEmbers />
        </div>
      )}

      <div className="relative z-10 container mx-auto px-4 py-8 min-h-screen flex flex-col">
        <header className="flex justify-between items-center mb-8">
            <MagicSlidesLogo />
        </header>

        <AnimatePresence mode='wait'>
            {!hasStarted && !plan ? (
                <motion.div 
                    key="landing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-20"
                >
                    <div className="flex-1 max-w-2xl text-center lg:text-left">
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gym-500/10 border border-gym-500/20 text-gym-400 text-sm font-medium mb-6"
                        >
                            <Zap className="w-4 h-4" />
                            <span>AI-Powered Elite Training</span>
                        </motion.div>
                        <motion.h1 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="text-5xl lg:text-7xl font-display font-bold leading-tight mb-6"
                        >
                            Unlock Your <br/>
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-gym-400 to-gym-600">True Potential</span>
                        </motion.h1>
                        <p className="text-xl text-gray-400 mb-10 leading-relaxed max-w-xl mx-auto lg:mx-0">
                            Stop guessing. Start evolving. Get a hyper-personalized workout and nutrition plan generated by advanced AI.
                        </p>
                        <motion.button
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            onClick={() => setHasStarted(true)}
                            className="group relative px-8 py-4 bg-gym-600 hover:bg-gym-500 text-white rounded-xl font-bold text-lg transition-all shadow-lg shadow-gym-900/30 overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                            <span className="relative flex items-center gap-2">
                                Start Your Transformation
                                <ChevronRight className="w-5 h-5" />
                            </span>
                        </motion.button>
                    </div>

                    <div className="hidden lg:block flex-1 relative h-[600px] w-full max-w-xl">
                        <motion.div 
                            animate={{ y: [0, -20, 0] }}
                            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute top-0 right-10 w-64 h-80 rounded-2xl overflow-hidden border-4 border-dark-800 shadow-2xl"
                        >
                            <img src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=800&auto=format&fit=crop" alt="Training" className="w-full h-full object-cover" />
                        </motion.div>
                        <motion.div 
                            animate={{ y: [0, 20, 0] }}
                            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                            className="absolute bottom-20 left-0 w-64 h-64 rounded-2xl overflow-hidden border-4 border-dark-800 shadow-2xl z-10"
                        >
                             <img src="https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=800&auto=format&fit=crop" alt="Nutrition" className="w-full h-full object-cover" />
                        </motion.div>
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.8 }}
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-dark-800/90 backdrop-blur-md border border-dark-700 p-4 rounded-xl shadow-xl z-20 flex items-center gap-4"
                        >
                            <div className="bg-gym-500/20 p-3 rounded-full">
                                <Activity className="w-6 h-6 text-gym-500" />
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 uppercase tracking-wider">Status</p>
                                <p className="font-bold text-white">System Online</p>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>
            ) : !plan ? (
                <motion.div
                    key="onboarding"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    className="max-w-2xl mx-auto w-full pt-8"
                >
                    <div className="mb-8 flex items-center gap-4 text-sm text-gray-400 cursor-pointer hover:text-white transition-colors" onClick={() => setHasStarted(false)}>
                        <ChevronRight className="w-4 h-4 rotate-180" />
                        Back
                    </div>
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-xl text-red-400 mb-6 flex items-center gap-3">
                            <Activity className="w-5 h-5" />
                            {error}
                        </div>
                    )}
                    <Onboarding onComplete={handleOnboardingComplete} isLoading={isLoading} />
                </motion.div>
            ) : (
                <motion.div
                    key="plan"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="w-full"
                >
                     <PlanDisplay 
                        plan={plan} 
                        onRegenerate={handleRegenerate} 
                        userDataName={userData?.name || 'Athlete'}
                    />
                </motion.div>
            )}
        </AnimatePresence>
      </div>
      
      {!plan && (
        <footer className="relative z-10 text-center py-8 text-gray-500 text-sm">
            <p>© 2024 MagicSlides(Gym). Redefining Human Performance.</p>
        </footer>
      )}
    </div>
  );
};

export default App;