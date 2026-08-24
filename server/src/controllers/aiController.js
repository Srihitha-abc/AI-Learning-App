import { callAI, generateQuizQuestions, generateFlashcards } from '../utils/aiHelper.js';
import ChatHistory from '../models/ChatHistory.js';

export const tutorChat = async (req, res) => {
  try {
    const { message, chatId } = req.body;

    let chat = null;
    if (chatId) {
      chat = await ChatHistory.findOne({ _id: chatId, user: req.user.id });
    }

    if (!chat) {
      chat = await ChatHistory.create({
        user: req.user.id,
        sessionTitle: message.substring(0, 50) + '...',
        messages: [],
      });
    }

    chat.messages.push({ role: 'user', content: message });

    const conversationContext = chat.messages.map(m => `${m.role}: ${m.content}`).join('\n');
    const systemInstruction = 'You are an AI Tutor for an EdTech platform. Provide clear, concise, educational explanations. Use markdown formatting. Include examples when helpful. Be encouraging and supportive.';
    const prompt = `Previous conversation:\n${conversationContext}\n\nProvide a helpful educational response to the latest question. Use markdown formatting, code blocks where appropriate, and provide step-by-step explanations.`;

    const response = await callAI(prompt, systemInstruction);

    chat.messages.push({ role: 'assistant', content: response });

    if (chat.messages.length <= 2) {
      chat.sessionTitle = message.substring(0, 50) + (message.length > 50 ? '...' : '');
    }

    await chat.save();

    res.json({
      chatId: chat._id,
      response,
      messages: chat.messages,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'AI Tutor error' });
  }
};

export const getChatHistory = async (req, res) => {
  try {
    const chats = await ChatHistory.find({ user: req.user.id })
      .select('sessionTitle createdAt')
      .sort({ updatedAt: -1 });
    res.json(chats);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const getChatById = async (req, res) => {
  try {
    const chat = await ChatHistory.findOne({ _id: req.params.id, user: req.user.id });
    if (!chat) return res.status(404).json({ message: 'Chat not found' });
    res.json(chat);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const deleteChat = async (req, res) => {
  try {
    await ChatHistory.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    res.json({ message: 'Chat deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const generateQuiz = async (req, res) => {
  try {
    const { subject, topic, difficulty, count } = req.body;
    const questions = await generateQuizQuestions(subject, topic, difficulty || 'medium', count || 5);
    res.json({ questions });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Quiz generation error' });
  }
};

export const codingHelp = async (req, res) => {
  try {
    const { message, language, code } = req.body;

    const langNames = {
      python: 'Python',
      javascript: 'JavaScript',
      java: 'Java',
      cpp: 'C++',
      c: 'C',
    };
    const langName = langNames[language] || language || 'the language the student requests';

    const prompt = `You are an expert coding tutor. The student is working with ${langName}.

${code ? `Their current code:\n\`\`\`${language}\n${code}\n\`\`\`\n` : ''}
Student question: ${message}

IMPORTANT: Provide your answer and ALL code examples specifically in ${langName}. Use ${langName} syntax, ${langName} standard library, and ${langName} coding conventions. Do NOT use any other programming language in your response.`;

    const response = await callAI(prompt, `You are an expert ${langName} coding tutor. Help students with clear explanations, ${langName} code examples, debugging, optimization tips, and time/space complexity analysis. Always respond in ${langName}.`);
    res.json({ response });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Coding help error' });
  }
};

export const summarizeDocument = async (req, res) => {
  try {
    const { content, fileName } = req.body;
    const prompt = `Analyze and summarize the following document content from "${fileName}":\n\n${content}\n\nProvide:\n1. A concise summary\n2. Key points (as a numbered list)\n3. Important concepts to remember\n\nFormat with markdown.`;

    const response = await callAI(prompt, 'You are a document analysis AI. Provide concise summaries, extract key points, and highlight important concepts.');
    res.json({ summary: response });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Document summarization error' });
  }
};

export const generateFlashcardsFromTopic = async (req, res) => {
  try {
    const { topic, count } = req.body;
    const flashcards = await generateFlashcards(topic, count || 10);
    res.json({ flashcards });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Flashcard generation error' });
  }
};
