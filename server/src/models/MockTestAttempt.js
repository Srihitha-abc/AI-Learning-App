import mongoose from 'mongoose';

const mockTestAttemptSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mockTest: { type: mongoose.Schema.Types.ObjectId, ref: 'MockTest', required: true },
  answers: [{
    questionIndex: Number,
    answer: String,
    isCorrect: Boolean,
    markedForReview: Boolean,
  }],
  score: { type: Number, default: 0 },
  totalMarks: { type: Number, default: 0 },
  percentage: { type: Number, default: 0 },
  correctAnswers: { type: Number, default: 0 },
  incorrectAnswers: { type: Number, default: 0 },
  unattempted: { type: Number, default: 0 },
  timeTaken: { type: Number, default: 0 },
  subject: String,
  topic: String,
  difficulty: String,
  topicPerformance: [{ topic: String, score: Number, total: Number }],
}, { timestamps: true });

export default mongoose.model('MockTestAttempt', mockTestAttemptSchema);
