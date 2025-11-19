import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, Image as ImageIcon } from 'lucide-react';
import { generateVisual } from '../services/geminiService';

interface Props {
  prompt: string | null;
  onClose: () => void;
}

const ImageModal: React.FC<Props> = ({ prompt, onClose }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (prompt) {
      setLoading(true);
      setError(null);
      setImageUrl(null);
      
      generateVisual(prompt)
        .then(setImageUrl)
        .catch(() => setError("Could not generate image. Try again."))
        .finally(() => setLoading(false));
    }
  }, [prompt]);

  if (!prompt) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-dark-900 border border-dark-700 rounded-2xl overflow-hidden max-w-3xl w-full shadow-2xl"
        >
          <div className="flex items-center justify-between p-4 border-b border-dark-700">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-gym-500" />
              {prompt}
            </h3>
            <button onClick={onClose} className="p-2 hover:bg-dark-800 rounded-full transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="aspect-video bg-dark-950 flex items-center justify-center relative overflow-hidden">
            {loading && (
              <div className="flex flex-col items-center gap-3 text-gym-400">
                <Loader2 className="w-10 h-10 animate-spin" />
                <span className="text-sm font-medium animate-pulse">Visualizing your success...</span>
              </div>
            )}

            {error && (
              <div className="text-red-400 text-center px-4">
                <p>{error}</p>
              </div>
            )}

            {imageUrl && (
              <motion.img
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                src={imageUrl}
                alt={prompt}
                className="w-full h-full object-cover"
              />
            )}
            
            <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
          </div>

          <div className="p-4 bg-dark-900 text-sm text-gray-400">
            Generated with Gemini Imagen. Specific details may vary.
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ImageModal;