import mongoose from 'mongoose';

const learningProgressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },
  topic: { type: String, required: true },
  skillLevel: { type: Number, min: 0, max: 100, default: 0 },
  quizScore: { type: Number, default: 0 },
  quizAttempts: { type: Number, default: 0 },
  practiceScore: { type: Number, default: 0 },
  practiceAttempts: { type: Number, default: 0 },
  mockTestScore: { type: Number, default: 0 },
  mockTestAttempts: { type: Number, default: 0 },
  timeSpent: { type: Number, default: 0 }, // in minutes
  lastPracticed: Date,
  isStrong: { type: Boolean, default: false },
  isWeak: { type: Boolean, default: false },
}, { timestamps: true });

learningProgressSchema.index({ user: 1, subject: 1, topic: 1 }, { unique: true });

export default mongoose.model('LearningProgress', learningProgressSchema);
