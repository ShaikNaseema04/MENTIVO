import React, { useState } from 'react';

const CategorySelection = ({ onSelectCategory }) => {
    const [selected, setSelected] = useState(null);

    const categories = ['CSE', 'ECE', 'MECH'];

    const handleOk = () => {
        if (selected) {
            onSelectCategory(selected);
        }
    };

    return (
        <div className="card">
            <h2>What type of quiz do you want?</h2>

            <div className="flex-column" style={{ margin: '2rem 0' }}>
                {categories.map((cat) => (
                    <button
                        key={cat}
                        className={`btn-option ${selected === cat ? 'selected' : ''}`}
                        style={{
                            background: selected === cat ? 'var(--primary-color)' : '',
                            border: selected === cat ? '2px solid white' : 'none'
                        }}
                        onClick={() => setSelected(cat)}
                    >
                        {cat} Quiz
                    </button>
                ))}
            </div>

            <button
                onClick={handleOk}
                className="btn-primary"
                disabled={!selected}
                style={{ opacity: selected ? 1 : 0.5, cursor: selected ? 'pointer' : 'not-allowed' }}
            >
                OK
            </button>
        </div>
    );
};

export default CategorySelection;
