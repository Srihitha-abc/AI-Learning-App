import express from 'express';
import { createFlashcardDeck, generateFlashcardDeck, getFlashcardDecks, getFlashcardDeck, updateCardStatus, deleteFlashcardDeck } from '../controllers/flashcardController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.post('/', auth, createFlashcardDeck);
router.post('/generate', auth, generateFlashcardDeck);
router.get('/', auth, getFlashcardDecks);
router.get('/:id', auth, getFlashcardDeck);
router.put('/:id/card', auth, updateCardStatus);
router.delete('/:id', auth, deleteFlashcardDeck);

export default router;
