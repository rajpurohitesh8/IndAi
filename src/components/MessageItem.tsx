import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message } from '../types';
import { cn } from '../lib/utils';
import { Sparkles, User } from 'lucide-react';

interface MessageItemProps {
  message: Message;
  isStreaming?: boolean;
}

export const MessageItem: React.FC<MessageItemProps> = ({ message, isStreaming }) => {
  const isUser = message.role === 'user';

  return (
    <div className={cn(
      "flex w-full gap-4 py-8 px-4 md:px-8 transition-colors",
      isUser ? "bg-transparent" : "bg-gray-50/50 dark:bg-white/[0.02]"
    )}>
      <div className="flex-shrink-0 mt-1">
        <div className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center",
          isUser ? "bg-indigo-600 text-white" : "bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 text-white"
        )}>
          {isUser ? <User size={18} /> : <Sparkles size={18} />}
        </div>
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="markdown-body dark:text-gray-200">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {message.content}
          </ReactMarkdown>
          {isStreaming && (
            <span className="inline-block w-2 h-4 ml-1 bg-blue-500 animate-pulse align-middle" />
          )}
        </div>
      </div>
    </div>
  );
};
