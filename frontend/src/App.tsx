// frontend/src/App.tsx
import { useState, useEffect } from 'react';
import QuestPage from './QuestPage';
import './App.css';

type Quest = {
  id: number;
  title: string;
  description: string;
  code_snippet: string;
  expected_answer: string;
  hint: string;
  language: string;
  category: string;
  difficulty: string;
};

function App() {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [filteredQuests, setFilteredQuests] = useState<Quest[]>([]);
  const [currentQuestIndex, setCurrentQuestIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/quests")
      .then(res => res.json())
      .then(data => {
        setQuests(data);
        setFilteredQuests(data);
        loadProgress(data);
        setIsLoading(false);
      });
  }, []);

    const loadProgress = (allQuests: Quest[]) => {
    const savedCategory = localStorage.getItem("questCategory") || "all";
    const savedIndex = localStorage.getItem("questProgress");
    
    setSelectedCategory(savedCategory);
    
    let filtered = allQuests;
    if (savedCategory !== "all") {
      filtered = allQuests.filter(q => q.category === savedCategory);
    }
    
    setFilteredQuests(filtered);
    
    if (savedIndex) {
      const idx = Math.min(Number(savedIndex), filtered.length - 1);
      setCurrentQuestIndex(idx);
    }
  };

    const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    localStorage.setItem("questCategory", category);
    
    let filtered = quests;
    if (category !== "all") {
      filtered = quests.filter(q => q.category === category);
    }
    
    setFilteredQuests(filtered);
    setCurrentQuestIndex(0);
    localStorage.setItem("questProgress", "0");
  };

  const nextQuest = () => {
    if (currentQuestIndex < filteredQuests.length - 1) {
      const newIndex = currentQuestIndex + 1;
      setCurrentQuestIndex(newIndex);
      localStorage.setItem("questProgress", newIndex.toString());
    }
  };

    const categories = [
    { id: 'all', name: 'Все' },
    { id: 'html', name: 'HTML' },
    { id: 'css', name: 'CSS' },
    { id: 'javascript', name: 'JavaScript' },
    { id: 'python', name: 'Python' }
  ];

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Загружаем квесты...</p>
      </div>
    );
  }

  if (quests.length === 0) {
    return (
      <div className="empty-state">
        <h2>🤔 Задания не найдены</h2>
        <p>Проверьте подключение к серверу.</p>
      </div>
    );
  }

  const isCompleted = currentQuestIndex >= quests.length - 1;

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>💻 <span className="highlight">BugHunter</span></h1>
        
        {/* Категории */}
        <div className="category-selector">
          {categories.map(cat => (
            <button
              key={cat.id}
              className={`category-btn ${selectedCategory === cat.id ? 'active' : ''}`}
              onClick={() => handleCategoryChange(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {filteredQuests.length > 0 && (
          <>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${((currentQuestIndex + 1) / filteredQuests.length) * 100}%` }}
              ></div>
            </div>
            <div className="progress-text">
              Уровень {currentQuestIndex + 1} из {filteredQuests.length}
            </div>
          </>
        )}
      </header>

      {filteredQuests.length === 0 ? (
        <div className="empty-state">
          <p>Нет заданий в этой категории.</p>
        </div>
      ) : isCompleted ? (
        <div className="completion-screen">
          <div className="confetti">🎉</div>
          <h2>Поздравляем!</h2>
          <p>Ты прошёл все квесты в категории «{selectedCategory === 'all' ? 'Все' : selectedCategory}»!</p>
          <button 
            className="reset-btn"
            onClick={() => {
              setCurrentQuestIndex(0);
              localStorage.setItem("questProgress", "0");
            }}
          >
            Начать заново
          </button>
        </div>
      ) : (
        <main className="main-content">
          <QuestPage
            quest={filteredQuests[currentQuestIndex]}
            onCorrect={nextQuest}
          />
        </main>
      )}
    </div>
  );
}

export default App;