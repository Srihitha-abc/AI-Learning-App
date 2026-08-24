import { useState, useEffect } from 'react';
import api from '../../services/api.js';
import { Brain, Play, CheckCircle2, XCircle, RotateCcw, Trophy, Target, Clock, ChevronRight, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

const SUBJECTS = ['Computer Science', 'Database', 'Programming', 'Web Development', 'Mathematics'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];

export default function QuizPracticePage() {
  const [view, setView] = useState('setup'); // setup, quiz, results
  const [mode, setMode] = useState('quiz'); // quiz, practice
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [count, setCount] = useState(5);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => {
    let interval;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0 && timerActive) {
      handleSubmit();
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  const startQuiz = async () => {
    if (!subject) return toast.error('Please select a subject');
    setLoading(true);
    try {
      if (mode === 'quiz') {
        const data = await api.generateQuiz({ subject, topic, difficulty, count });
        setQuestions(data.questions);
      } else {
        const data = await api.startPractice({ subject, topic, difficulty, count });
        setSessionId(data._id);
        setQuestions(data.questions);
      }
      setAnswers({});
      setView('quiz');
      setTimeLeft(count * 60); // 1 min per question
      setTimerActive(true);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    setTimerActive(false);
    setLoading(true);
    try {
      const answerArray = questions.map((q, i) => ({ questionIndex: i, answer: answers[i] || '' }));

      if (mode === 'quiz') {
        // For AI-generated quizzes, calculate locally
        let correct = 0;
        const processed = questions.map((q, i) => {
          const isCorrect = q.correctAnswer === (answers[i] || '');
          if (isCorrect) correct++;
          return { questionIndex: i, answer: answers[i] || '', isCorrect };
        });
        const pct = Math.round((correct / questions.length) * 100);
        setResults({
          score: correct,
          totalQuestions: questions.length,
          percentage: pct,
          correctAnswers: correct,
          incorrectAnswers: questions.length - correct,
          answers: processed,
          xpGained: correct * 10,
        });
      } else {
        const data = await api.submitPractice(sessionId, { answers: answerArray });
        setResults({
          score: data.score,
          totalQuestions: data.totalQuestions,
          percentage: data.percentage,
          correctAnswers: data.score,
          incorrectAnswers: data.totalQuestions - data.score,
          xpGained: data.xpGained,
          recommendation: data.recommendation,
          answers: data.answers,
        });
      }
      setView('results');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetQuiz = () => {
    setView('setup');
    setQuestions([]);
    setAnswers({});
    setResults(null);
    setSessionId(null);
    setTimeLeft(0);
    setTimerActive(false);
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  // Setup View
  if (view === 'setup') {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Quiz & Adaptive Practice</h1>
          <p className="text-gray-600">AI-generated quizzes that adapt to your skill level</p>
        </div>

        <div className="card p-6">
          {/* Mode Selection */}
          <div className="mb-6">
            <label className="label">Mode</label>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setMode('quiz')}
                className={`p-4 rounded-xl border-2 text-left transition-all ${mode === 'quiz' ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                <Brain className="w-6 h-6 text-primary-600 mb-2" />
                <p className="font-medium text-gray-900">Quiz</p>
                <p className="text-xs text-gray-500">AI-generated questions on any topic</p>
              </button>
              <button onClick={() => setMode('practice')}
                className={`p-4 rounded-xl border-2 text-left transition-all ${mode === 'practice' ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                <Sparkles className="w-6 h-6 text-accent-600 mb-2" />
                <p className="font-medium text-gray-900">Adaptive Practice</p>
                <p className="text-xs text-gray-500">Difficulty adjusts to your performance</p>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="label">Subject</label>
              <select value={subject} onChange={e => setSubject(e.target.value)} className="input-field">
                <option value="">Select a subject</option>
                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Topic (optional)</label>
              <input value={topic} onChange={e => setTopic(e.target.value)} className="input-field" placeholder="e.g. Binary Search, SQL Joins" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Difficulty</label>
                <div className="flex gap-2">
                  {DIFFICULTIES.map(d => (
                    <button key={d} onClick={() => setDifficulty(d)}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-all ${
                        difficulty === d ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600'
                      }`}>
                      {d.charAt(0).toUpperCase() + d.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label">Questions</label>
                <select value={count} onChange={e => setCount(parseInt(e.target.value))} className="input-field">
                  {[5, 10, 15, 20].map(n => <option key={n} value={n}>{n} questions</option>)}
                </select>
              </div>
            </div>
            <button onClick={startQuiz} disabled={loading || !subject} className="btn-primary w-full flex items-center justify-center gap-2 mt-4">
              {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Play className="w-5 h-5" /> Start {mode === 'quiz' ? 'Quiz' : 'Practice'}</>}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Quiz/Practice View
  if (view === 'quiz') {
    return (
      <div className="max-w-3xl mx-auto">
        {/* Timer & Progress */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <span className="badge-blue text-sm">{mode === 'quiz' ? 'Quiz' : 'Practice'}</span>
            <span className="text-sm text-gray-600">Question {Object.keys(answers).length}/{questions.length}</span>
          </div>
          <div className={`flex items-center gap-2 text-sm font-mono ${timeLeft < 60 ? 'text-red-600' : 'text-gray-600'}`}>
            <Clock className="w-4 h-4" /> {formatTime(timeLeft)}
          </div>
        </div>

        {/* Question Navigation */}
        <div className="flex flex-wrap gap-2 mb-6">
          {questions.map((_, i) => (
            <button key={i} onClick={() => document.getElementById(`q-${i}`)?.scrollIntoView({ behavior: 'smooth' })}
              className={`w-9 h-9 rounded-lg text-xs font-medium transition-all ${
                answers[i] ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}>
              {i + 1}
            </button>
          ))}
        </div>

        {/* Questions */}
        <div className="space-y-6">
          {questions.map((q, i) => (
            <div key={i} id={`q-${i}`} className="card p-6">
              <div className="flex items-start gap-3 mb-4">
                <span className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center text-sm font-bold text-primary-700 flex-shrink-0">
                  {i + 1}
                </span>
                <div className="flex-1">
                  <span className="badge text-xs mb-2">{q.type === 'mcq' ? 'MCQ' : q.type === 'true-false' ? 'True/False' : 'Fill in the blank'}</span>
                  <p className="text-gray-900 font-medium">{q.question}</p>
                </div>
              </div>

              {q.type === 'mcq' && q.options && (
                <div className="space-y-2 ml-11">
                  {q.options.map((opt, j) => (
                    <button key={j} onClick={() => setAnswers(prev => ({ ...prev, [i]: opt }))}
                      className={`w-full text-left p-3 rounded-xl border-2 text-sm transition-all ${
                        answers[i] === opt ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 hover:border-gray-300'
                      }`}>
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {q.type === 'true-false' && (
                <div className="flex gap-3 ml-11">
                  {['True', 'False'].map(opt => (
                    <button key={opt} onClick={() => setAnswers(prev => ({ ...prev, [i]: opt }))}
                      className={`flex-1 p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                        answers[i] === opt ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 hover:border-gray-300'
                      }`}>
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {q.type === 'fill-blank' && (
                <div className="ml-11">
                  <input value={answers[i] || ''} onChange={e => setAnswers(prev => ({ ...prev, [i]: e.target.value }))}
                    className="input-field" placeholder="Type your answer..." />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-center mt-8">
          <button onClick={handleSubmit} disabled={loading}
            className="btn-primary px-8 py-3 flex items-center gap-2">
            {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Submit'}
          </button>
        </div>
      </div>
    );
  }

  // Results View
  if (view === 'results') {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="card p-8 mb-6 text-center">
          <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-10 h-10 text-primary-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Quiz Complete!</h2>
          <div className="text-5xl font-bold text-primary-600 mb-2">{results.percentage}%</div>
          <p className="text-gray-600 mb-4">
            {results.correctAnswers} correct out of {results.totalQuestions} questions
          </p>
          <div className="flex items-center justify-center gap-6 mb-6">
            <div className="text-center">
              <div className="flex items-center gap-1 text-green-600"><CheckCircle2 className="w-5 h-5" /> <span className="font-bold">{results.correctAnswers}</span></div>
              <p className="text-xs text-gray-500">Correct</p>
            </div>
            <div className="text-center">
              <div className="flex items-center gap-1 text-red-600"><XCircle className="w-5 h-5" /> <span className="font-bold">{results.incorrectAnswers}</span></div>
              <p className="text-xs text-gray-500">Incorrect</p>
            </div>
            <div className="text-center">
              <div className="flex items-center gap-1 text-yellow-600">+<span className="font-bold">{results.xpGained}</span> XP</div>
              <p className="text-xs text-gray-500">Earned</p>
            </div>
          </div>
          {results.recommendation && (
            <div className="bg-blue-50 text-blue-800 p-4 rounded-xl text-sm text-left mb-4">
              <p className="font-medium mb-1">💡 Recommendation</p>
              {results.recommendation}
            </div>
          )}
          <button onClick={resetQuiz} className="btn-primary flex items-center gap-2 mx-auto">
            <RotateCcw className="w-4 h-4" /> Try Again
          </button>
        </div>

        {/* Answer Review */}
        <h3 className="font-semibold text-gray-900 mb-4">Review Answers</h3>
        <div className="space-y-4">
          {questions.map((q, i) => {
            const isCorrect = q.correctAnswer === (answers[i] || '');
            return (
              <div key={i} className={`card p-4 border-l-4 ${isCorrect ? 'border-green-500' : 'border-red-500'}`}>
                <div className="flex items-start gap-3">
                  {isCorrect ? <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5" /> : <XCircle className="w-5 h-5 text-red-500 mt-0.5" />}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 mb-1">{q.question}</p>
                    <p className="text-xs text-gray-600">Your answer: <span className={isCorrect ? 'text-green-600' : 'text-red-600'}>{answers[i] || 'Not answered'}</span></p>
                    {!isCorrect && <p className="text-xs text-green-600">Correct answer: {q.correctAnswer}</p>}
                    {q.explanation && <p className="text-xs text-gray-500 mt-1 italic">{q.explanation}</p>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}
