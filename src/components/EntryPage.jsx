import React, { useState } from 'react';

const EntryPage = ({ onStart }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name.trim() || !email.trim()) {
            setError('Please fill in all fields');
            return;
        }
        onStart({ name, email });
    };

    return (
        <div className="card">
            <h1>MENTIVO</h1>
            <p style={{ marginBottom: '2rem', color: '#94a3b8' }}>Knowledge-Based Quiz Web Game</p>

            <form onSubmit={handleSubmit} className="flex-column" style={{ maxWidth: '400px', margin: '0 auto' }}>
                <div className="text-left">
                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>Name</label>
                    <input
                        type="text"
                        placeholder="Enter your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        style={{ width: '100%' }}
                    />
                </div>

                <div className="text-left">
                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>Email</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        style={{ width: '100%' }}
                    />
                </div>

                {error && <p style={{ color: 'var(--error-color)', fontSize: '0.9rem' }}>{error}</p>}

                <div style={{ textAlign: 'left', marginTop: '1rem' }}>
                    <button type="submit" className="btn-primary">
                        Submit
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EntryPage;
