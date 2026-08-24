import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Course from './models/Course.js';
import Quiz from './models/Quiz.js';
import MockTest from './models/MockTest.js';
import Achievement from './models/Achievement.js';
import LearningProgress from './models/LearningProgress.js';
import Flashcard from './models/Flashcard.js';
import CodingProblem from './models/CodingProblem.js';
import PracticeSession from './models/PracticeSession.js';
import QuizAttempt from './models/QuizAttempt.js';
import MockTestAttempt from './models/MockTestAttempt.js';
import CodingSubmission from './models/CodingSubmission.js';

dotenv.config();

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Course.deleteMany({});
    await Quiz.deleteMany({});
    await MockTest.deleteMany({});
    await Achievement.deleteMany({});
    await LearningProgress.deleteMany({});
    await Flashcard.deleteMany({});
    await CodingProblem.deleteMany({});
    await PracticeSession.deleteMany({});
    await QuizAttempt.deleteMany({});
    await MockTestAttempt.deleteMany({});
    await CodingSubmission.deleteMany({});

    // Create users
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@learnai.com',
      password: 'admin123',
      role: 'admin',
      xp: 500,
      level: 2,
      streak: 10,
      longestStreak: 15,
    });

    const teacher = await User.create({
      name: 'Dr. Sarah Chen',
      email: 'teacher@learnai.com',
      password: 'teacher123',
      role: 'teacher',
      xp: 1200,
      level: 4,
    });

    const student1 = await User.create({
      name: 'Alex Johnson',
      email: 'student@learnai.com',
      password: 'student123',
      role: 'student',
      xp: 850,
      level: 3,
      streak: 5,
      longestStreak: 12,
    });

    const student2 = await User.create({
      name: 'Emily Rodriguez',
      email: 'emily@learnai.com',
      password: 'student123',
      role: 'student',
      xp: 1500,
      level: 4,
      streak: 7,
      longestStreak: 21,
    });

    console.log('Users created');

    // Create courses
    const courses = await Course.insertMany([
      {
        title: 'Introduction to Computer Science',
        description: 'Fundamental concepts of computer science including algorithms, data structures, and computational thinking.',
        subject: 'Computer Science',
        difficulty: 'beginner',
        createdBy: teacher._id,
        isPublished: true,
        topics: [
          { title: 'What is Computer Science?', content: 'An overview of the field.', order: 1 },
          { title: 'Binary and Data', content: 'How computers represent information.', order: 2 },
          { title: 'Introduction to Algorithms', content: 'Step-by-step problem solving.', order: 3 },
        ],
      },
      {
        title: 'Data Structures & Algorithms',
        description: 'Learn essential data structures and algorithms for technical interviews and competitive programming.',
        subject: 'Computer Science',
        difficulty: 'intermediate',
        createdBy: teacher._id,
        isPublished: true,
        topics: [
          { title: 'Arrays and Strings', content: 'Fundamental data structures.', order: 1 },
          { title: 'Linked Lists', content: 'Dynamic data structures.', order: 2 },
          { title: 'Trees and Graphs', content: 'Non-linear data structures.', order: 3 },
          { title: 'Sorting & Searching', content: 'Essential algorithms.', order: 4 },
        ],
      },
      {
        title: 'Database Management Systems',
        description: 'Master SQL, normalization, transactions, and database design principles.',
        subject: 'Database',
        difficulty: 'intermediate',
        createdBy: teacher._id,
        isPublished: true,
        topics: [
          { title: 'Introduction to Databases', content: 'What are databases and why we need them.', order: 1 },
          { title: 'SQL Fundamentals', content: 'SELECT, INSERT, UPDATE, DELETE.', order: 2 },
          { title: 'Normalization', content: '1NF, 2NF, 3NF, BCNF.', order: 3 },
          { title: 'Transactions', content: 'ACID properties.', order: 4 },
        ],
      },
      {
        title: 'Web Development Bootcamp',
        description: 'Complete web development from HTML/CSS to React and Node.js.',
        subject: 'Web Development',
        difficulty: 'beginner',
        createdBy: teacher._id,
        isPublished: true,
        topics: [
          { title: 'HTML & CSS Basics', content: 'Building blocks of the web.', order: 1 },
          { title: 'JavaScript Fundamentals', content: 'Making pages interactive.', order: 2 },
          { title: 'React Introduction', content: 'Component-based UI.', order: 3 },
          { title: 'Node.js & Express', content: 'Backend development.', order: 4 },
        ],
      },
      {
        title: 'Python Programming',
        description: 'Learn Python from basics to advanced topics including OOP and data science.',
        subject: 'Programming',
        difficulty: 'beginner',
        createdBy: teacher._id,
        isPublished: true,
        topics: [
          { title: 'Python Basics', content: 'Variables, types, and operators.', order: 1 },
          { title: 'Control Flow', content: 'If statements and loops.', order: 2 },
          { title: 'Functions & Modules', content: 'Organizing code.', order: 3 },
          { title: 'Object-Oriented Programming', content: 'Classes and objects.', order: 4 },
        ],
      },
    ]);
    console.log('Courses created');

    // Create quizzes
    const quizzes = await Quiz.insertMany([
      {
        title: 'CS Fundamentals Quiz',
        subject: 'Computer Science',
        topic: 'Algorithms',
        difficulty: 'easy',
        createdBy: teacher._id,
        totalQuestions: 5,
        questions: [
          { type: 'mcq', question: 'What is an algorithm?', options: ['A type of computer', 'A step-by-step procedure to solve a problem', 'A programming language', 'A hardware component'], correctAnswer: 'A step-by-step procedure to solve a problem', explanation: 'An algorithm is a finite sequence of well-defined instructions for solving a class of problems.' },
          { type: 'mcq', question: 'What is the time complexity of binary search?', options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], correctAnswer: 'O(log n)', explanation: 'Binary search halves the search space with each comparison.' },
          { type: 'true-false', question: 'A stack follows the FIFO principle.', correctAnswer: 'False', explanation: 'A stack follows LIFO (Last In, First Out).' },
          { type: 'mcq', question: 'Which data structure is used in BFS?', options: ['Stack', 'Queue', 'Tree', 'Hash Table'], correctAnswer: 'Queue', explanation: 'BFS uses a queue to explore nodes level by level.' },
          { type: 'fill-blank', question: 'The process of finding the shortest path between two nodes is called _____.', correctAnswer: 'shortest path algorithm', explanation: 'Algorithms like Dijkstra\'s find the shortest path.' },
        ],
      },
      {
        title: 'SQL & Databases Quiz',
        subject: 'Database',
        topic: 'SQL',
        difficulty: 'medium',
        createdBy: teacher._id,
        totalQuestions: 5,
        questions: [
          { type: 'mcq', question: 'What does SQL stand for?', options: ['Structured Query Language', 'Simple Query Language', 'Standard Query Logic', 'System Query Language'], correctAnswer: 'Structured Query Language', explanation: 'SQL stands for Structured Query Language.' },
          { type: 'mcq', question: 'Which command is used to retrieve data?', options: ['GET', 'FETCH', 'SELECT', 'RETRIEVE'], correctAnswer: 'SELECT', explanation: 'The SELECT statement retrieves data from a database.' },
          { type: 'true-false', question: 'Primary key allows NULL values.', correctAnswer: 'False', explanation: 'A primary key must be unique and cannot contain NULL values.' },
          { type: 'mcq', question: 'What is normalization?', options: ['Deleting data', 'Organizing data to reduce redundancy', 'Encrypting data', 'Backing up data'], correctAnswer: 'Organizing data to reduce redundancy', explanation: 'Normalization organizes tables to minimize data redundancy.' },
          { type: 'fill-blank', question: 'The ____ constraint ensures unique values in a column.', correctAnswer: 'UNIQUE', explanation: 'The UNIQUE constraint ensures all values in a column are different.' },
        ],
      },
      {
        title: 'Python Basics Quiz',
        subject: 'Programming',
        topic: 'Python',
        difficulty: 'easy',
        createdBy: teacher._id,
        totalQuestions: 5,
        questions: [
          { type: 'mcq', question: 'What is Python primarily used for?', options: ['Web browsing only', 'General-purpose programming', 'Hardware design', 'Spreadsheet management'], correctAnswer: 'General-purpose programming', explanation: 'Python is a versatile general-purpose programming language.' },
          { type: 'true-false', question: 'Python is a statically typed language.', correctAnswer: 'False', explanation: 'Python is dynamically typed.' },
          { type: 'mcq', question: 'How do you create a comment in Python?', options: ['//', '/*', '#', '--'], correctAnswer: '#', explanation: 'In Python, comments start with #.' },
          { type: 'fill-blank', question: 'The _____ function is used to display output in Python.', correctAnswer: 'print', explanation: 'The print() function outputs text to the console.' },
          { type: 'mcq', question: 'What data type is [1, 2, 3] in Python?', options: ['Tuple', 'Dictionary', 'List', 'Set'], correctAnswer: 'List', explanation: 'Square brackets [] denote a list in Python.' },
        ],
      },
    ]);
    console.log('Quizzes created');

    // Create mock tests
    const mockTests = await MockTest.insertMany([
      {
        title: 'Full Stack Development Mock Test',
        subject: 'Web Development',
        topic: 'Full Stack',
        difficulty: 'medium',
        duration: 30,
        createdBy: teacher._id,
        totalQuestions: 5,
        totalMarks: 5,
        questions: [
          { type: 'mcq', question: 'What is the virtual DOM?', options: ['A copy of the real DOM', 'A browser API', 'A database', 'A CSS framework'], correctAnswer: 'A copy of the real DOM', marks: 1, explanation: 'The virtual DOM is a lightweight copy of the real DOM used for performance optimization.' },
          { type: 'mcq', question: 'What does Express.js provide?', options: ['Frontend framework', 'Database', 'Web application framework for Node.js', 'Compiler'], correctAnswer: 'Web application framework for Node.js', marks: 1, explanation: 'Express is a minimal web framework for Node.js.' },
          { type: 'true-false', question: 'MongoDB is a relational database.', correctAnswer: 'False', marks: 1, explanation: 'MongoDB is a NoSQL document database.' },
          { type: 'mcq', question: 'What is middleware in Express?', options: ['Frontend code', 'Functions with access to req/res', 'Database queries', 'HTML templates'], correctAnswer: 'Functions with access to req/res', marks: 1, explanation: 'Middleware functions have access to request and response objects.' },
          { type: 'fill-blank', question: 'The HTTP method _____ is used to update resources.', correctAnswer: 'PUT', marks: 1, explanation: 'PUT is used for updating resources in REST APIs.' },
        ],
      },
      {
        title: 'Data Structures Mock Test',
        subject: 'Computer Science',
        topic: 'Data Structures',
        difficulty: 'hard',
        duration: 45,
        createdBy: teacher._id,
        totalQuestions: 5,
        totalMarks: 5,
        questions: [
          { type: 'mcq', question: 'What is the worst-case time complexity of quicksort?', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], correctAnswer: 'O(n²)', marks: 1, explanation: 'Quicksort degrades to O(n²) with poor pivot selection.' },
          { type: 'mcq', question: 'What is a hash table?', options: ['Sorted array', 'Key-value store with O(1) lookup', 'Linked list', 'Binary tree'], correctAnswer: 'Key-value store with O(1) lookup', marks: 1, explanation: 'Hash tables provide average O(1) for insertions and lookups.' },
          { type: 'true-false', question: 'A binary tree has at most 3 children per node.', correctAnswer: 'False', marks: 1, explanation: 'A binary tree has at most 2 children per node.' },
          { type: 'mcq', question: 'Which traversal visits nodes in sorted order for a BST?', options: ['Pre-order', 'Post-order', 'In-order', 'Level-order'], correctAnswer: 'In-order', marks: 1, explanation: 'In-order traversal of a BST produces sorted output.' },
          { type: 'fill-blank', question: 'A _____ is a complete binary tree that satisfies the heap property.', correctAnswer: 'heap', marks: 1, explanation: 'A heap is a specialized tree-based data structure.' },
        ],
      },
    ]);
    console.log('Mock tests created');

    // Create achievements
    const achievements = await Achievement.insertMany([
      { title: 'First Steps', description: 'Complete your first quiz', icon: '🎯', category: 'quiz', requirement: 1, xpReward: 50, badgeColor: '#4CAF50' },
      { title: 'Quiz Master', description: 'Complete 10 quizzes', icon: '🏆', category: 'quiz', requirement: 10, xpReward: 200, badgeColor: '#FFD700' },
      { title: '7-Day Streak', description: 'Maintain a 7-day learning streak', icon: '🔥', category: 'streak', requirement: 7, xpReward: 150, badgeColor: '#FF5722' },
      { title: '30-Day Warrior', description: 'Maintain a 30-day learning streak', icon: '⚡', category: 'streak', requirement: 30, xpReward: 500, badgeColor: '#9C27B0' },
      { title: 'First Code Submission', description: 'Submit your first code', icon: '💻', category: 'coding', requirement: 1, xpReward: 50, badgeColor: '#2196F3' },
      { title: 'Code Warrior', description: 'Submit 25 coding solutions', icon: '⚔️', category: 'coding', requirement: 25, xpReward: 300, badgeColor: '#F44336' },
      { title: '100 Questions Solved', description: 'Answer 100 questions correctly', icon: '💯', category: 'general', requirement: 100, xpReward: 250, badgeColor: '#E91E63' },
      { title: 'Knowledge Seeker', description: 'Study 10 different topics', icon: '📚', category: 'learning', requirement: 10, xpReward: 200, badgeColor: '#009688' },
      { title: 'First Mock Test', description: 'Complete your first mock test', icon: '📝', category: 'quiz', requirement: 1, xpReward: 75, badgeColor: '#795548' },
      { title: 'Perfect Score', description: 'Get 100% on a quiz', icon: '⭐', category: 'general', requirement: 1, xpReward: 300, badgeColor: '#FFC107' },
    ]);
    console.log('Achievements created');

    // Create learning progress for student1
    await LearningProgress.insertMany([
      { user: student1._id, subject: 'Computer Science', topic: 'Algorithms', skillLevel: 85, quizScore: 17, quizAttempts: 2, isStrong: true },
      { user: student1._id, subject: 'Computer Science', topic: 'Data Structures', skillLevel: 72, quizScore: 14, quizAttempts: 2 },
      { user: student1._id, subject: 'Database', topic: 'SQL', skillLevel: 88, quizScore: 18, quizAttempts: 2, isStrong: true },
      { user: student1._id, subject: 'Database', topic: 'Normalization', skillLevel: 62, quizScore: 12, quizAttempts: 2 },
      { user: student1._id, subject: 'Database', topic: 'Transactions', skillLevel: 78, quizScore: 15, quizAttempts: 2 },
      { user: student1._id, subject: 'Database', topic: 'Indexing', skillLevel: 35, quizScore: 7, quizAttempts: 2, isWeak: true },
      { user: student1._id, subject: 'Programming', topic: 'Python', skillLevel: 65, quizScore: 13, quizAttempts: 2 },
      { user: student1._id, subject: 'Web Development', topic: 'React', skillLevel: 45, quizScore: 9, quizAttempts: 2, isWeak: true },
      { user: student1._id, subject: 'Web Development', topic: 'Node.js', skillLevel: 55, quizScore: 11, quizAttempts: 2 },
    ]);
    console.log('Learning progress created');

    // Create flashcard decks for student1
    await Flashcard.insertMany([
      {
        user: student1._id,
        deck: 'DSA Fundamentals',
        subject: 'Computer Science',
        topic: 'Data Structures',
        isAIGenerated: true,
        totalCards: 5,
        completedCards: 3,
        cards: [
          { front: 'What is a Stack?', back: 'A LIFO (Last In, First Out) data structure', known: true, mastered: false, timesReviewed: 3 },
          { front: 'What is a Queue?', back: 'A FIFO (First In, First Out) data structure', known: true, mastered: true, timesReviewed: 5 },
          { front: 'What is a Binary Tree?', back: 'A tree where each node has at most 2 children', known: true, mastered: false, timesReviewed: 2 },
          { front: 'What is a Hash Table?', back: 'A key-value store with O(1) average lookup using a hash function', known: false, needsRevision: true, timesReviewed: 1 },
          { front: 'What is Big O notation?', back: 'A notation describing the upper bound of algorithm complexity', known: false, needsRevision: false, timesReviewed: 0 },
        ],
      },
      {
        user: student1._id,
        deck: 'SQL Commands',
        subject: 'Database',
        topic: 'SQL',
        isAIGenerated: false,
        totalCards: 4,
        completedCards: 2,
        cards: [
          { front: 'SELECT', back: 'Retrieves data from a database table', known: true, mastered: true, timesReviewed: 6 },
          { front: 'INSERT INTO', back: 'Adds new rows to a table', known: true, mastered: true, timesReviewed: 4 },
          { front: 'UPDATE', back: 'Modifies existing records in a table', known: false, needsRevision: true, timesReviewed: 2 },
          { front: 'DELETE', back: 'Removes rows from a table', known: false, needsRevision: false, timesReviewed: 0 },
        ],
      },
    ]);
    console.log('Flashcards created');

    // Create some coding problems
    await CodingProblem.insertMany([
      {
        title: 'Two Sum',
        description: 'Given an array of integers and a target, return indices of two numbers that add up to the target.',
        difficulty: 'easy',
        subject: 'Programming',
        topic: 'Arrays',
        languages: ['python', 'javascript', 'java', 'cpp'],
        starterCode: new Map([['python', 'def two_sum(nums, target):\n    # Write your solution here\n    pass'], ['javascript', 'function twoSum(nums, target) {\n  // Write your solution here\n}']]),
        testCases: [
          { input: '[2,7,11,15]\n9', expectedOutput: '[0,1]', isPublic: true },
          { input: '[3,2,4]\n6', expectedOutput: '[1,2]', isPublic: true },
        ],
        examples: [{ input: 'nums = [2,7,11,15], target = 9', output: '[0, 1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9' }],
        tags: ['array', 'hash-table'],
        createdBy: teacher._id,
        totalSolved: 156,
      },
      {
        title: 'Reverse Linked List',
        description: 'Reverse a singly linked list.',
        difficulty: 'easy',
        subject: 'Programming',
        topic: 'Linked Lists',
        languages: ['python', 'javascript', 'java', 'cpp'],
        starterCode: new Map([['python', 'class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\ndef reverse_list(head):\n    # Write your solution here\n    pass']]),
        testCases: [
          { input: '[1,2,3,4,5]', expectedOutput: '[5,4,3,2,1]', isPublic: true },
        ],
        examples: [{ input: '1 -> 2 -> 3 -> 4 -> 5', output: '5 -> 4 -> 3 -> 2 -> 1', explanation: 'Reversing the pointers of each node.' }],
        tags: ['linked-list', 'two-pointers'],
        createdBy: teacher._id,
        totalSolved: 98,
      },
      {
        title: 'Valid Parentheses',
        description: 'Given a string containing only parentheses, determine if the input is valid.',
        difficulty: 'medium',
        subject: 'Programming',
        topic: 'Stack',
        languages: ['python', 'javascript', 'java', 'cpp'],
        starterCode: new Map([['python', 'def is_valid(s):\n    # Write your solution here\n    pass']]),
        testCases: [
          { input: '()', expectedOutput: 'True', isPublic: true },
          { input: '()[]{}', expectedOutput: 'True', isPublic: true },
          { input: '(]', expectedOutput: 'False', isPublic: true },
        ],
        examples: [{ input: 's = "()"', output: 'true', explanation: 'Open and close parentheses match.' }],
        tags: ['stack', 'string'],
        createdBy: teacher._id,
        totalSolved: 134,
      },
    ]);
    console.log('Coding problems created');

    // Create some practice sessions and quiz attempts for student1
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    await QuizAttempt.insertMany([
      { user: student1._id, quiz: quizzes[0]._id, score: 4, totalQuestions: 5, correctAnswers: 4, percentage: 80, timeTaken: 300, subject: 'Computer Science', topic: 'Algorithms', difficulty: 'easy', createdAt: weekAgo },
      { user: student1._id, quiz: quizzes[1]._id, score: 3, totalQuestions: 5, correctAnswers: 3, percentage: 60, timeTaken: 420, subject: 'Database', topic: 'SQL', difficulty: 'medium', createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000) },
      { user: student1._id, quiz: quizzes[2]._id, score: 5, totalQuestions: 5, correctAnswers: 5, percentage: 100, timeTaken: 240, subject: 'Programming', topic: 'Python', difficulty: 'easy', createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) },
    ]);

    await MockTestAttempt.insertMany([
      { user: student1._id, mockTest: mockTests[0]._id, score: 4, totalMarks: 5, percentage: 80, correctAnswers: 4, incorrectAnswers: 1, unattempted: 0, timeTaken: 1500, subject: 'Web Development', topic: 'Full Stack', difficulty: 'medium' },
      { user: student1._id, mockTest: mockTests[1]._id, score: 3, totalMarks: 5, percentage: 60, correctAnswers: 3, incorrectAnswers: 2, unattempted: 0, timeTaken: 2400, subject: 'Computer Science', topic: 'Data Structures', difficulty: 'hard' },
    ]);

    await CodingSubmission.insertMany([
      { user: student1._id, language: 'python', code: 'def two_sum(nums, target):\n    d = {}\n    for i, n in enumerate(nums):\n        if target - n in d:\n            return [d[target-n], i]\n        d[n] = i', output: 'Accepted', status: 'accepted', executionTime: 45 },
      { user: student1._id, language: 'python', code: 'def reverse_list(head):\n    prev = None\n    while head:\n        nxt = head.next\n        head.next = prev\n        prev = head\n        head = nxt\n    return prev', output: 'Accepted', status: 'accepted', executionTime: 32 },
      { user: student1._id, language: 'javascript', code: 'function twoSum(nums, target) {\n    const map = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const complement = target - nums[i];\n        if (map.has(complement)) return [map.get(complement), i];\n        map.set(nums[i], i);\n    }\n}', output: 'Accepted', status: 'accepted', executionTime: 28 },
    ]);

    console.log('Attempts and submissions created');
    console.log('\n--- Demo Credentials ---');
    console.log('Admin:    admin@learnai.com / admin123');
    console.log('Teacher:  teacher@learnai.com / teacher123');
    console.log('Student:  student@learnai.com / student123');
    console.log('Student2: emily@learnai.com / student123');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDB();
