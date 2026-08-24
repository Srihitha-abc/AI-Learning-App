import mongoose from 'mongoose';

const quizSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subject: { type: String, required: true },
  topic: { type: String },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  questions: [{
    type: { type: String, enum: ['mcq', 'true-false', 'fill-blank', 'scenario'], required: true },
    question: { type: String, required: true },
    options: [String],
    correctAnswer: { type: String, required: true },
    explanation: { type: String, default: '' },
  }],
  totalQuestions: { type: Number, default: 0 },
  isAIGenerated: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Quiz', quizSchema);
