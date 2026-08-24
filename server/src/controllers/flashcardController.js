import Flashcard from '../models/Flashcard.js';
import { generateFlashcards } from '../utils/aiHelper.js';
import User from '../models/User.js';

export const createFlashcardDeck = async (req, res) => {
  try {
    const { deck, subject, topic, cards } = req.body;
    const flashcard = await Flashcard.create({
      user: req.user.id,
      deck,
      subject,
      topic,
      cards,
      totalCards: cards.length,
      isAIGenerated: false,
    });
    res.status(201).json(flashcard);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const generateFlashcardDeck = async (req, res) => {
  try {
    const { topic, subject, count } = req.body;
    const cards = await generateFlashcards(topic, count || 10);

    const flashcard = await Flashcard.create({
      user: req.user.id,
      deck: `AI: ${topic}`,
      subject,
      topic,
      cards,
      totalCards: cards.length,
      isAIGenerated: true,
    });

    res.status(201).json(flashcard);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Flashcard generation error' });
  }
};

export const getFlashcardDecks = async (req, res) => {
  try {
    const decks = await Flashcard.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(decks);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const getFlashcardDeck = async (req, res) => {
  try {
    const deck = await Flashcard.findOne({ _id: req.params.id, user: req.user.id });
    if (!deck) return res.status(404).json({ message: 'Flashcard deck not found' });
    res.json(deck);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const updateCardStatus = async (req, res) => {
  try {
    const { cardIndex, status } = req.body; // status: 'known', 'mastered', 'needsRevision'
    const deck = await Flashcard.findOne({ _id: req.params.id, user: req.user.id });
    if (!deck) return res.status(404).json({ message: 'Flashcard deck not found' });

    if (cardIndex >= 0 && cardIndex < deck.cards.length) {
      deck.cards[cardIndex].known = status === 'known' || status === 'mastered';
      deck.cards[cardIndex].mastered = status === 'mastered';
      deck.cards[cardIndex].needsRevision = status === 'needsRevision';
      deck.cards[cardIndex].timesReviewed += 1;

      deck.completedCards = deck.cards.filter(c => c.known || c.mastered).length;
      await deck.save();
    }

    // Award XP
    const user = await User.findById(req.user.id);
    user.addXP(2);
    await user.save();

    res.json(deck);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const deleteFlashcardDeck = async (req, res) => {
  try {
    const deck = await Flashcard.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!deck) return res.status(404).json({ message: 'Flashcard deck not found' });
    res.json({ message: 'Flashcard deck deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};
