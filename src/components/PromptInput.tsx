import React, { useState, useRef, useEffect } from 'react';
import { Send, Image, Mic, Plus } from 'lucide-react';
import { cn } from '../lib/utils';

interface PromptInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export const PromptInput: React.FC<PromptInputProps> = ({ onSend, disabled }) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (input.trim() && !disabled) {
      onSend(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-6">
      <form 
        onSubmit={handleSubmit}
        className={cn(
          "relative flex items-end gap-2 bg-gray-100 dark:bg-gemini-sidebar rounded-3xl p-2 pl-4 transition-all focus-within:ring-2 focus-within:ring-blue-500/50",
          disabled && "opacity-50"
        )}
      >
        <button type="button" className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
          <Plus size={20} />
        </button>
        
        <textarea
          ref={textareaRef}
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter a prompt here"
          className="flex-1 bg-transparent border-none focus:ring-0 py-2 resize-none text-sm md:text-base dark:text-white placeholder-gray-500"
          disabled={disabled}
        />

        <div className="flex items-center gap-1 pr-2">
          <button type="button" className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
            <Image size={20} />
          </button>
          <button type="button" className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
            <Mic size={20} />
          </button>
          <button 
            type="submit" 
            disabled={!input.trim() || disabled}
            className={cn(
              "p-2 rounded-full transition-all",
              input.trim() && !disabled 
                ? "text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20" 
                : "text-gray-400 cursor-not-allowed"
            )}
          >
            <Send size={20} />
          </button>
        </div>
      </form>
      <p className="text-[10px] text-center text-gray-500 mt-2">
        IndAi may display inaccurate info, including about people, so double-check its responses. <a href="#" className="underline">Your privacy and IndAi Apps</a>
      </p>
    </div>
  );
};
