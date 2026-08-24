import { useState, useEffect, useRef } from 'react';
import api from '../../services/api.js';
import { Send, Plus, Trash2, MessageSquare, Bot, User, Loader2, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';

export default function AITutorPage() {
  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatListOpen, setChatListOpen] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    api.getChatHistory().then(setChats).catch(() => {});
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startNewChat = () => {
    setCurrentChatId(null);
    setMessages([]);
    setInput('');
    inputRef.current?.focus();
  };

  const loadChat = async (chatId) => {
    try {
      const chat = await api.getChatById(chatId);
      setCurrentChatId(chatId);
      setMessages(chat.messages);
    } catch {
      toast.error('Failed to load chat');
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const msg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setLoading(true);

    try {
      const res = await api.tutorChat({ message: msg, chatId: currentChatId });
      setMessages(res.messages);
      setCurrentChatId(res.chatId);
      // Refresh chat list
      api.getChatHistory().then(setChats).catch(() => {});
    } catch (err) {
      toast.error('Failed to get response');
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const deleteChat = async (chatId) => {
    try {
      await api.deleteChat(chatId);
      setChats(prev => prev.filter(c => c._id !== chatId));
      if (currentChatId === chatId) startNewChat();
      toast.success('Chat deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex rounded-2xl overflow-hidden border border-gray-200 bg-white">
      {/* Chat List Sidebar */}
      <div className={`${chatListOpen ? 'w-72' : 'w-0'} transition-all duration-300 border-r border-gray-100 flex flex-col overflow-hidden flex-shrink-0`}>
        <div className="p-3 border-b border-gray-100">
          <button onClick={startNewChat} className="btn-primary w-full flex items-center justify-center gap-2 text-sm py-2.5">
            <Plus className="w-4 h-4" /> New Chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {chats.map(chat => (
            <div key={chat._id}
              className={`group flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all ${
                currentChatId === chat._id ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50'
              }`}
              onClick={() => loadChat(chat._id)}>
              <MessageSquare className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1 text-sm truncate">{chat.sessionTitle}</span>
              <button onClick={(e) => { e.stopPropagation(); deleteChat(chat._id); }}
                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 rounded-lg transition-all">
                <Trash2 className="w-3.5 h-3.5 text-red-500" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
          <button onClick={() => setChatListOpen(!chatListOpen)} className="p-2 hover:bg-gray-100 rounded-lg">
            <MessageSquare className="w-5 h-5 text-gray-500" />
          </button>
          <div>
            <h2 className="font-semibold text-gray-900">AI Tutor</h2>
            <p className="text-xs text-gray-500">Ask questions, get explanations, learn concepts</p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && !loading && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mb-4">
                <Bot className="w-8 h-8 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">How can I help you today?</h3>
              <p className="text-sm text-gray-500 max-w-sm mb-6">I can help you understand concepts, solve problems, explain code, and prepare for exams.</p>
              <div className="grid sm:grid-cols-2 gap-3 max-w-lg">
                {[
                  'Explain binary search algorithm',
                  'Help me debug this code',
                  'What is database normalization?',
                  'Prepare me for a coding interview',
                ].map((suggestion, i) => (
                  <button key={i} onClick={() => { setInput(suggestion); }}
                    className="p-3 text-left text-sm bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors text-gray-700">
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-primary-600" />
                </div>
              )}
              <div className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                msg.role === 'user' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-900'
              }`}>
                <div className={`text-sm leading-relaxed ${msg.role === 'assistant' ? 'markdown-content' : ''}`}>
                  {msg.role === 'assistant' ? <ReactMarkdown>{msg.content}</ReactMarkdown> : msg.content}
                </div>
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 bg-gray-200 rounded-xl flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-gray-600" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-primary-600" />
              </div>
              <div className="bg-gray-100 rounded-2xl px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
                  <span className="text-sm text-gray-500">Thinking...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-2">
            <input ref={inputRef} value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Ask me anything..."
              className="flex-1 bg-transparent border-none outline-none text-sm text-gray-900 placeholder-gray-400"
              disabled={loading}
            />
            <button onClick={sendMessage} disabled={!input.trim() || loading}
              className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-all">
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
