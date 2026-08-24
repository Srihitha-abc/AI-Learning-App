import { useState, useEffect } from 'react';
import api from '../../services/api.js';
import { Plus, Layers, Trash2, Brain, ArrowLeft, ArrowRight, RotateCcw, CheckCircle, RefreshCw, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const SUBJECTS = ['Computer Science', 'Database', 'Programming', 'Web Development', 'Mathematics'];

export default function FlashcardsPage() {
  const [decks, setDecks] = useState([]);
  const [selectedDeck, setSelectedDeck] = useState(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showGenerate, setShowGenerate] = useState(false);
  const [genTopic, setGenTopic] = useState('');
  const [genSubject, setGenSubject] = useState('');
  const [genCount, setGenCount] = useState(10);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getFlashcardDecks().then(setDecks).catch(() => {});
  }, []);

  const generateDeck = async () => {
    if (!genTopic) return toast.error('Please enter a topic');
    setLoading(true);
    try {
      const res = await api.generateFlashcardDeck({ topic: genTopic, subject: genSubject, count: genCount });
      setDecks(prev => [res, ...prev]);
      setShowGenerate(false);
      setGenTopic('');
      toast.success('Flashcards generated!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateCard = async (status) => {
    if (!selectedDeck) return;
    try {
      await api.updateCardStatus(selectedDeck._id, { cardIndex: currentCardIndex, status });
      const updated = decks.map(d => {
        if (d._id === selectedDeck._id) {
          const cards = [...d.cards];
          cards[currentCardIndex] = { ...cards[currentCardIndex],
            known: status === 'known' || status === 'mastered',
            mastered: status === 'mastered',
            needsRevision: status === 'needsRevision',
          };
          return { ...d, cards, completedCards: cards.filter(c => c.known || c.mastered).length };
        }
        return d;
      });
      setDecks(updated);
      setSelectedDeck(updated.find(d => d._id === selectedDeck._id));
      setFlipped(false);
      if (currentCardIndex < selectedDeck.cards.length - 1) {
        setCurrentCardIndex(prev => prev + 1);
      }
    } catch {
      toast.error('Failed to update');
    }
  };

  const deleteDeck = async (deckId) => {
    try {
      await api.deleteFlashcardDeck(deckId);
      setDecks(prev => prev.filter(d => d._id !== deckId));
      if (selectedDeck?._id === deckId) { setSelectedDeck(null); setCurrentCardIndex(0); }
      toast.success('Deck deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  // Study View
  if (selectedDeck) {
    const card = selectedDeck.cards[currentCardIndex];
    const progress = ((currentCardIndex + 1) / selectedDeck.cards.length) * 100;

    return (
      <div className="max-w-2xl mx-auto">
        <button onClick={() => { setSelectedDeck(null); setCurrentCardIndex(0); setFlipped(false); }}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Decks
        </button>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{selectedDeck.deck}</h2>
            <p className="text-sm text-gray-500">Card {currentCardIndex + 1} of {selectedDeck.cards.length}</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <CheckCircle className="w-4 h-4 text-green-500" /> {selectedDeck.completedCards}/{selectedDeck.totalCards} mastered
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-gray-100 rounded-full mb-8 overflow-hidden">
          <div className="h-full bg-primary-500 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>

        {/* Flashcard */}
        <div className="cursor-pointer mb-8" onClick={() => setFlipped(!flipped)}>
          <motion.div
            className="relative h-64 md:h-80"
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.4, type: 'spring' }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Front */}
            <div className={`absolute inset-0 backface-hidden ${flipped ? 'invisible' : ''}`}
              style={{ backfaceVisibility: 'hidden' }}>
              <div className="h-full card p-8 flex flex-col items-center justify-center text-center">
                <p className="text-xs font-medium text-primary-600 uppercase tracking-wide mb-4">Front</p>
                <p className="text-xl md:text-2xl font-semibold text-gray-900">{card?.front}</p>
                <p className="text-xs text-gray-400 mt-4">Click to flip</p>
              </div>
            </div>

            {/* Back */}
            <div className={`absolute inset-0 backface-hidden ${!flipped ? 'invisible' : ''}`}
              style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
              <div className="h-full bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl p-8 flex flex-col items-center justify-center text-center text-white">
                <p className="text-xs font-medium text-primary-200 uppercase tracking-wide mb-4">Back</p>
                <p className="text-xl md:text-2xl font-medium">{card?.back}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-center gap-4 mb-6">
          <button onClick={() => { setCurrentCardIndex(Math.max(0, currentCardIndex - 1)); setFlipped(false); }}
            disabled={currentCardIndex === 0}
            className="btn-secondary flex items-center gap-2 disabled:opacity-50">
            <ArrowLeft className="w-4 h-4" /> Previous
          </button>
          <button onClick={() => { setCurrentCardIndex(Math.min(selectedDeck.cards.length - 1, currentCardIndex + 1)); setFlipped(false); }}
            disabled={currentCardIndex === selectedDeck.cards.length - 1}
            className="btn-secondary flex items-center gap-2 disabled:opacity-50">
            Next <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Status Buttons */}
        <div className="grid grid-cols-3 gap-3">
          <button onClick={() => updateCard('needsRevision')}
            className="py-3 bg-yellow-50 text-yellow-700 rounded-xl font-medium text-sm hover:bg-yellow-100 transition-colors">
            🔄 Needs Revision
          </button>
          <button onClick={() => updateCard('known')}
            className="py-3 bg-blue-50 text-blue-700 rounded-xl font-medium text-sm hover:bg-blue-100 transition-colors">
            ✓ Known
          </button>
          <button onClick={() => updateCard('mastered')}
            className="py-3 bg-green-50 text-green-700 rounded-xl font-medium text-sm hover:bg-green-100 transition-colors">
            ⭐ Mastered
          </button>
        </div>
      </div>
    );
  }

  // Deck List View
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Flashcards</h1>
          <p className="text-gray-600">Generate and study flashcards with AI</p>
        </div>
        <button onClick={() => setShowGenerate(true)} className="btn-primary flex items-center gap-2">
          <Brain className="w-4 h-4" /> Generate with AI
        </button>
      </div>

      {/* Generate Modal */}
      {showGenerate && (
        <div className="card p-6 mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">Generate Flashcards</h3>
          <div className="grid sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="label">Topic</label>
              <input value={genTopic} onChange={e => setGenTopic(e.target.value)} className="input-field" placeholder="e.g. Binary Search, SQL Joins" />
            </div>
            <div>
              <label className="label">Subject</label>
              <select value={genSubject} onChange={e => setGenSubject(e.target.value)} className="input-field">
                <option value="">Select subject</option>
                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="label">Number of cards</label>
              <select value={genCount} onChange={e => setGenCount(parseInt(e.target.value))} className="input-field w-auto">
                {[5, 10, 15, 20].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowGenerate(false)} className="btn-secondary">Cancel</button>
              <button onClick={generateDeck} disabled={loading || !genTopic} className="btn-primary flex items-center gap-2">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Brain className="w-4 h-4" /> Generate</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Decks Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {decks.map(deck => {
          const mastered = deck.cards?.filter(c => c.mastered).length || 0;
          const known = deck.cards?.filter(c => c.known).length || 0;
          const pct = deck.totalCards > 0 ? Math.round((mastered / deck.totalCards) * 100) : 0;

          return (
            <div key={deck._id} className="card-hover p-5" onClick={() => { setSelectedDeck(deck); setCurrentCardIndex(0); setFlipped(false); }}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Layers className="w-6 h-6 text-primary-600" />
                </div>
                <button onClick={(e) => { e.stopPropagation(); deleteDeck(deck._id); }}
                  className="p-1.5 hover:bg-red-50 rounded-lg">
                  <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" />
                </button>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{deck.deck}</h3>
              <p className="text-sm text-gray-500 mb-3">{deck.totalCards} cards • {deck.subject || 'General'}</p>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-2">
                <div className="h-full bg-accent-500 rounded-full" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{mastered} mastered</span>
                <span>{pct}% complete</span>
              </div>
            </div>
          );
        })}
      </div>

      {decks.length === 0 && !showGenerate && (
        <div className="text-center py-16">
          <Layers className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No flashcard decks yet</h3>
          <p className="text-gray-500 mb-4">Generate your first deck with AI or create one manually</p>
          <button onClick={() => setShowGenerate(true)} className="btn-primary">Generate Flashcards</button>
        </div>
      )}
    </div>
  );
}
