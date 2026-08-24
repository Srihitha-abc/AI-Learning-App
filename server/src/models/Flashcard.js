import mongoose from 'mongoose';

const flashcardSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deck: { type: String, required: true },
  subject: String,
  topic: String,
  cards: [{
    front: { type: String, required: true },
    back: { type: String, required: true },
    known: { type: Boolean, default: false },
    mastered: { type: Boolean, default: false },
    needsRevision: { type: Boolean, default: false },
    timesReviewed: { type: Number, default: 0 },
  }],
  totalCards: { type: Number, default: 0 },
  completedCards: { type: Number, default: 0 },
  isAIGenerated: { type: Boolean, default: false },
  sourceDocument: { type: mongoose.Schema.Types.ObjectId, ref: 'Document' },
}, { timestamps: true });

export default mongoose.model('Flashcard', flashcardSchema);
