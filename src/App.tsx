import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { MessageItem } from './components/MessageItem';
import { PromptInput } from './components/PromptInput';
import { Message, Chat } from './types';
import { geminiService } from './services/geminiService';
import { Menu, Sparkles, Settings as SettingsIcon, HelpCircle, History as HistoryIcon, Moon, Sun, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { Modal } from './components/Modal';

export default function App() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isActivityOpen, setIsActivityOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    }
    return 'dark';
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    fetchChats();
  }, []);

  useEffect(() => {
    if (currentChatId) {
      fetchMessages(currentChatId);
    } else {
      setMessages([]);
    }
  }, [currentChatId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingContent]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchChats = async () => {
    try {
      const res = await fetch('/api/chats');
      if (!res.ok) throw new Error('Failed to fetch chats');
      const data = await res.json();
      setChats(data);
    } catch (error) {
      console.error('Error fetching chats:', error);
    }
  };

  const fetchMessages = async (id: string) => {
    try {
      const res = await fetch(`/api/chats/${id}/messages`);
      if (!res.ok) throw new Error('Failed to fetch messages');
      const data = await res.json();
      setMessages(data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleNewChat = () => {
    setCurrentChatId(null);
    setMessages([]);
  };

  const handleSelectChat = (id: string) => {
    setCurrentChatId(id);
  };

  const handleDeleteChat = async (id: string) => {
    await fetch(`/api/chats/${id}`, { method: 'DELETE' });
    if (currentChatId === id) {
      setCurrentChatId(null);
      setMessages([]);
    }
    fetchChats();
  };

  const handleClearAll = async () => {
    if (confirm('Are you sure you want to clear all conversations?')) {
      await fetch('/api/chats', { method: 'DELETE' });
      setCurrentChatId(null);
      setMessages([]);
      fetchChats();
    }
  };

  const handleSend = async (content: string) => {
    let chatId = currentChatId;
    
    // Create new chat if none selected
    if (!chatId) {
      chatId = Math.random().toString(36).substring(7);
      const title = content.substring(0, 30) + (content.length > 30 ? '...' : '');
      await fetch('/api/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: chatId, title })
      });
      setCurrentChatId(chatId);
      fetchChats();
    }

    // Add user message
    const userMsg: Message = { role: 'user', content };
    setMessages(prev => [...prev, userMsg]);
    await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, role: 'user', content })
    });

    // Prepare history for Gemini
    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.content }] as [{ text: string }]
    }));

    // Stream model response
    setIsStreaming(true);
    let fullResponse = '';
    
    try {
      const stream = geminiService.streamChat(content, history);
      for await (const chunk of stream) {
        fullResponse += chunk;
        setStreamingContent(fullResponse);
      }

      // Save model message
      await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, role: 'model', content: fullResponse })
      });

      setMessages(prev => [...prev, { role: 'model', content: fullResponse }]);
      setStreamingContent('');
    } catch (error) {
      console.error('Error streaming chat:', error);
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className="flex h-screen bg-white dark:bg-gemini-bg overflow-hidden relative">
      <Sidebar 
        chats={chats}
        currentChatId={currentChatId}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
        onClearAll={handleClearAll}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenActivity={() => setIsActivityOpen(true)}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      <main className={cn(
        "flex-1 flex flex-col min-w-0 relative transition-all duration-300",
        isSidebarOpen ? "lg:ml-72" : "lg:ml-0"
      )}>
        {/* Header */}
        <header className="flex items-center justify-between p-4 lg:px-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gemini-hover rounded-full transition-colors"
            >
              <Menu size={20} className="dark:text-gray-300" />
            </button>
            <div className="flex items-center gap-2">
              <span className="font-display font-semibold text-xl dark:text-white">IndAi</span>
              <span className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded text-gray-500">Pro</span>
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">
            JD
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto scroll-smooth">
          {messages.length === 0 && !isStreaming ? (
            <div className="h-full flex flex-col items-center justify-center p-4 text-center max-w-2xl mx-auto">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
              >
                <h1 className="text-4xl md:text-5xl font-display font-medium mb-4">
                  <span className="gemini-gradient-text">Hello, John</span>
                </h1>
                <p className="text-xl md:text-2xl text-gray-400 font-display">How can I help you today?</p>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                {[
                  { icon: "💡", text: "Explain why the sky is blue" },
                  { icon: "📝", text: "Write a professional email to my boss" },
                  { icon: "✈️", text: "Plan a 3-day trip to Tokyo" },
                  { icon: "💻", text: "Help me debug a React hook" }
                ].map((item, i) => (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => handleSend(item.text)}
                    className="p-4 rounded-2xl bg-gray-50 dark:bg-gemini-sidebar hover:bg-gray-100 dark:hover:bg-gemini-hover text-left transition-all border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
                  >
                    <span className="text-2xl mb-2 block">{item.icon}</span>
                    <p className="text-sm dark:text-gray-300">{item.text}</p>
                  </motion.button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto">
              {messages.map((msg, i) => (
                <MessageItem key={i} message={msg} />
              ))}
              {isStreaming && (
                <MessageItem 
                  message={{ role: 'model', content: streamingContent }} 
                  isStreaming={true} 
                />
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <PromptInput onSend={handleSend} disabled={isStreaming} />
      </main>

      {/* Modals */}
      <Modal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} title="Settings">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium dark:text-white">Theme</p>
              <p className="text-sm text-gray-500">Change the appearance of IndAi</p>
            </div>
            <button 
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors dark:text-white"
            >
              {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
              <span className="capitalize">{theme}</span>
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium dark:text-white">Data Management</p>
              <p className="text-sm text-gray-500">Clear all your chat history</p>
            </div>
            <button 
              onClick={() => {
                handleClearAll();
                setIsSettingsOpen(false);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
            >
              <Trash2 size={18} />
              <span>Clear History</span>
            </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} title="Help & FAQ">
        <div className="space-y-4 dark:text-gray-300">
          <div>
            <h3 className="font-semibold text-white mb-1">What is IndAi?</h3>
            <p className="text-sm">IndAi is a powerful AI assistant powered by Gemini Pro, designed to help you with writing, planning, learning, and more.</p>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-1">How do I use it?</h3>
            <p className="text-sm">Simply type your prompt in the input box at the bottom. You can ask questions, request code, or ask for creative writing.</p>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-1">Is my data safe?</h3>
            <p className="text-sm">Your conversations are stored locally in your session database. You can clear them at any time from the settings.</p>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isActivityOpen} onClose={() => setIsActivityOpen(false)} title="Recent Activity">
        <div className="space-y-4">
          {chats.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No recent activity found.</p>
          ) : (
            chats.map(chat => (
              <div key={chat.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                <div className="flex items-center gap-3">
                  <HistoryIcon size={18} className="text-gray-400" />
                  <div>
                    <p className="text-sm font-medium dark:text-white truncate max-w-[200px]">{chat.title}</p>
                    <p className="text-xs text-gray-500">{new Date(chat.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    handleSelectChat(chat.id);
                    setIsActivityOpen(false);
                  }}
                  className="text-xs text-blue-500 hover:underline"
                >
                  View
                </button>
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
}
