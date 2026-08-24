import mongoose from 'mongoose';

const codingProblemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  subject: { type: String, required: true },
  topic: String,
  languages: [{ type: String }],
  starterCode: { type: Map, of: String },
  solution: { type: Map, of: String },
  testCases: [{
    input: String,
    expectedOutput: String,
    isPublic: { type: Boolean, default: true },
  }],
  examples: [{
    input: String,
    output: String,
    explanation: String,
  }],
  constraints: [String],
  timeComplexity: String,
  spaceComplexity: String,
  tags: [String],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  solvedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  totalSolved: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('CodingProblem', codingProblemSchema);
