// src/components/Footer.tsx
import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-gray-800 mt-12 py-8 text-center">
      <div className="max-w-4xl mx-auto px-4">
        <p className="text-white font-semibold text-lg">
          Built by Aditya Sapru
        </p>
        <p className="text-gray-400 text-sm mt-1">
          Online Fitness Coach • Personalized Training & Nutrition
        </p>
        
        <div className="mt-6">
          <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold mb-3">
            For coaching, consultations, or queries
          </p>
          <div className="flex items-center justify-center gap-4 sm:gap-6 text-sm">
            <a 
              href="https://instagram.com/aditya._.sapru" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-gray-300 hover:text-green-400 hover:underline transition-all duration-200"
            >
              @aditya._.sapru
            </a>
            <span className="text-gray-700">|</span>
            <a 
              href="tel:+919021893695" 
              className="text-gray-300 hover:text-green-400 hover:underline transition-all duration-200"
            >
              +91 90218 93695
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
