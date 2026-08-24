const AI_API_KEY = process.env.AI_API_KEY;
const AI_API_URL = process.env.AI_API_URL || 'https://api.groq.com/openai/v1/chat/completions';
const AI_MODEL = process.env.AI_MODEL || 'llama-3.3-70b-versatile';

export const callAI = async (prompt, systemInstruction = '') => {
  if (!AI_API_KEY || AI_API_KEY === 'your_groq_api_key_here') {
    return generateMockResponse(prompt);
  }

  try {
    const messages = [];
    if (systemInstruction) {
      messages.push({ role: 'system', content: systemInstruction });
    }
    messages.push({ role: 'user', content: prompt });

    const response = await fetch(AI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + AI_API_KEY,
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages,
        temperature: 0.7,
        max_tokens: 2048,
      }),
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error.message || JSON.stringify(data.error));
    }
    return data.choices?.[0]?.message?.content || 'No response generated.';
  } catch (error) {
    console.error('AI API error:', error.message);
    return generateMockResponse(prompt);
  }
};

function generateMockResponse(prompt) {
  const lower = prompt.toLowerCase();

  // Quiz generation
  if (lower.includes('quiz') || (lower.includes('generate') && lower.includes('question'))) {
    return JSON.stringify({
      questions: [
        { type: 'mcq', question: 'What is the time complexity of binary search?', options: ['O(n)', 'O(log n)', 'O(n2)', 'O(1)'], correctAnswer: 'O(log n)', explanation: 'Binary search halves the search space with each comparison.' },
        { type: 'mcq', question: 'Which data structure uses FIFO?', options: ['Stack', 'Queue', 'Tree', 'Graph'], correctAnswer: 'Queue', explanation: 'A queue follows FIFO principle.' },
        { type: 'mcq', question: 'What does SQL stand for?', options: ['Structured Query Language', 'Simple Query Language', 'Standard Query Logic', 'System Query Language'], correctAnswer: 'Structured Query Language', explanation: 'SQL = Structured Query Language.' },
        { type: 'true-false', question: 'A binary tree can have at most two children per node.', correctAnswer: 'True', explanation: 'Binary tree has max 2 children.' },
        { type: 'fill-blank', question: 'The process of converting source code into machine code is called _____.', correctAnswer: 'compilation', explanation: 'Compilation translates high-level code to machine code.' },
      ],
    });
  }

  // Flashcard generation
  if (lower.includes('flashcard') || lower.includes('flash card')) {
    return JSON.stringify({
      flashcards: [
        { front: 'What is Big O notation?', back: 'Big O describes the upper bound of algorithm complexity.' },
        { front: 'What is a stack?', back: 'A LIFO data structure where elements are added/removed from the top.' },
        { front: 'What is recursion?', back: 'A technique where a function calls itself to solve smaller instances.' },
        { front: 'What is a hash table?', back: 'A key-value store with O(1) average lookup using a hash function.' },
        { front: 'What is normalization?', back: 'Organizing database tables to reduce redundancy and improve integrity.' },
      ],
    });
  }

  // Code help with language detection
  if (lower.includes('code') || lower.includes('algorithm') || lower.includes('debug') || lower.includes('optimize') || lower.includes('program') || lower.includes('function')) {
    const isCpp = lower.includes('c++') || lower.includes('cpp');
    const isJava = lower.includes('java') && !lower.includes('javascript');
    const isPython = lower.includes('python') || lower.includes('py');
    const isJS = lower.includes('javascript') || lower.includes('js') || lower.includes('node');
    const isC = lower.includes(' c ') || lower.includes('(c)');

    if (lower.includes('kadane')) {
      if (isCpp) {
        return [
          "## Kadane's Algorithm (C++)",
          "",
          "Kadane's Algorithm finds the **maximum subarray sum** in O(n) time.",
          "",
          "```cpp",
          "#include <iostream>",
          "#include <vector>",
          "#include <algorithm>",
          "using namespace std;",
          "",
          "int kadane(vector<int>& arr) {",
          "    int maxSoFar = arr[0];",
          "    int maxEndingHere = arr[0];",
          "    for (int i = 1; i < arr.size(); i++) {",
          "        maxEndingHere = max(arr[i], maxEndingHere + arr[i]);",
          "        maxSoFar = max(maxSoFar, maxEndingHere);",
          "    }",
          "    return maxSoFar;",
          "}",
          "",
          "int main() {",
          "    vector<int> arr = {-2, 1, -3, 4, -1, 2, 1, -5, 4};",
          '    cout << "Max subarray sum: " << kadane(arr) << endl;',
          "    return 0;",
          "}",
          "```",
          "",
          "### How It Works:",
          "1. Track current sum (`maxEndingHere`): best sum ending at current position",
          "2. Track global sum (`maxSoFar`): best sum found so far",
          "3. At each element, decide: extend current subarray or start fresh",
          "",
          "### Time Complexity: O(n)",
          "### Space Complexity: O(1)",
        ].join("\n");
      }

      if (isJava) {
        return [
          "## Kadane's Algorithm (Java)",
          "",
          "```java",
          "public class Kadane {",
          "    public static int kadane(int[] arr) {",
          "        int maxSoFar = arr[0];",
          "        int maxEndingHere = arr[0];",
          "        for (int i = 1; i < arr.length; i++) {",
          "            maxEndingHere = Math.max(arr[i], maxEndingHere + arr[i]);",
          "            maxSoFar = Math.max(maxSoFar, maxEndingHere);",
          "        }",
          "        return maxSoFar;",
          "    }",
          "",
          "    public static void main(String[] args) {",
          "        int[] arr = {-2, 1, -3, 4, -1, 2, 1, -5, 4};",
          '        System.out.println("Max subarray sum: " + kadane(arr));',
          "    }",
          "}",
          "```",
          "",
          "### Time Complexity: O(n)",
          "### Space Complexity: O(1)",
        ].join("\n");
      }

      if (isPython) {
        return [
          "## Kadane's Algorithm (Python)",
          "",
          "```python",
          "def kadane(arr):",
          "    max_so_far = arr[0]",
          "    max_ending_here = arr[0]",
          "    for i in range(1, len(arr)):",
          "        max_ending_here = max(arr[i], max_ending_here + arr[i])",
          "        max_so_far = max(max_so_far, max_ending_here)",
          "    return max_so_far",
          "",
          "arr = [-2, 1, -3, 4, -1, 2, 1, -5, 4]",
          'print(f"Max subarray sum: {kadane(arr)}")',
          "```",
          "",
          "### Time Complexity: O(n)",
          "### Space Complexity: O(1)",
        ].join("\n");
      }

      if (isJS) {
        return [
          "## Kadane's Algorithm (JavaScript)",
          "",
          "```javascript",
          "function kadane(arr) {",
          "    let maxSoFar = arr[0];",
          "    let maxEndingHere = arr[0];",
          "    for (let i = 1; i < arr.length; i++) {",
          "        maxEndingHere = Math.max(arr[i], maxEndingHere + arr[i]);",
          "        maxSoFar = Math.max(maxSoFar, maxEndingHere);",
          "    }",
          "    return maxSoFar;",
          "}",
          "",
          "const arr = [-2, 1, -3, 4, -1, 2, 1, -5, 4];",
          'console.log("Max subarray sum:", kadane(arr));',
          "```",
          "",
          "### Time Complexity: O(n)",
          "### Space Complexity: O(1)",
        ].join("\n");
      }

      if (isC) {
        return [
          "## Kadane's Algorithm (C)",
          "",
          "```c",
          "#include <stdio.h>",
          "",
          "int kadane(int arr[], int n) {",
          "    int maxSoFar = arr[0];",
          "    int maxEndingHere = arr[0];",
          "    for (int i = 1; i < n; i++) {",
          "        if (arr[i] > maxEndingHere + arr[i])",
          "            maxEndingHere = arr[i];",
          "        else",
          "            maxEndingHere += arr[i];",
          "        if (maxEndingHere > maxSoFar)",
          "            maxSoFar = maxEndingHere;",
          "    }",
          "    return maxSoFar;",
          "}",
          "",
          "int main() {",
          "    int arr[] = {-2, 1, -3, 4, -1, 2, 1, -5, 4};",
          '    printf("Max subarray sum: %d\\n", kadane(arr, 9));',
          "    return 0;",
          "}",
          "```",
          "",
          "### Time Complexity: O(n)",
          "### Space Complexity: O(1)",
        ].join("\n");
      }

      // Default: C++
      return [
        "## Kadane's Algorithm (C++)",
        "",
        "```cpp",
        "#include <iostream>",
        "#include <vector>",
        "#include <algorithm>",
        "using namespace std;",
        "",
        "int kadane(vector<int>& arr) {",
        "    int maxSoFar = arr[0];",
        "    int maxEndingHere = arr[0];",
        "    for (int i = 1; i < arr.size(); i++) {",
        "        maxEndingHere = max(arr[i], maxEndingHere + arr[i]);",
        "        maxSoFar = max(maxSoFar, maxEndingHere);",
        "    }",
        "    return maxSoFar;",
        "}",
        "```",
      ].join("\n");
    }

    // Generic code response by language
    if (isCpp) {
      return [
        "## C++ Code Response",
        "",
        "```cpp",
        "#include <iostream>",
        "#include <vector>",
        "#include <algorithm>",
        "using namespace std;",
        "",
        "int findMax(vector<int>& arr) {",
        "    int maxVal = arr[0];",
        "    for (int num : arr) {",
        "        if (num > maxVal) maxVal = num;",
        "    }",
        "    return maxVal;",
        "}",
        "",
        "int main() {",
        "    vector<int> arr = {3, 7, 2, 9, 1};",
        '    cout << "Max: " << findMax(arr) << endl;',
        "    return 0;",
        "}",
        "```",
        "",
        "### Key Points:",
        "1. Time Complexity: O(n)",
        "2. Space Complexity: O(1)",
      ].join("\n");
    }

    if (isJava) {
      return [
        "## Java Code Response",
        "",
        "```java",
        "public class Main {",
        "    public static int findMax(int[] arr) {",
        "        int maxVal = arr[0];",
        "        for (int num : arr) {",
        "            if (num > maxVal) maxVal = num;",
        "        }",
        "        return maxVal;",
        "    }",
        "",
        "    public static void main(String[] args) {",
        "        int[] arr = {3, 7, 2, 9, 1};",
        '        System.out.println("Max: " + findMax(arr));',
        "    }",
        "}",
        "```",
        "",
        "### Key Points:",
        "1. Time Complexity: O(n)",
        "2. Space Complexity: O(1)",
      ].join("\n");
    }

    if (isPython) {
      return [
        "## Python Code Response",
        "",
        "```python",
        "def find_max(arr):",
        "    return max(arr)",
        "",
        "arr = [3, 7, 2, 9, 1]",
        'print(f"Max: {find_max(arr)}")',
        "```",
        "",
        "### Key Points:",
        "1. Time Complexity: O(n)",
        "2. Space Complexity: O(1)",
      ].join("\n");
    }

    if (isJS) {
      return [
        "## JavaScript Code Response",
        "",
        "```javascript",
        "function findMax(arr) {",
        "    return Math.max(...arr);",
        "}",
        "",
        "const arr = [3, 7, 2, 9, 1];",
        'console.log("Max:", findMax(arr));',
        "```",
        "",
        "### Key Points:",
        "1. Time Complexity: O(n)",
        "2. Space Complexity: O(1)",
      ].join("\n");
    }

    // No language specified
    return [
      "## Code Response",
      "",
      "Please specify a programming language so I can give you the correct code.",
      "",
      "Supported languages: **C, C++, Java, Python, JavaScript**",
      "",
      "Examples:",
      '- "Kadane\'s algorithm in C++"',
      '- "Binary search in Python"',
      '- "Sort array in Java"',
    ].join("\n");
  }

  // General AI tutor response
  return [
    "## AI Tutor Response",
    "",
    "Great question! Let me explain this step by step.",
    "",
    "### Key Takeaways",
    "- Start with the basics and build up",
    "- Practice regularly for best results",
    "- Don't hesitate to ask follow-up questions",
    "",
    "### Recommended Next Steps",
    "- Review related topics in your study materials",
    "- Try solving practice questions",
    "- Create flashcards for key concepts",
    "",
    "Feel free to ask any follow-up questions!",
  ].join("\n");
}

export const generateQuizQuestions = async (subject, topic, difficulty, count) => {
  const prompt = "Generate " + count + " quiz questions about " + subject + (topic ? ", specifically " + topic : "") + " at " + difficulty + " difficulty level. Return as JSON with fields: type, question, options, correctAnswer, explanation.";

  const response = await callAI(prompt);

  try {
    const parsed = JSON.parse(response);
    return parsed.questions || parsed;
  } catch {
    const subjectQuestions = {
      "Computer Science": [
        { type: 'mcq', question: 'What is the time complexity of binary search?', options: ['O(n)', 'O(log n)', 'O(n2)', 'O(1)'], correctAnswer: 'O(log n)', explanation: 'Binary search halves the search space.' },
        { type: 'mcq', question: 'Which data structure uses LIFO?', options: ['Queue', 'Stack', 'Tree', 'Graph'], correctAnswer: 'Stack', explanation: 'A stack follows the LIFO principle.' },
        { type: 'true-false', question: 'A binary tree can have at most two children per node.', correctAnswer: 'True', explanation: 'Binary tree has max 2 children.' },
        { type: 'mcq', question: 'What is the time complexity of bubble sort?', options: ['O(n)', 'O(n log n)', 'O(n2)', 'O(log n)'], correctAnswer: 'O(n2)', explanation: 'Bubble sort has nested loops.' },
        { type: 'fill-blank', question: 'The process of finding the shortest path is called _____ algorithm.', correctAnswer: 'shortest path', explanation: 'Dijkstra finds shortest paths.' },
      ],
      "Database": [
        { type: 'mcq', question: 'What does SQL stand for?', options: ['Structured Query Language', 'Simple Query Language', 'Standard Query Logic', 'System Query Language'], correctAnswer: 'Structured Query Language', explanation: 'SQL = Structured Query Language.' },
        { type: 'mcq', question: 'Which command retrieves data?', options: ['GET', 'FETCH', 'SELECT', 'RETRIEVE'], correctAnswer: 'SELECT', explanation: 'SELECT retrieves data.' },
        { type: 'true-false', question: 'A primary key can contain NULL values.', correctAnswer: 'False', explanation: 'Primary keys cannot be NULL.' },
        { type: 'mcq', question: 'What is normalization?', options: ['Deleting data', 'Organizing data to reduce redundancy', 'Encrypting data', 'Backing up data'], correctAnswer: 'Organizing data to reduce redundancy', explanation: 'Normalization reduces redundancy.' },
        { type: 'fill-blank', question: 'The _____ constraint ensures unique values.', correctAnswer: 'UNIQUE', explanation: 'UNIQUE prevents duplicates.' },
      ],
      "Programming": [
        { type: 'mcq', question: 'What is 2 ** 3 in Python?', options: ['6', '8', '5', '9'], correctAnswer: '8', explanation: '2**3 = 8 (exponent).' },
        { type: 'mcq', question: 'Which keyword defines a function in Python?', options: ['function', 'func', 'def', 'define'], correctAnswer: 'def', explanation: 'def defines functions in Python.' },
        { type: 'true-false', question: 'Python is statically typed.', correctAnswer: 'False', explanation: 'Python is dynamically typed.' },
        { type: 'mcq', question: 'What type is [1, 2, 3] in Python?', options: ['Tuple', 'Dictionary', 'List', 'Set'], correctAnswer: 'List', explanation: '[] denotes a list.' },
        { type: 'fill-blank', question: 'The _____ function displays output in Python.', correctAnswer: 'print', explanation: 'print() outputs text.' },
      ],
      "Web Development": [
        { type: 'mcq', question: 'What does HTML stand for?', options: ['Hyper Text Markup Language', 'High Tech Modern Language', 'Hyper Transfer Markup Language', 'Home Tool Markup Language'], correctAnswer: 'Hyper Text Markup Language', explanation: 'HTML = Hyper Text Markup Language.' },
        { type: 'mcq', question: 'Which CSS property changes text color?', options: ['font-color', 'text-color', 'color', 'foreground'], correctAnswer: 'color', explanation: 'The color property sets text color.' },
        { type: 'true-false', question: 'JavaScript is the same as Java.', correctAnswer: 'False', explanation: 'They are completely different languages.' },
        { type: 'mcq', question: 'What is the virtual DOM?', options: ['A copy of the real DOM', 'A browser API', 'A database', 'A CSS framework'], correctAnswer: 'A copy of the real DOM', explanation: 'Virtual DOM is a lightweight copy.' },
        { type: 'fill-blank', question: 'The HTTP method _____ updates resources.', correctAnswer: 'PUT', explanation: 'PUT is for updating in REST.' },
      ],
    };

    const available = subjectQuestions[subject] || subjectQuestions["Computer Science"];
    return available.slice(0, Math.min(count || 5, available.length));
  }
};

export const generateFlashcards = async (topic, count) => {
  const prompt = "Generate " + count + " flashcards about " + topic + ". Return as JSON with field flashcards containing objects with front and back fields.";

  const response = await callAI(prompt);

  try {
    const parsed = JSON.parse(response);
    return parsed.flashcards || parsed;
  } catch {
    return [
      { front: "What is " + topic + "?", back: topic + " is an important concept to study and understand." },
      { front: "Key formula in " + topic, back: "The key formula relates to understanding the fundamentals." },
      { front: "Applications of " + topic, back: topic + " has many practical applications." },
    ];
  }
};
