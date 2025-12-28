import React, { useState } from 'react';

const ResultPage = ({ score, totalQuestions, userAnswers, userData, onRetry, onChangeCategory, onExit }) => {
    const [view, setView] = useState('summary'); // 'summary' | 'review'
    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const wrongAnswers = totalQuestions - score;

    // Performance Breakdown logic
    const levels = ['Beginner', 'Intermediate', 'Advanced'];
    const performanceByLevel = levels
        .map(level => {
            const levelQs = userAnswers.filter(q => q.difficulty === level);
            const correct = levelQs.filter(q => q.isCorrect).length;
            const total = levelQs.length;
            const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
            return { level, correct, total, pct };
        })
        .filter(p => p.total > 0);

    // Subject-wise performance (for mixed quizzes or specialized reports)
    const uniqueSubjects = [...new Set(userAnswers.map(q => q.subject))].filter(Boolean);
    const performanceBySubject = uniqueSubjects.map(sub => {
        const subQs = userAnswers.filter(q => q.subject === sub);
        const correct = subQs.filter(q => q.isCorrect).length;
        const total = subQs.length;
        const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
        return { subject: sub, correct, total, pct };
    });

    let performanceResult = '';
    let performanceColor = '';

    if (percentage >= 90) { performanceResult = 'Excellent'; performanceColor = 'var(--success-color)'; }
    else if (percentage >= 70) { performanceResult = 'Good'; performanceColor = 'var(--primary-color)'; }
    else if (percentage >= 50) { performanceResult = 'Average'; performanceColor = 'var(--accent-color)'; }
    else { performanceResult = 'Poor'; performanceColor = 'var(--error-color)'; }

    return (
        <div className="card fade-in" style={{ maxWidth: '800px', width: '100%' }}>
            {view === 'summary' ? (
                <>
                    <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
                        <h1 style={{ marginBottom: '0.2rem' }}>Quiz Results</h1>
                        {userData && (
                            <div style={{ color: '#94a3b8', fontSize: '1rem', marginTop: '0.5rem' }}>
                                <p style={{ margin: 0 }}>Candidate: <strong style={{ color: 'white' }}>{userData.name}</strong></p>
                                <p style={{ margin: '0.2rem 0 0' }}>{userData.email}</p>
                            </div>
                        )}
                    </div>

                    <h2 style={{ color: performanceColor, fontSize: '2.5rem', marginBottom: '2rem', textAlign: 'center' }}>{performanceResult}</h2>

                    <div className="stats-grid" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                        gap: '1rem',
                        marginBottom: '2rem',
                        textAlign: 'left'
                    }}>
                        <div className="stat-box">
                            <span className="label">Total Questions</span>
                            <span className="value">{totalQuestions}</span>
                        </div>
                        <div className="stat-box">
                            <span className="label">Accuracy</span>
                            <span className="value">{percentage}%</span>
                        </div>
                        <div className="stat-box">
                            <span className="label" style={{ color: 'var(--success-color)' }}>Correct</span>
                            <span className="value" style={{ color: 'var(--success-color)' }}>{score}</span>
                        </div>
                        <div className="stat-box">
                            <span className="label" style={{ color: 'var(--error-color)' }}>Wrong</span>
                            <span className="value" style={{ color: 'var(--error-color)' }}>{wrongAnswers}</span>
                        </div>
                    </div>

                    <div className="grid-2" style={{ gap: '2rem', marginBottom: '2rem' }}>
                        <div>
                            <h3 style={{ textAlign: 'left', marginBottom: '1rem', opacity: 0.8, fontSize: '1.1rem' }}>Level-wise Analysis</h3>
                            <div className="flex-column" style={{ gap: '0.5rem' }}>
                                {performanceByLevel.length > 0 ? (
                                    performanceByLevel.map(p => (
                                        <div key={p.level} style={{
                                            background: 'rgba(255,255,255,0.05)',
                                            padding: '0.8rem 1rem',
                                            borderRadius: '10px',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            fontSize: '0.9rem',
                                            borderLeft: `3px solid ${p.pct > 70 ? 'var(--success-color)' : 'var(--accent-color)'}`
                                        }}>
                                            <span>{p.level}</span>
                                            <span style={{ fontWeight: '600' }}>{p.pct}%</span>
                                        </div>
                                    ))
                                ) : (
                                    <p style={{ color: '#64748b', fontSize: '0.9rem' }}>No level data available.</p>
                                )}
                            </div>
                        </div>
                        <div>
                            <h3 style={{ textAlign: 'left', marginBottom: '1rem', opacity: 0.8, fontSize: '1.1rem' }}>Subject Mastery</h3>
                            <div className="flex-column" style={{ gap: '0.5rem' }}>
                                {performanceBySubject.map(p => (
                                    <div key={p.subject} style={{
                                        background: 'rgba(255,255,255,0.05)',
                                        padding: '0.8rem 1rem',
                                        borderRadius: '10px',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        fontSize: '0.9rem',
                                        borderLeft: `3px solid ${p.pct > 70 ? 'var(--success-color)' : 'var(--accent-color)'}`
                                    }}>
                                        <span style={{
                                            maxWidth: '120px',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap'
                                        }} title={p.subject}>
                                            {p.subject}
                                        </span>
                                        <span style={{ fontWeight: '600' }}>{p.pct}%</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="flex-column">
                        <button onClick={() => setView('review')} className="btn-primary" style={{ background: 'var(--accent-color)' }}>Review Answers</button>
                        <button onClick={onRetry} className="btn-primary">Retry Quiz</button>
                        <button onClick={onChangeCategory} className="btn-option" style={{ textAlign: 'center' }}>Change Category</button>
                        <button onClick={onExit} className="btn-option" style={{ textAlign: 'center', background: 'transparent', border: '1px solid #475569' }}>Exit</button>
                    </div>
                </>
            ) : (
                <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h2 style={{ margin: 0 }}>Review Answers</h2>
                        <button onClick={() => setView('summary')} className="btn-option" style={{ padding: '0.5rem 1rem', width: 'auto', marginBottom: 0 }}>Back to Summary</button>
                    </div>

                    <div style={{ maxHeight: '500px', overflowY: 'auto', textAlign: 'left', paddingRight: '0.5rem' }}>
                        {userAnswers.map((ans, idx) => (
                            <div key={idx} style={{
                                background: 'rgba(255,255,255,0.05)',
                                padding: '1.5rem',
                                borderRadius: '16px',
                                marginBottom: '1rem',
                                borderLeft: `4px solid ${ans.isCorrect ? 'var(--success-color)' : 'var(--error-color)'}`
                            }}>
                                <div style={{ marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Question {idx + 1} ({ans.difficulty})</span>
                                    {ans.isCorrect ?
                                        <span style={{ color: 'var(--success-color)' }}>✅ Correct</span> :
                                        <span style={{ color: 'var(--error-color)' }}>❌ Wrong</span>
                                    }
                                </div>
                                <p style={{ fontWeight: '500', marginBottom: '1rem', fontSize: '1.1rem' }}>{ans.question}</p>

                                <div className="flex-column" style={{ gap: '0.5rem' }}>
                                    {ans.options.map((opt, oIdx) => {
                                        let border = '1px solid rgba(255,255,255,0.1)';
                                        let bg = 'transparent';

                                        if (opt === ans.correctAnswer) {
                                            border = '1px solid var(--success-color)';
                                            bg = 'rgba(34, 197, 94, 0.1)';
                                        } else if (opt === ans.selectedAnswer && !ans.isCorrect) {
                                            border = '1px solid var(--error-color)';
                                            bg = 'rgba(239, 68, 68, 0.1)';
                                        }

                                        return (
                                            <div key={oIdx} style={{
                                                padding: '0.8rem 1rem',
                                                borderRadius: '8px',
                                                border,
                                                background: bg,
                                                fontSize: '0.9rem',
                                                display: 'flex',
                                                justifyContent: 'space-between'
                                            }}>
                                                {opt}
                                                {opt === ans.correctAnswer && <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>(Correct Answer)</span>}
                                                {opt === ans.selectedAnswer && !ans.isCorrect && <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>(Your Answer)</span>}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default ResultPage;
