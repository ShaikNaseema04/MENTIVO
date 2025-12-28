import React, { useState } from 'react';
import { quizData } from '../data/quizData';

const SubjectSelection = ({ selectedCategory, onSelectSubject }) => {
    const [selected, setSelected] = useState(null);

    const subjects = quizData[selectedCategory] ? Object.keys(quizData[selectedCategory].subjects) : [];

    return (
        <div className="card">
            <h2>Select Subject for {selectedCategory}</h2>

            <div className="grid-2" style={{ maxHeight: '60vh', overflowY: 'auto', padding: '1rem' }}>
                {subjects.map((subject) => (
                    <button
                        key={subject}
                        className="btn-option"
                        style={{
                            marginBottom: 0,
                            background: selected === subject ? 'var(--primary-color)' : '',
                            border: selected === subject ? '2px solid white' : 'none'
                        }}
                        onClick={() => {
                            setSelected(subject);
                            // Auto advance or wait for OK? Prompt says "After subject selection, continue to the difficulty level page." could mean auto.
                            // But usually selection -> confirm is better. However, earlier page had "OK". 
                            // Prompt for Subject Page doesn't explicitly mention "OK" button, but I'll add one to be consistent or just auto-advance.
                            // Prompt: "After subject selection, continue to the difficulty level page." - ambiguous.
                            // I'll stick to selection -> Next button pattern for consistency.
                        }}
                    >
                        {subject}
                    </button>
                ))}
            </div>

            <div style={{ marginTop: '2rem' }}>
                <button
                    onClick={() => selected && onSelectSubject(selected)}
                    className="btn-primary"
                    disabled={!selected}
                    style={{ opacity: selected ? 1 : 0.5, cursor: selected ? 'pointer' : 'not-allowed' }}
                >
                    Next
                </button>
            </div>
        </div>
    );
};

export default SubjectSelection;
