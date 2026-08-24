import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  fileName: { type: String, required: true },
  fileType: { type: String, enum: ['pdf', 'ppt', 'txt', 'doc', 'other'], default: 'other' },
  fileSize: { type: Number, default: 0 },
  filePath: { type: String, default: '' },
  content: { type: String, default: '' },
  summary: { type: String, default: '' },
  keyPoints: [String],
  flashcards: [{
    front: String,
    back: String,
  }],
  questionsAsked: [{ question: String, answer: String, timestamp: Date }],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model('Document', documentSchema);
