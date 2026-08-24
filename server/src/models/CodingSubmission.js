import mongoose from 'mongoose';

const codingSubmissionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  problem: { type: mongoose.Schema.Types.ObjectId, ref: 'CodingProblem' },
  language: { type: String, required: true },
  code: { type: String, required: true },
  input: { type: String, default: '' },
  output: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'accepted', 'wrong-answer', 'error', 'timeout'], default: 'pending' },
  compilationError: String,
  runtimeError: String,
  executionTime: { type: Number, default: 0 },
  isPractice: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('CodingSubmission', codingSubmissionSchema);
