import React from 'react';
import { MessageSquare, Plus, History, Settings, HelpCircle, Trash2, Menu } from 'lucide-react';
import { Chat } from '../types';
import { cn } from '../lib/utils';

interface SidebarProps {
  chats: Chat[];
  currentChatId: string | null;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onDeleteChat: (id: string) => void;
  onClearAll: () => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onOpenActivity: () => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  chats, 
  currentChatId, 
  onNewChat, 
  onSelectChat, 
  onDeleteChat,
  onClearAll,
  onOpenSettings,
  onOpenHelp,
  onOpenActivity,
  isOpen,
  setIsOpen
}) => {
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-72 bg-gemini-sidebar transform transition-all duration-300 ease-in-out flex flex-col",
        isOpen ? "translate-x-0" : "-translate-x-full",
        !isOpen && "lg:w-0 lg:opacity-0 lg:pointer-events-none"
      )}>
        <div className="p-4">
          <button 
            onClick={onNewChat}
            className="flex items-center gap-3 w-full p-3 rounded-full bg-gray-800/50 hover:bg-gray-700/50 text-gray-300 transition-colors text-sm font-medium"
          >
            <Plus size={20} />
            <span>New chat</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 space-y-1">
          <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Recent
          </div>
          {chats.map((chat) => (
            <div 
              key={chat.id}
              className={cn(
                "group flex items-center gap-3 p-3 rounded-full cursor-pointer transition-all text-sm",
                currentChatId === chat.id 
                  ? "bg-blue-900/20 text-blue-400" 
                  : "text-gray-300 hover:bg-gemini-hover"
              )}
              onClick={() => {
                onSelectChat(chat.id);
                if (window.innerWidth < 1024) setIsOpen(false);
              }}
            >
              <MessageSquare size={18} className="flex-shrink-0" />
              <span className="flex-1 truncate">{chat.title}</span>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteChat(chat.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-opacity"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-gray-800 space-y-1">
          <button 
            onClick={onClearAll}
            className="flex items-center gap-3 w-full p-3 rounded-full text-gray-300 hover:bg-red-900/20 hover:text-red-400 transition-colors text-sm"
          >
            <Trash2 size={18} />
            <span>Clear conversations</span>
          </button>
          <button 
            onClick={onOpenHelp}
            className="flex items-center gap-3 w-full p-3 rounded-full text-gray-300 hover:bg-gemini-hover transition-colors text-sm"
          >
            <HelpCircle size={18} />
            <span>Help</span>
          </button>
          <button 
            onClick={onOpenActivity}
            className="flex items-center gap-3 w-full p-3 rounded-full text-gray-300 hover:bg-gemini-hover transition-colors text-sm"
          >
            <History size={18} />
            <span>Activity</span>
          </button>
          <button 
            onClick={onOpenSettings}
            className="flex items-center gap-3 w-full p-3 rounded-full text-gray-300 hover:bg-gemini-hover transition-colors text-sm"
          >
            <Settings size={18} />
            <span>Settings</span>
          </button>
        </div>
      </aside>
    </>
  );
};
