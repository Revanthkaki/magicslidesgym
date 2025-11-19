import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserData, Gender, Goal, Level } from '../types';
import { ChevronRight, ChevronLeft, Activity, User, MapPin, AlertCircle } from 'lucide-react';

interface Props {
  onComplete: (data: UserData) => void;
  isLoading: boolean;
}

const initialData: UserData = {
  name: '',
  age: 25,
  gender: Gender.MALE,
  height: 175,
  weight: 75,
  goal: Goal.BUILD_MUSCLE,
  level: Level.INTERMEDIATE,
  location: 'Gym',
  dietary: [],
  injuries: ''
};

// Defined outside the component to prevent focus loss on re-render
const InputField = ({ label, type = "text", value, onChange, placeholder, min }: any) => (
  <div>
    <label className="block text-xs font-bold text-gym-400 uppercase tracking-wider mb-2">{label}</label>
    <input 
      type={type} 
      value={value}
      onChange={onChange}
      min={min}
      className="w-full bg-black/30 border border-white/10 rounded-xl p-4 focus:ring-2 focus:ring-gym-500 focus:border-transparent focus:outline-none text-white placeholder-gray-500 transition-all backdrop-blur-sm"
      placeholder={placeholder}
    />
  </div>
);

const SelectButton = ({ selected, onClick, children }: any) => (
  <button
    onClick={onClick}
    className={`p-4 rounded-xl text-left border transition-all w-full flex items-center justify-between group ${
      selected 
        ? 'border-gym-500 bg-gym-500/20 text-white shadow-[0_0_20px_rgba(56,167,99,0.2)]' 
        : 'border-white/10 bg-black/20 text-gray-400 hover:bg-black/40 hover:border-white/20'
    }`}
  >
    {children}
    {selected && <div className="w-2 h-2 rounded-full bg-gym-500 shadow-[0_0_10px_#38a763]" />}
  </button>
);

const Onboarding: React.FC<Props> = ({ onComplete, isLoading }) => {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<UserData>(initialData);

  const updateData = (field: keyof UserData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const toggleDietary = (item: string) => {
    const current = data.dietary;
    if (current.includes(item)) {
      updateData('dietary', current.filter(i => i !== item));
    } else {
      updateData('dietary', [...current, item]);
    }
  };

  const steps = [
    {
      title: "Identity",
      subtitle: "Tell us about the athlete within.",
      icon: <User className="w-6 h-6 text-gym-400" />,
      content: (
        <div className="space-y-6">
          <InputField 
            label="Full Name"
            value={data.name}
            onChange={(e: any) => updateData('name', e.target.value)}
            placeholder="e.g. David Goggins"
          />
          <div className="grid grid-cols-2 gap-4">
            <InputField 
              label="Age"
              type="number"
              value={data.age}
              onChange={(e: any) => updateData('age', parseInt(e.target.value))}
              min="10"
            />
            <div>
              <label className="block text-xs font-bold text-gym-400 uppercase tracking-wider mb-2">Gender</label>
              <select 
                value={data.gender}
                onChange={(e) => updateData('gender', e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl p-4 focus:ring-2 focus:ring-gym-500 text-white appearance-none"
              >
                {Object.values(Gender).map(g => <option key={g} value={g} className="bg-dark-900">{g}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <InputField 
              label="Height (cm)"
              type="number"
              value={data.height}
              onChange={(e: any) => updateData('height', parseInt(e.target.value))}
            />
            <InputField 
              label="Weight (kg)"
              type="number"
              value={data.weight}
              onChange={(e: any) => updateData('weight', parseInt(e.target.value))}
            />
          </div>
        </div>
      )
    },
    {
      title: "Objective",
      subtitle: "What are you striving to achieve?",
      icon: <Activity className="w-6 h-6 text-gym-400" />,
      content: (
        <div className="space-y-6">
          <div>
            <div className="grid grid-cols-1 gap-3">
              {Object.values(Goal).map(g => (
                <SelectButton key={g} selected={data.goal === g} onClick={() => updateData('goal', g)}>
                  <span className="font-medium">{g}</span>
                </SelectButton>
              ))}
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Baseline",
      subtitle: "Assess your current capabilities.",
      icon: <Activity className="w-6 h-6 text-gym-400" />,
      content: (
        <div className="space-y-6">
          <div>
            <div className="grid grid-cols-1 gap-3">
              {Object.values(Level).map(l => (
                <SelectButton key={l} selected={data.level === l} onClick={() => updateData('level', l)}>
                   <span className="font-medium">{l}</span>
                </SelectButton>
              ))}
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Environment",
      subtitle: "Where will the work be done?",
      icon: <MapPin className="w-6 h-6 text-gym-400" />,
      content: (
        <div className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-gym-400 uppercase tracking-wider mb-3">Training Ground</label>
            <div className="grid grid-cols-2 gap-3">
              {['Gym', 'Home'].map(l => (
                <SelectButton key={l} selected={data.location === l} onClick={() => updateData('location', l)}>
                  <span className="font-medium mx-auto">{l}</span>
                </SelectButton>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-gym-400 uppercase tracking-wider mb-3">Fueling Strategy</label>
            <div className="grid grid-cols-2 gap-2">
              {['Vegetarian', 'Vegan', 'Keto', 'Paleo', 'Gluten-Free', 'No Dairy'].map(d => (
                <button
                  key={d}
                  onClick={() => toggleDietary(d)}
                  className={`p-3 rounded-lg text-sm border transition-all ${
                    data.dietary.includes(d) 
                      ? 'border-gym-500 bg-gym-500/20 text-white' 
                      : 'border-white/10 bg-black/20 text-gray-400 hover:bg-black/40'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Constraints",
      subtitle: "Any obstacles we need to navigate around?",
      icon: <AlertCircle className="w-6 h-6 text-gym-400" />,
      content: (
        <div className="space-y-6">
          <div>
             <label className="block text-xs font-bold text-gym-400 uppercase tracking-wider mb-2">Injuries or Limitations</label>
            <textarea
              value={data.injuries}
              onChange={(e) => updateData('injuries', e.target.value)}
              className="w-full h-32 bg-black/30 border border-white/10 rounded-xl p-4 focus:ring-2 focus:ring-gym-500 focus:outline-none text-white resize-none placeholder-gray-500 backdrop-blur-sm"
              placeholder="e.g. Lower back pain, bad knees..."
            />
          </div>
        </div>
      )
    }
  ];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(s => s + 1);
    } else {
      onComplete(data);
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(s => s - 1);
  };

  return (
    <div className="w-full bg-dark-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-gym-600/20 flex items-center justify-center border border-gym-500/30 text-gym-500">
          {steps[step].icon}
        </div>
        <div>
          <h2 className="text-2xl font-display font-bold text-white uppercase tracking-wide">{steps[step].title}</h2>
          <p className="text-sm text-gray-400">{steps[step].subtitle}</p>
        </div>
      </div>

      <div className="mb-8 flex gap-1">
         {steps.map((_, i) => (
             <div 
               key={i} 
               className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= step ? 'bg-gym-500 shadow-[0_0_10px_#38a763]' : 'bg-dark-700'}`} 
             />
         ))}
      </div>

      <AnimatePresence mode='wait'>
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="min-h-[300px]"
        >
          {steps[step].content}
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-between mt-8 pt-6 border-t border-white/5">
        <button
          onClick={handleBack}
          disabled={step === 0}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-colors ${
            step === 0 ? 'opacity-0 cursor-default' : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <ChevronLeft className="w-5 h-5" />
          Back
        </button>
        <button
          onClick={handleNext}
          disabled={isLoading}
          className="flex items-center gap-2 px-8 py-4 bg-gym-600 hover:bg-gym-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-gym-900/40 hover:shadow-gym-900/60 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
        >
          {isLoading ? 'Processing...' : step === steps.length - 1 ? 'Generate Protocol' : 'Next Step'}
          {!isLoading && <ChevronRight className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
};

export default Onboarding;