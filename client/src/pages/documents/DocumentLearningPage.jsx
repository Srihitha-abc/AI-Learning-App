import { useState, useEffect } from 'react';
import api from '../../services/api.js';
import { Upload, FileText, Trash2, MessageSquare, Brain, Layers, HelpCircle, Loader2, X, ChevronRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';

export default function DocumentLearningPage() {
  const [documents, setDocuments] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState(null); // summary, ask, flashcards
  const [generatedFlashcards, setGeneratedFlashcards] = useState(null);

  useEffect(() => {
    api.getDocuments().then(setDocuments).catch(() => {});
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', title || file.name);
      const doc = await api.uploadDocument(formData);
      setDocuments(prev => [doc, ...prev]);
      setTitle('');
      toast.success('Document uploaded!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSummarize = async (doc) => {
    setAction('summary');
    setLoading(true);
    setSummary('');
    try {
      const res = await api.summarizeDoc(doc._id);
      setSummary(res.summary);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAskQuestion = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setAnswer('');
    try {
      const res = await api.askDocumentQuestion(selectedDoc._id, { question });
      setAnswer(res.answer);
      setQuestion('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateFlashcards = async (doc) => {
    setAction('flashcards');
    setLoading(true);
    setGeneratedFlashcards(null);
    try {
      const res = await api.generateFlashcards({ topic: doc.title, count: 5 });
      setGeneratedFlashcards(res.flashcards);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (docId) => {
    try {
      await api.deleteDocument(docId);
      setDocuments(prev => prev.filter(d => d._id !== docId));
      if (selectedDoc?._id === docId) setSelectedDoc(null);
      toast.success('Document deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6">
      {/* Document List */}
      <div className="w-80 flex-shrink-0 flex flex-col">
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Document Learning</h1>
          <p className="text-sm text-gray-600">Upload documents and learn with AI</p>
        </div>

        {/* Upload */}
        <div className="card p-4 mb-4">
          <input value={title} onChange={e => setTitle(e.target.value)} className="input-field mb-2 text-sm" placeholder="Document title (optional)" />
          <label className="btn-primary w-full flex items-center justify-center gap-2 text-sm cursor-pointer">
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Upload className="w-4 h-4" /> Upload Document</>}
            <input type="file" className="hidden" accept=".pdf,.ppt,.pptx,.txt,.doc,.docx" onChange={handleUpload} disabled={uploading} />
          </label>
          <p className="text-xs text-gray-400 mt-2">PDF, PPT, TXT, DOC supported</p>
        </div>

        {/* Document List */}
        <div className="flex-1 overflow-y-auto space-y-2">
          {documents.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <FileText className="w-8 h-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No documents yet</p>
            </div>
          )}
          {documents.map(doc => (
            <div key={doc._id}
              className={`card-hover p-3 cursor-pointer flex items-center gap-3 ${selectedDoc?._id === doc._id ? 'ring-2 ring-primary-500' : ''}`}
              onClick={() => { setSelectedDoc(doc); setAction(null); setSummary(''); setAnswer(''); }}>
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{doc.title}</p>
                <p className="text-xs text-gray-500">{doc.fileType.toUpperCase()} • {new Date(doc.createdAt).toLocaleDateString()}</p>
              </div>
              <button onClick={(e) => { e.stopPropagation(); handleDelete(doc._id); }}
                className="p-1.5 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                <Trash2 className="w-3.5 h-3.5 text-red-500" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Document Detail / Actions */}
      <div className="flex-1 card p-6 overflow-y-auto">
        {!selectedDoc ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <FileText className="w-12 h-12 text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Select a document</h3>
            <p className="text-sm text-gray-500">Upload a document or select one from the list to start learning</p>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{selectedDoc.title}</h2>
                <p className="text-sm text-gray-500">{selectedDoc.fileName} • Uploaded {new Date(selectedDoc.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <button onClick={() => handleSummarize(selectedDoc)} className="p-4 bg-blue-50 rounded-xl text-center hover:bg-blue-100 transition-colors">
                <Brain className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-blue-900">AI Summary</p>
              </button>
              <button onClick={() => setAction('ask')} className="p-4 bg-green-50 rounded-xl text-center hover:bg-green-100 transition-colors">
                <HelpCircle className="w-6 h-6 text-green-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-green-900">Ask Question</p>
              </button>
              <button onClick={() => handleGenerateFlashcards(selectedDoc)} className="p-4 bg-purple-50 rounded-xl text-center hover:bg-purple-100 transition-colors">
                <Layers className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-purple-900">Generate Flashcards</p>
              </button>
            </div>

            {/* Content Area */}
            {loading && (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 text-primary-600 animate-spin" />
                <span className="ml-2 text-gray-600">Processing...</span>
              </div>
            )}

            {!loading && action === 'summary' && summary && (
              <div className="markdown-content bg-gray-50 rounded-xl p-6">
                <ReactMarkdown>{summary}</ReactMarkdown>
              </div>
            )}

            {!loading && action === 'ask' && (
              <div>
                <div className="flex gap-3 mb-4">
                  <input value={question} onChange={e => setQuestion(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAskQuestion()}
                    className="input-field" placeholder="Ask a question about this document..." />
                  <button onClick={handleAskQuestion} disabled={!question.trim()} className="btn-primary px-6">Ask</button>
                </div>
                {answer && (
                  <div className="markdown-content bg-green-50 rounded-xl p-6">
                    <ReactMarkdown>{answer}</ReactMarkdown>
                  </div>
                )}
              </div>
            )}

            {!loading && action === 'flashcards' && generatedFlashcards && (
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900">Generated Flashcards</h3>
                {generatedFlashcards.map((fc, i) => (
                  <div key={i} className="card p-4 flex gap-4">
                    <div className="flex-1 bg-primary-50 rounded-xl p-4">
                      <p className="text-xs font-medium text-primary-600 mb-1">FRONT</p>
                      <p className="text-sm font-medium text-gray-900">{fc.front}</p>
                    </div>
                    <div className="flex-1 bg-accent-50 rounded-xl p-4">
                      <p className="text-xs font-medium text-accent-600 mb-1">BACK</p>
                      <p className="text-sm text-gray-700">{fc.back}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && selectedDoc.summary && action !== 'summary' && action !== 'ask' && action !== 'flashcards' && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Summary</h3>
                <div className="markdown-content bg-gray-50 rounded-xl p-4 text-sm">
                  <ReactMarkdown>{selectedDoc.summary}</ReactMarkdown>
                </div>
              </div>
            )}

            {selectedDoc.questionsAsked?.length > 0 && !loading && (
              <div className="mt-6">
                <h3 className="font-semibold text-gray-900 mb-3">Previous Questions</h3>
                <div className="space-y-3">
                  {selectedDoc.questionsAsked.slice().reverse().slice(0, 5).map((qa, i) => (
                    <div key={i} className="bg-gray-50 rounded-xl p-4">
                      <p className="text-sm font-medium text-gray-900 mb-1">Q: {qa.question}</p>
                      <p className="text-xs text-gray-600">{qa.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
