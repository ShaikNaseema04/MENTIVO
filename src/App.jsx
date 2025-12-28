import React, { useState } from 'react';
import EntryPage from './components/EntryPage';
import CategorySelection from './components/CategorySelection';
import SubjectSelection from './components/SubjectSelection';
import DifficultySelection from './components/DifficultySelection';
import QuizGame from './components/QuizGame';
import ResultPage from './components/ResultPage';
import AdminPanel from './components/AdminPanel';
import './index.css';

function App() {
  const [screen, setScreen] = useState('entry'); // entry, category, subject, difficulty, game, result, admin
  const [userData, setUserData] = useState(null);
  const [category, setCategory] = useState(null);
  const [subject, setSubject] = useState(null);
  const [difficulty, setDifficulty] = useState(null);

  // Results
  const [lastScore, setLastScore] = useState(0);
  const [lastTotal, setLastTotal] = useState(0);
  const [lastUserAnswers, setLastUserAnswers] = useState([]);

  const handleStart = (data) => {
    // Secret backdoor for admin (e.g., specific name)
    if (data.name.toLowerCase() === 'admin') {
      setScreen('admin');
      return;
    }
    setUserData(data);
    setScreen('category');
  };

  const handleSelectCategory = (cat) => {
    setCategory(cat);
    setScreen('subject');
  };

  const handleSelectSubject = (sub) => {
    setSubject(sub);
    setScreen('difficulty');
  };

  const handleSelectDifficulty = (diff) => {
    setDifficulty(diff);
    setScreen('game');
  };

  const handleQuizComplete = (score, total, answers) => {
    setLastScore(score);
    setLastTotal(total);
    setLastUserAnswers(answers);
    setScreen('result');
  };

  const handleRetry = () => {
    setScreen('game');
  };

  const handleChangeCategory = () => {
    setCategory(null);
    setSubject(null);
    setDifficulty(null);
    setScreen('category');
  };

  const handleExit = () => {
    setUserData(null);
    setCategory(null);
    setSubject(null);
    setDifficulty(null);
    setScreen('entry');
  };

  return (
    <div className="app-container">
      {screen === 'entry' && <EntryPage onStart={handleStart} />}
      {screen === 'category' && <CategorySelection onSelectCategory={handleSelectCategory} />}
      {screen === 'subject' && <SubjectSelection selectedCategory={category} onSelectSubject={handleSelectSubject} />}
      {screen === 'difficulty' && <DifficultySelection onSelectDifficulty={handleSelectDifficulty} />}
      {screen === 'game' && (
        <QuizGame
          key={`${category}-${subject}-${difficulty}-${Date.now()}`} // Force remount on retry
          category={category}
          subject={subject}
          difficulty={difficulty}
          onComplete={handleQuizComplete}
        />
      )}
      {screen === 'result' && (
        <ResultPage
          score={lastScore}
          totalQuestions={lastTotal}
          userAnswers={lastUserAnswers}
          userData={userData}
          onRetry={handleRetry}
          onChangeCategory={handleChangeCategory}
          onExit={handleExit}
        />
      )}
      {screen === 'admin' && <AdminPanel onExit={handleExit} />}
    </div>
  );
}

export default App;
