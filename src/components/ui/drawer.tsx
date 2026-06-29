'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import { X } from 'lucide-react';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  children,
  className = '',
}) => {
  // Prevent background scrolling when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const dragControls = useDragControls();

  const handleDragEnd = (
    event: unknown,
    info: { offset: { x: number; y: number }; velocity: { x: number; y: number } }
  ) => {
    // If dragged down more than 100px or dragged down fast, close it
    if (info.offset.y > 100 || info.velocity.y > 500) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-[3px] z-50 transition-opacity"
          />

          {/* Drawer Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            drag="y"
            dragDirectionLock
            dragControls={dragControls}
            dragListener={false} // Drag only from the header handle
            dragConstraints={{ top: 0 }}
            dragElastic={{ top: 0, bottom: 0.8 }}
            onDragEnd={handleDragEnd}
            className={`fixed bottom-0 left-0 right-0 max-h-[94%] bg-slate-900 border-t border-slate-800 rounded-t-[2rem] shadow-2xl z-50 flex flex-col overflow-hidden outline-none ${className}`}
          >
            {/* Drag Handle & Header */}
            <div 
              className="w-full pt-3 pb-2 flex flex-col items-center cursor-grab active:cursor-grabbing touch-none select-none"
              onPointerDown={(e) => dragControls.start(e)}
            >
              {/* Pill Handle */}
              <div className="w-12 h-1.5 bg-slate-700 rounded-full mb-3" />
              
              {/* Header Title */}
              <div className="w-full px-6 flex items-center justify-between">
                {title ? (
                  <h3 className="text-lg font-semibold text-slate-100">{title}</h3>
                ) : (
                  <div />
                )}
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-colors"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-6 pb-10 custom-scrollbar">
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
