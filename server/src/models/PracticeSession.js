import mongoose from 'mongoose';

const practiceSessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },
  topic: String,
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  questions: [{
    type: { type: String, enum: ['mcq', 'true-false', 'fill-blank', 'scenario'] },
    question: String,
    options: [String],
    correctAnswer: String,
    explanation: String,
  }],
  answers: [{
    questionIndex: Number,
    answer: String,
    isCorrect: Boolean,
  }],
  score: { type: Number, default: 0 },
  totalQuestions: { type: Number, default: 0 },
  completed: { type: Boolean, default: false },
  topicPerformance: [{ topic: String, score: Number, total: Number }],
}, { timestamps: true });

export default mongoose.model('PracticeSession', practiceSessionSchema);
