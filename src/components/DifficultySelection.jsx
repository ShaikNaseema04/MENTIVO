import React, { useState } from 'react';

const DifficultySelection = ({ onSelectDifficulty }) => {
    const [selected, setSelected] = useState(null);
    const difficulties = ['Beginner', 'Intermediate', 'Advanced'];

    return (
        <div className="card">
            <h2>Select Difficulty Level</h2>

            <div className="flex-column" style={{ margin: '2rem 0' }}>
                {difficulties.map((diff) => (
                    <button
                        key={diff}
                        className="btn-option"
                        style={{
                            background: selected === diff ? 'var(--primary-color)' : '',
                            border: selected === diff ? '2px solid white' : 'none',
                            textAlign: 'center'
                        }}
                        onClick={() => setSelected(diff)}
                    >
                        {diff}
                    </button>
                ))}
            </div>

            <button
                onClick={() => selected && onSelectDifficulty(selected)}
                className="btn-primary"
                disabled={!selected}
                style={{ opacity: selected ? 1 : 0.5, cursor: selected ? 'pointer' : 'not-allowed' }}
            >
                Start Quiz
            </button>
        </div>
    );
};

export default DifficultySelection;
