import { useState, useEffect } from 'react';
import api from '../../services/api.js';
import { ClipboardCheck, Clock, Play, CheckCircle2, XCircle, ArrowLeft, Trophy, BarChart3, Loader2, RotateCcw, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

const SUBJECTS = ['Computer Science', 'Database', 'Programming', 'Web Development'];

export default function MockTestPage() {
  const [view, setView] = useState('list'); // list, test, results
  const [tests, setTests] = useState([]);
  const [currentTest, setCurrentTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    api.getMockTests().then(setTests).catch(() => {});
    api.getMockTestHistory().then(setHistory).catch(() => {});
  }, []);

  useEffect(() => {
    let interval;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0 && timerActive) {
      handleSubmit();
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  const startTest = async (test) => {
    try {
      const data = await api.getMockTestById(test._id);
      setCurrentTest(data);
      setAnswers({});
      setView('test');
      setTimeLeft((data.duration || 30) * 60);
      setTimerActive(true);
    } catch {
      toast.error('Failed to load test');
    }
  };

  const handleSubmit = async () => {
    setTimerActive(false);
    setLoading(true);
    try {
      const answerArray = currentTest.questions.map((_, i) => ({
        questionIndex: i,
        answer: answers[i] || '',
        markedForReview: false,
      }));

      let correct = 0, incorrect = 0, unattempted = 0, score = 0;
      const processed = currentTest.questions.map((q, i) => {
        if (!answers[i]) { unattempted++; return { questionIndex: i, answer: '', isCorrect: false }; }
        const isCorrect = q.correctAnswer === answers[i];
        if (isCorrect) { correct++; score += q.marks || 1; }
        else incorrect++;
        return { questionIndex: i, answer: answers[i], isCorrect };
      });

      const totalMarks = currentTest.totalMarks || currentTest.questions.length;
      setResults({
        score,
        totalMarks,
        percentage: Math.round((score / totalMarks) * 100),
        correctAnswers: correct,
        incorrectAnswers: incorrect,
        unattempted,
        timeTaken: (currentTest.duration * 60) - timeLeft,
        questions: currentTest.questions,
        processedAnswers: processed,
      });
      setView('results');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  // Test List View
  if (view === 'list') {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Mock Tests</h1>
          <p className="text-gray-600">Simulate real exam conditions with timed tests</p>
        </div>

        {tests.length === 0 ? (
          <div className="text-center py-16">
            <ClipboardCheck className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No mock tests available</h3>
            <p className="text-gray-500">Tests will appear here once created by teachers.</p>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {tests.map(test => (
                <div key={test._id} className="card-hover p-5">
                  <div className="flex items-start justify-between mb-3">
                    <span className="badge-blue">{test.difficulty}</span>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Clock className="w-4 h-4" /> {test.duration} min
                    </div>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{test.title}</h3>
                  <p className="text-sm text-gray-500 mb-4">{test.subject} • {test.totalQuestions} questions • {test.totalMarks} marks</p>
                  <button onClick={() => startTest(test)} className="btn-primary w-full flex items-center justify-center gap-2 text-sm">
                    <Play className="w-4 h-4" /> Start Test
                  </button>
                </div>
              ))}
            </div>

            {/* Recent Attempts */}
            {history.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Attempts</h2>
                <div className="space-y-3">
                  {history.slice(0, 5).map(attempt => (
                    <div key={attempt._id} className="card p-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{attempt.mockTest?.title || 'Mock Test'}</p>
                        <p className="text-sm text-gray-500">{new Date(attempt.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-6 text-sm">
                        <span className="text-gray-600">{attempt.correctAnswers}/{attempt.correctAnswers + attempt.incorrectAnswers + attempt.unattempted}</span>
                        <span className={`font-bold ${attempt.percentage >= 70 ? 'text-green-600' : attempt.percentage >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {attempt.percentage}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  // Test View
  if (view === 'test' && currentTest) {
    return (
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 card p-4">
          <div>
            <h2 className="font-semibold text-gray-900">{currentTest.title}</h2>
            <p className="text-sm text-gray-500">Question {Object.keys(answers).length}/{currentTest.questions.length} answered</p>
          </div>
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 text-sm font-mono ${timeLeft < 300 ? 'text-red-600 font-bold' : 'text-gray-600'}`}>
              <Clock className="w-4 h-4" /> {formatTime(timeLeft)}
            </div>
            <button onClick={handleSubmit} disabled={loading}
              className="btn-primary text-sm py-2 px-4">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Test'}
            </button>
          </div>
        </div>

        {/* Question Nav */}
        <div className="flex flex-wrap gap-2 mb-6">
          {currentTest.questions.map((_, i) => (
            <button key={i}
              onClick={() => document.getElementById(`mt-q-${i}`)?.scrollIntoView({ behavior: 'smooth' })}
              className={`w-9 h-9 rounded-lg text-xs font-medium ${
                answers[i] ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-500'
              }`}>
              {i + 1}
            </button>
          ))}
        </div>

        {/* Questions */}
        <div className="space-y-6">
          {currentTest.questions.map((q, i) => (
            <div key={i} id={`mt-q-${i}`} className="card p-6">
              <div className="flex items-start gap-3 mb-4">
                <span className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center text-sm font-bold text-primary-700 flex-shrink-0">
                  {i + 1}
                </span>
                <div className="flex-1">
                  <span className="badge text-xs mb-2">{q.type} • {q.marks || 1} mark{(q.marks || 1) > 1 ? 's' : ''}</span>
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
      </div>
    );
  }

  // Results View
  if (view === 'results' && results) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="card p-8 mb-6 text-center">
          <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-10 h-10 text-primary-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Test Complete!</h2>
          <div className="text-5xl font-bold text-primary-600 mb-4">{results.percentage}%</div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Score', value: `${results.score}/${results.totalMarks}`, color: 'text-primary-600' },
              { label: 'Correct', value: results.correctAnswers, color: 'text-green-600' },
              { label: 'Incorrect', value: results.incorrectAnswers, color: 'text-red-600' },
              { label: 'Unattempted', value: results.unattempted, color: 'text-yellow-600' },
            ].map((s, i) => (
              <div key={i} className="p-3 bg-gray-50 rounded-xl">
                <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>

          <p className="text-sm text-gray-600 mb-4">Time taken: {formatTime(results.timeTaken)}</p>

          <div className="flex justify-center gap-3">
            <button onClick={() => setView('list')} className="btn-secondary flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" /> Back to Tests
            </button>
            <button onClick={() => setView('list')} className="btn-primary flex items-center gap-2">
              <RotateCcw className="w-4 h-4" /> Try Another Test
            </button>
          </div>
        </div>

        {/* Answer Review */}
        <h3 className="font-semibold text-gray-900 mb-4">Review Answers</h3>
        <div className="space-y-4">
          {results.questions.map((q, i) => {
            const pa = results.processedAnswers[i];
            const isCorrect = pa?.isCorrect;
            return (
              <div key={i} className={`card p-4 border-l-4 ${isCorrect ? 'border-green-500' : pa?.answer ? 'border-red-500' : 'border-yellow-500'}`}>
                <div className="flex items-start gap-3">
                  {isCorrect ? <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5" /> :
                    pa?.answer ? <XCircle className="w-5 h-5 text-red-500 mt-0.5" /> :
                    <Eye className="w-5 h-5 text-yellow-500 mt-0.5" />}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 mb-1">{q.question}</p>
                    <p className="text-xs text-gray-600">Your answer: <span className={isCorrect ? 'text-green-600 font-medium' : pa?.answer ? 'text-red-600 font-medium' : 'text-yellow-600'}>{pa?.answer || 'Not attempted'}</span></p>
                    {!isCorrect && <p className="text-xs text-green-600">Correct: {q.correctAnswer}</p>}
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
