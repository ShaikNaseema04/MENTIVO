
import React, { useState } from 'react';

// For this demo, we can't write to disk on the client, 
// so we'll simulate the persistence with local state and demonstrate the UI.
// In a real app, this would make POST requests to a backend.

const AdminPanel = ({ onExit }) => {
    const [stream, setStream] = useState('CSE');
    const [subject, setSubject] = useState('Python');
    const [level, setLevel] = useState('Beginner');
    const [questions, setQuestions] = useState([]);
    const [editingIdx, setEditingIdx] = useState(null); // Index of question being edited

    // Question Form State (Used for both Add and Edit)
    const [formQ, setFormQ] = useState({
        question: '',
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        correct: '',
    });

    // Load custom questions
    const loadQuestions = () => {
        const stored = JSON.parse(localStorage.getItem('mentivo_custom_questions') || '[]');
        const filtered = stored.filter(q =>
            q.category === stream &&
            q.subject === subject &&
            q.difficulty === level
        );
        setQuestions(filtered);
    };

    const validateQuestion = (q) => {
        if (!q.question || q.question.length < 5) return "Invalid question text";
        if (!q.options || q.options.length !== 4) return "Must have exactly 4 options";
        if (q.options.some(opt => !opt)) return "All options must be filled";
        if (!q.answer || !q.options.includes(q.answer)) return "Correct answer must match one of the options exactly";
        if (!q.category || !q.subject || !q.difficulty) return "Category, Subject, and Level are required";
        return null;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const qData = {
            id: editingIdx !== null ? questions[editingIdx].id : Date.now(),
            category: stream,
            subject: subject,
            difficulty: level,
            question: formQ.question,
            options: [formQ.optionA, formQ.optionB, formQ.optionC, formQ.optionD],
            answer: formQ.correct,
            isUserCreated: true
        };

        const error = validateQuestion(qData);
        if (error) {
            alert(`Validation Error: ${error}`);
            return;
        }

        const existing = JSON.parse(localStorage.getItem('mentivo_custom_questions') || '[]');
        let updated;

        if (editingIdx !== null) {
            // Update existing
            updated = existing.map(q => q.id === qData.id ? qData : q);
            alert("Question Updated Successfully!");
        } else {
            // Add new
            updated = [...existing, qData];
            alert("Question Added Successfully!");
        }

        localStorage.setItem('mentivo_custom_questions', JSON.stringify(updated));
        loadQuestions();
        resetForm();
    };

    const resetForm = () => {
        setFormQ({ question: '', optionA: '', optionB: '', optionC: '', optionD: '', correct: '' });
        setEditingIdx(null);
    };

    const handleEdit = (idx) => {
        const q = questions[idx];
        setFormQ({
            question: q.question,
            optionA: q.options[0],
            optionB: q.options[1],
            optionC: q.options[2],
            optionD: q.options[3],
            correct: q.answer
        });
        setEditingIdx(idx);
    };

    const handleDelete = (id) => {
        if (!window.confirm("Are you sure you want to delete this question?")) return;
        const existing = JSON.parse(localStorage.getItem('mentivo_custom_questions') || '[]');
        const updated = existing.filter(q => q.id !== id);
        localStorage.setItem('mentivo_custom_questions', JSON.stringify(updated));
        loadQuestions();
        if (editingIdx !== null && questions[editingIdx].id === id) resetForm();
    };

    const handleJsonUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);
                const list = Array.isArray(data) ? data : [data];

                let added = 0;
                let errors = [];
                const existing = JSON.parse(localStorage.getItem('mentivo_custom_questions') || '[]');

                const validatedList = list.map(item => {
                    const q = {
                        id: Date.now() + Math.random(),
                        category: item.category || stream,
                        subject: item.subject || subject,
                        difficulty: item.difficulty || item.level || level,
                        question: item.question,
                        options: item.options,
                        answer: item.answer,
                        isUserCreated: true
                    };
                    const err = validateQuestion(q);
                    if (err) {
                        errors.push(`"${q.question?.substring(0, 20)}...": ${err}`);
                        return null;
                    }
                    added++;
                    return q;
                }).filter(q => q !== null);

                if (errors.length > 0) {
                    alert(`Some questions failed validation:\n${errors.slice(0, 3).join('\n')}${errors.length > 3 ? '\n...' : ''}`);
                }

                if (validatedList.length > 0) {
                    const updated = [...existing, ...validatedList];
                    localStorage.setItem('mentivo_custom_questions', JSON.stringify(updated));
                    loadQuestions();
                    alert(`Successfully imported ${added} questions!`);
                }
            } catch (err) {
                alert("Invalid JSON file format.");
            }
        };
        reader.readAsText(file);
    };

    return (
        <div className="card fade-in" style={{ textAlign: 'left', maxWidth: '1000px', width: '95%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ margin: 0 }}>Admin Panel</h1>
                <button onClick={onExit} className="btn-option" style={{ width: 'auto', marginBottom: 0 }}>Exit Admin</button>
            </div>

            <div className="grid-2" style={{ marginBottom: '2rem', gap: '1.5rem' }}>
                <div className="flex-column" style={{ gap: '0.5rem' }}>
                    <label style={{ fontSize: '0.9rem', color: '#94a3b8' }}>Stream / Branch</label>
                    <select value={stream} onChange={e => { setStream(e.target.value); resetForm(); }} className="admin-input">
                        <option>CSE</option>
                        <option>ECE</option>
                        <option>MECH</option>
                    </select>
                </div>
                <div className="flex-column" style={{ gap: '0.5rem' }}>
                    <label style={{ fontSize: '0.9rem', color: '#94a3b8' }}>Subject</label>
                    <input className="admin-input" value={subject} onChange={e => { setSubject(e.target.value); resetForm(); }} list="subjects" placeholder="Enter or select subject" />
                </div>
                <div className="flex-column" style={{ gap: '0.5rem' }}>
                    <label style={{ fontSize: '0.9rem', color: '#94a3b8' }}>Difficulty Level</label>
                    <select value={level} onChange={e => { setLevel(e.target.value); resetForm(); }} className="admin-input">
                        <option>Beginner</option>
                        <option>Intermediate</option>
                        <option>Advanced</option>
                    </select>
                </div>
                <div style={{ display: 'flex', alignItems: 'end', gap: '1rem' }}>
                    <button onClick={loadQuestions} className="btn-primary" style={{ flex: 1 }}>Load Questions</button>
                    <label className="btn-option" style={{ flex: 1, textAlign: 'center', marginBottom: 0, cursor: 'pointer', background: 'rgba(255,255,255,0.05)' }}>
                        📤 Upload JSON
                        <input type="file" accept=".json" onChange={handleJsonUpload} style={{ display: 'none' }} />
                    </label>
                </div>
            </div>

            <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '2rem 0' }} />

            <div className="grid-2" style={{ alignItems: 'start', gap: '3rem' }}>
                <div className="flex-column">
                    <h2>{editingIdx !== null ? 'Edit Question' : 'Add New Question'}</h2>
                    <form onSubmit={handleSubmit} className="flex-column" style={{ gap: '1rem' }}>
                        <textarea
                            className="admin-input"
                            placeholder="Enter question text here..."
                            value={formQ.question}
                            onChange={e => setFormQ({ ...formQ, question: e.target.value })}
                            required
                            style={{ minHeight: '100px', resize: 'vertical' }}
                        />
                        <div className="grid-2" style={{ gap: '1rem' }}>
                            <input className="admin-input" placeholder="Option A" value={formQ.optionA} onChange={e => setFormQ({ ...formQ, optionA: e.target.value })} required />
                            <input className="admin-input" placeholder="Option B" value={formQ.optionB} onChange={e => setFormQ({ ...formQ, optionB: e.target.value })} required />
                            <input className="admin-input" placeholder="Option C" value={formQ.optionC} onChange={e => setFormQ({ ...formQ, optionC: e.target.value })} required />
                            <input className="admin-input" placeholder="Option D" value={formQ.optionD} onChange={e => setFormQ({ ...formQ, optionD: e.target.value })} required />
                        </div>
                        <div className="flex-column" style={{ gap: '0.5rem' }}>
                            <label style={{ fontSize: '0.8rem', color: 'var(--accent-color)' }}>Correct Answer</label>
                            <select
                                className="admin-input"
                                value={formQ.correct}
                                onChange={e => setFormQ({ ...formQ, correct: e.target.value })}
                                required
                            >
                                <option value="">Select Correct Option</option>
                                {formQ.optionA && <option value={formQ.optionA}>A: {formQ.optionA}</option>}
                                {formQ.optionB && <option value={formQ.optionB}>B: {formQ.optionB}</option>}
                                {formQ.optionC && <option value={formQ.optionC}>C: {formQ.optionC}</option>}
                                {formQ.optionD && <option value={formQ.optionD}>D: {formQ.optionD}</option>}
                            </select>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button type="submit" className="btn-primary" style={{ flex: 1, marginTop: '1rem' }}>
                                {editingIdx !== null ? 'Update Question' : 'Add Question'}
                            </button>
                            {editingIdx !== null && (
                                <button type="button" onClick={resetForm} className="btn-option" style={{ flex: 1, marginTop: '1rem', width: 'auto' }}>
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                <div className="flex-column">
                    <h2>Questions List ({questions.length})</h2>
                    <div style={{ maxHeight: '500px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                        {questions.length === 0 ? (
                            <p style={{ color: '#94a3b8', textAlign: 'center', marginTop: '2rem' }}>No custom questions found for this selection.</p>
                        ) : (
                            questions.map((q, idx) => (
                                <div key={q.id} style={{
                                    background: editingIdx === idx ? 'rgba(var(--accent-rgb), 0.1)' : 'rgba(255,255,255,0.05)',
                                    padding: '1.2rem',
                                    marginBottom: '1rem',
                                    borderRadius: '12px',
                                    border: editingIdx === idx ? '1px solid var(--accent-color)' : '1px solid rgba(255,255,255,0.1)',
                                    position: 'relative'
                                }}>
                                    <div style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', display: 'flex', gap: '0.5rem' }}>
                                        <button
                                            onClick={() => handleEdit(idx)}
                                            style={{
                                                background: 'rgba(96, 165, 250, 0.1)',
                                                color: '#60a5fa',
                                                border: 'none',
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                padding: '4px 8px',
                                                fontSize: '0.8rem'
                                            }}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(q.id)}
                                            style={{
                                                background: 'rgba(239, 68, 68, 0.1)',
                                                color: 'var(--error-color)',
                                                border: 'none',
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                padding: '4px 8px',
                                                fontSize: '0.8rem'
                                            }}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                    <strong style={{ display: 'block', marginBottom: '0.5rem', paddingRight: '5rem' }}>{q.question}</strong>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--success-color)', margin: 0 }}>✔ {q.answer}</p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <datalist id="subjects">
                <option value="Python" />
                <option value="Java" />
                <option value="Data Structures & Algorithms" />
                <option value="Basic Electronics" />
                <option value="Thermodynamics" />
                <option value="Control Systems" />
                <option value="Machine Design" />
            </datalist>
        </div>
    );
};

export default AdminPanel;
