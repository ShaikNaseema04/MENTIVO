import { quizData } from '../data/quizData';

// 1. Dynamic Import of ALL JSON files in the questions directory
// { eager: true } bundles them so they are available synchronously.
// Structure: /src/data/questions/<Category>/<Subject>/<filename>.json
const questionFiles = import.meta.glob('../data/questions/**/*.json', { eager: true });

const TARGET_POOL_SIZE = 100;
const SESSION_QUESTION_COUNT = 20;

/**
 * Shuffles an array using Fisher-Yates algorithm.
 */
const shuffleArray = (array) => {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
};

/**
 * Normalizes subject names to key format (e.g., "Data Structures & Algorithms" -> "dsa", "Python" -> "python")
 * This helps in matching files flexibly.
 */
const normalize = (str) => str.toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * Generates a list of questions for a specific subject and difficulty.
 */
export const generateQuestions = (category, subject, difficulty) => {
    let pool = [];

    // 2. Load from Modular JSON Files (Dynamic)
    // We iterate through the glob results and find matches
    // Key example: "../data/questions/CSE/Python/beginner.json"

    const targetCategory = normalize(category);
    const targetSubject = normalize(subject);
    // Difficulty in filename might be "beginner.json" or inside the file content. 
    // We'll assume strict folder structure or file naming isn't 100% capable of covering "Intermediate" vs "Beginner" 
    // purely by name unless we stick to a convention.
    // BETTER STRATEGY: Read ALL files for the Subject, then filter by difficulty property inside the JSON.

    Object.keys(questionFiles).forEach(path => {
        const parts = path.split('/');
        // parts: [.., data, questions, CSE, Python, beginner.json]
        // indicies might vary relative to root, but strictly:
        // questions/ <Category> / <Subject> / <file>

        const catIndex = parts.indexOf('questions') + 1;
        const fileCategory = parts[catIndex];
        const fileSubject = parts[catIndex + 1];

        if (normalize(fileCategory) === targetCategory) {
            // Check subject match (fuzzy or exact)
            // Handle "DSA" vs "Data Structures" mapping if needed, or just rely on normalize
            if (normalize(fileSubject) === targetSubject ||
                (targetSubject.includes('struct') && normalize(fileSubject) === 'dsa')) {

                const fileData = questionFiles[path].default || questionFiles[path];
                if (Array.isArray(fileData)) {
                    // Filter by difficulty/level
                    // We'll simply take ALL questions from the file and filter explicitly by the requested difficulty.
                    const relevant = fileData.filter(q => (q.difficulty === difficulty || q.level === difficulty));
                    pool = [...pool, ...relevant];
                }
            }
        }
    });

    // 3. Fallback logic removed as per strict prompt rules (No mixing of levels/defaulting).
    if (pool.length === 0) {
        console.warn(`No questions found for ${category} -> ${subject} at ${difficulty} level.`);
    }

    // 4. Merge with LocalStorage (User Added Questions)
    try {
        const stored = localStorage.getItem('mentivo_custom_questions');
        if (stored) {
            const customQuestions = JSON.parse(stored);
            const relevantCustom = customQuestions.filter(q =>
                q.category === category &&
                q.subject === subject &&
                (q.difficulty === difficulty || q.level === difficulty)
            );
            pool = [...pool, ...relevantCustom];
        }
    } catch (e) {
        console.error("Error reading from localStorage", e);
    }

    // 5. Fill with placeholders if needed (The "Infinite Pool" Guarantee)
    // USER UPDATE: "Do not include placeholder or duplicate questions"
    // We will only return REAL questions found.

    // Deduplicate based on question text
    const uniquePool = [];
    const seenQuestions = new Set();

    for (const q of pool) {
        if (!seenQuestions.has(q.question)) {
            // Normalize 'level' to 'difficulty' if needed
            if (!q.difficulty && q.level) q.difficulty = q.level;

            // Re-check difficulty match in case the file had mixed levels
            if (q.difficulty === difficulty) {
                seenQuestions.add(q.question);
                uniquePool.push(q);
            }
        }
    }
    pool = uniquePool;

    // 6. Shuffle & Slice
    // If we have fewer than SESSION_QUESTION_COUNT, we just return what we have (no fake questions)
    const shuffledPool = shuffleArray([...pool]);
    return shuffledPool.slice(0, SESSION_QUESTION_COUNT);
};
