import { useState, useRef } from 'react';
import api from '../../services/api.js';
import { Code2, Send, Play, Loader2, MessageSquare, Bot, User, Copy, Check, Terminal } from 'lucide-react';
import Editor from '@monaco-editor/react';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';

const LANGUAGES = [
  { id: 'python', label: 'Python', monaco: 'python' },
  { id: 'javascript', label: 'JavaScript', monaco: 'javascript' },
  { id: 'java', label: 'Java', monaco: 'java' },
  { id: 'cpp', label: 'C++', monaco: 'cpp' },
  { id: 'c', label: 'C', monaco: 'c' },
];

const TEMPLATES = {
  python: `# Python Solution\ndef solve():\n    # Write your code here\n    pass\n\nif __name__ == "__main__":\n    solve()`,
  javascript: `// JavaScript Solution\nfunction solve() {\n    // Write your code here\n}\n\nsolve();`,
  java: `// Java Solution\npublic class Main {\n    public static void main(String[] args) {\n        // Write your code here\n    }\n}`,
  cpp: `// C++ Solution\n#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your code here\n    return 0;\n}`,
  c: `// C Solution\n#include <stdio.h>\n\nint main() {\n    // Write your code here\n    return 0;\n}`,
};

export default function CodingLabPage() {
  const [tab, setTab] = useState('playground'); // playground, tutor
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState(TEMPLATES.python);
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [execStatus, setExecStatus] = useState('');
  const [running, setRunning] = useState(false);

  // AI Tutor state
  const [messages, setMessages] = useState([]);
  const [tutorInput, setTutorInput] = useState('');
  const [tutorLoading, setTutorLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    setCode(TEMPLATES[lang] || '');
  };

  const runCode = async () => {
    setRunning(true);
    setOutput('');
    setExecStatus('');
    try {
      const res = await api.runCode({ code, language, input });
      setOutput(res.output || '');
      setExecStatus(res.status);
      if (res.error) setOutput(res.error);
    } catch (err) {
      setOutput(err.message);
      setExecStatus('error');
    } finally {
      setRunning(false);
    }
  };

  const sendTutorMessage = async () => {
    if (!tutorInput.trim() || tutorLoading) return;
    const msg = tutorInput.trim();
    setTutorInput('');
    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setTutorLoading(true);
    try {
      const res = await api.codingHelp({ message: msg, language, code });
      setMessages(prev => [...prev, { role: 'assistant', content: res.response }]);
    } catch {
      toast.error('Failed to get response');
    } finally {
      setTutorLoading(false);
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Coding Lab</h1>
          <p className="text-sm text-gray-600">Write, run, and learn code with AI assistance</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setTab('playground')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === 'playground' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
            <Code2 className="w-4 h-4 inline mr-1.5" /> Playground
          </button>
          <button onClick={() => setTab('tutor')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === 'tutor' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
            <MessageSquare className="w-4 h-4 inline mr-1.5" /> AI Coding Tutor
          </button>
        </div>
      </div>

      {tab === 'playground' ? (
        <div className="flex flex-col lg:flex-row gap-4" style={{ height: 'calc(100vh - 14rem)' }}>
          {/* Editor */}
          <div className="flex-1 card overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
              <div className="flex gap-2">
                {LANGUAGES.map(lang => (
                  <button key={lang.id} onClick={() => handleLanguageChange(lang.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                      language === lang.id ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:bg-gray-100'
                    }`}>
                    {lang.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button onClick={copyCode} className="p-1.5 hover:bg-gray-100 rounded-lg" title="Copy code">
                  {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-gray-400" />}
                </button>
                <button onClick={runCode} disabled={running}
                  className="btn-accent text-sm flex items-center gap-1.5 py-1.5 px-3">
                  {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                  {running ? 'Running...' : 'Run Code'}
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0">
              <Editor
                height="100%"
                language={LANGUAGES.find(l => l.id === language)?.monaco || 'python'}
                value={code}
                onChange={(val) => setCode(val || '')}
                theme="vs-dark"
                options={{ fontSize: 14, minimap: { enabled: false }, padding: { top: 16 }, scrollBeyondLastLine: false }}
              />
            </div>
          </div>

          {/* Output Panel */}
          <div className="w-full lg:w-96 card flex flex-col">
            <div className="px-4 py-2 border-b border-gray-100 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">Output</span>
              {execStatus && (
                <span className={`badge text-xs ml-auto ${execStatus === 'accepted' ? 'badge-green' : 'badge-red'}`}>
                  {execStatus}
                </span>
              )}
            </div>
            <div className="flex-1 overflow-y-auto p-4 bg-gray-900 text-gray-100 font-mono text-sm rounded-b-xl min-h-[200px]">
              {output ? (
                <pre className="whitespace-pre-wrap">{output}</pre>
              ) : (
                <p className="text-gray-500 italic">Click "Run Code" to see output</p>
              )}
            </div>
            <div className="p-3 border-t border-gray-100">
              <p className="text-xs text-gray-500 mb-1">Input (stdin):</p>
              <textarea value={input} onChange={e => setInput(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-mono resize-none"
                rows={2} placeholder="Enter input data..." />
            </div>
          </div>
        </div>
      ) : (
        /* AI Coding Tutor */
        <div className="card flex flex-col" style={{ height: 'calc(100vh - 14rem)' }}>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mb-4">
                  <Code2 className="w-8 h-8 text-primary-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">AI Coding Tutor</h3>
                <p className="text-sm text-gray-500 max-w-sm mb-6">Ask coding questions, get hints, debug code, or learn about algorithms and data structures.</p>
                <div className="grid sm:grid-cols-2 gap-3 max-w-lg">
                  {['Explain this algorithm', 'How to optimize this code?', 'What is time complexity?', 'Help me debug this'].map((s, i) => (
                    <button key={i} onClick={() => setTutorInput(s)}
                      className="p-3 text-left text-sm bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors text-gray-700">
                      {s}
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
                <div className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                  msg.role === 'user' ? 'bg-primary-600 text-white' : 'bg-gray-100'
                }`}>
                  <div className={`text-sm leading-relaxed ${msg.role === 'assistant' ? 'markdown-content' : ''}`}>
                    {msg.role === 'assistant' ? <ReactMarkdown>{msg.content}</ReactMarkdown> : msg.content}
                  </div>
                </div>
              </div>
            ))}

            {tutorLoading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-primary-600" />
                </div>
                <div className="bg-gray-100 rounded-2xl px-4 py-3">
                  <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
                </div>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs text-gray-500">Language:</span>
              <select value={language} onChange={e => setLanguage(e.target.value)} className="text-xs bg-gray-100 rounded-lg px-2 py-1 border-0">
                {LANGUAGES.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-2">
              <input value={tutorInput} onChange={e => setTutorInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendTutorMessage()}
                placeholder="Ask a coding question..."
                className="flex-1 bg-transparent border-none outline-none text-sm"
                disabled={tutorLoading}
              />
              <button onClick={sendTutorMessage} disabled={!tutorInput.trim() || tutorLoading}
                className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
