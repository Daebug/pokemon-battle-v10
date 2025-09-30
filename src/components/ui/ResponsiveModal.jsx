import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

/**
 * A responsive modal component that can be used throughout the application
 * @param {Object} props - Component props
 * @param {boolean} props.isOpen - Whether the modal is open
 * @param {Function} props.onClose - Function to call when modal is closed
 * @param {string} props.title - Modal title
 * @param {ReactNode} props.children - Modal content
 * @param {string} props.titleBgColor - Background color for the title bar (default: bg-blue-500)
 * @param {string} props.maxWidth - Max width of the modal (default: max-w-4xl)
 * @param {boolean} props.closeOnOutsideClick - Whether to close the modal when clicking outside (default: true)
 */
const ResponsiveModal = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  titleBgColor = "bg-blue-500", 
  maxWidth = "max-w-4xl",
  closeOnOutsideClick = true
}) => {
  const [isMounted, setIsMounted] = useState(false);
  
  useEffect(() => {
    setIsMounted(true);
    
    // Add escape key listener
    const handleEscKey = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    
    window.addEventListener('keydown', handleEscKey);
    return () => window.removeEventListener('keydown', handleEscKey);
  }, [isOpen, onClose]);
  
  if (!isMounted) return null;
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto"
        onClick={closeOnOutsideClick ? onClose : undefined}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className={`bg-white rounded-xl pixel-border overflow-hidden w-full ${maxWidth} max-h-[90vh] flex flex-col`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className={`${titleBgColor} text-white p-4 flex justify-between items-center`}>
            <h2 className="font-press-start text-base sm:text-lg">{title}</h2>
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-opacity-20 hover:bg-black transition-colors"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>
          
          {/* Content */}
          <div className="flex-grow overflow-auto">
            {children}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ResponsiveModal;