import mongoose from 'mongoose';

const mockTestSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subject: { type: String, required: true },
  topic: String,
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  duration: { type: Number, required: true }, // in minutes
  totalQuestions: { type: Number, default: 0 },
  totalMarks: { type: Number, default: 0 },
  questions: [{
    type: { type: String, enum: ['mcq', 'true-false', 'fill-blank', 'scenario'] },
    question: String,
    options: [String],
    correctAnswer: String,
    explanation: String,
    marks: { type: Number, default: 1 },
  }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isAIGenerated: { type: Boolean, default: false },
  isPublished: { type: Boolean, default: true },
  attemptedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });

export default mongoose.model('MockTest', mockTestSchema);
