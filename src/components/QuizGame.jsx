import React, { useState, useEffect } from 'react';
import { generateQuestions } from '../utils/questionGenerator';

const QuizGame = ({ category, subject, difficulty, onComplete }) => {
    const [questions, setQuestions] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [feedback, setFeedback] = useState(null); // 'correct' | 'wrong' | null
    const [selectedOption, setSelectedOption] = useState(null);
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [answered, setAnswered] = useState(false);
    const [userAnswers, setUserAnswers] = useState([]);

    // Global Quiz Timer: 30s per question * total questions
    // We'll initialize it once questions are loaded.
    const [timeLeft, setTimeLeft] = useState(null);
    const [totalTime, setTotalTime] = useState(0);

    useEffect(() => {
        const qs = generateQuestions(category, subject, difficulty);
        if (qs.length === 0) {
            setQuestions([{
                question: `No questions found for ${category} > ${subject} > ${difficulty}.`,
                options: ["Back"],
                answer: "Back",
                isPlaceholder: true
            }]);
        } else {
            setQuestions(qs);
            const initialTime = qs.length * 30; // 30s per question = 10 mins for 20 qs
            setTimeLeft(initialTime);
            setTotalTime(initialTime);
        }
    }, [category, subject, difficulty]);

    // Global Timer Logic
    useEffect(() => {
        if (gameOver || timeLeft === null) return;

        if (timeLeft <= 0) {
            setGameOver(true);
            // Auto-submit whatever we have
            onComplete(score, questions.length, userAnswers);
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, gameOver, questions.length, userAnswers, score, onComplete]);

    const handleOptionClick = (option) => {
        if (answered || gameOver) return;

        setSelectedOption(option);
        setAnswered(true);

        const currentQ = questions[currentIndex];

        if (currentQ.isPlaceholder) {
            onComplete(0, 0, []);
            return;
        }

        const isCorrect = option === currentQ.answer;

        if (isCorrect) {
            setFeedback('correct');
            setScore(s => s + 1);
        } else {
            setFeedback('wrong');
        }

        setUserAnswers(prev => [...prev, {
            question: currentQ.question,
            options: currentQ.options,
            correctAnswer: currentQ.answer,
            selectedAnswer: option,
            isCorrect: isCorrect,
            difficulty: currentQ.level || difficulty, // Use question's own level if available
            subject: currentQ.subject || subject // Use question's own subject if available
        }]);
    };

    const handleNext = () => {
        if (currentIndex < questions.length - 1) {
            setFeedback(null);
            setSelectedOption(null);
            setAnswered(false);
            setCurrentIndex(prev => prev + 1);
        } else {
            setGameOver(true);
            onComplete(score, questions.length, userAnswers);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    if (questions.length === 0 || timeLeft === null) return <div className="card">Loading Questions...</div>;

    if (gameOver) return null;

    const currentQ = questions[currentIndex];

    return (
        <div className="card" style={{
            transition: 'border-color 0.3s',
            border: feedback === 'correct' ? '2px solid var(--success-color)' :
                feedback === 'wrong' ? '2px solid var(--error-color)' : '1px solid rgba(255,255,255,0.1)'
        }}>
            {/* Global Timer Bar */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                height: '4px',
                background: timeLeft < 60 ? 'var(--error-color)' : 'var(--accent-color)',
                width: `${(timeLeft / totalTime) * 100}%`,
                transition: 'width 1s linear, background-color 0.3s'
            }}></div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: '#94a3b8' }}>
                <span>Question {currentIndex + 1} / {questions.length}</span>
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                    <span style={{
                        color: timeLeft < 60 ? 'var(--error-color)' : '#94a3b8',
                        fontWeight: timeLeft < 60 ? 'bold' : 'normal'
                    }}>
                        ⏱ {formatTime(timeLeft)}
                    </span>
                    <span>Score: {score}</span>
                </div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
                <span style={{
                    fontSize: '0.8rem',
                    padding: '0.2rem 0.6rem',
                    borderRadius: '20px',
                    background: '#334155',
                    color: '#94a3b8',
                    marginBottom: '0.5rem',
                    display: 'inline-block'
                }}>
                    {difficulty}
                </span>
                <h3>{currentQ.question}</h3>
            </div>

            <div className="flex-column">
                {currentQ.options.map((opt, idx) => {
                    let btnStyle = {};
                    if (answered) {
                        if (opt === currentQ.answer) {
                            btnStyle = { background: 'var(--success-color)', borderColor: 'var(--success-color)' };
                        } else if (opt === selectedOption && feedback === 'wrong') {
                            btnStyle = { background: 'var(--error-color)', borderColor: 'var(--error-color)' };
                        } else {
                            btnStyle = { opacity: 0.5 };
                        }
                    }

                    return (
                        <button
                            key={idx}
                            className="btn-option"
                            style={btnStyle}
                            onClick={() => handleOptionClick(opt)}
                            disabled={answered}
                        >
                            {opt}
                        </button>
                    );
                })}
            </div>

            {answered && !currentQ.isPlaceholder && (
                <div style={{ marginTop: '2rem', animation: 'fadeIn 0.3s' }}>
                    <button onClick={handleNext} className="btn-primary" style={{ width: '100%' }}>
                        {currentIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default QuizGame;
