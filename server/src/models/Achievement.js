import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  icon: { type: String, default: '🏆' },
  category: { type: String, enum: ['streak', 'quiz', 'coding', 'general', 'learning', 'social'], required: true },
  requirement: { type: Number, required: true },
  xpReward: { type: Number, default: 100 },
  badgeColor: { type: String, default: '#FFD700' },
}, { timestamps: true });

export default mongoose.model('Achievement', achievementSchema);
