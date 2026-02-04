// frontend/src/QuestPage.tsx
import { useState, useEffect } from 'react';
import { checkAnswer } from './api';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { sql } from '@codemirror/lang-sql';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { oneDark } from '@codemirror/theme-one-dark';
import './QuestPage.css';

const getLanguageExtension = (lang: string) => {
  switch (lang?.toLowerCase()) {
    case 'python': return python();
    case 'sql': return sql();
    case 'html': return html();
    case 'css': return css();
    default: return javascript();
  }
};

export default function QuestPage({ quest, onCorrect }: any) {
  // Инициализируем состояние с учётом текущего задания
  const [code, setCode] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | null; message: string }>({ type: null, message: '' });
  const [isChecking, setIsChecking] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [hintHiddenPermanently, setHintHiddenPermanently] = useState(false);

  // 🔁 Сбрасываем состояние при смене задания
  useEffect(() => {
    setCode('');
    setFeedback({ type: null, message: '' });
    setShowHint(false);
    setHintHiddenPermanently(false);
  }, [quest.id]);

  const hideHintForever = () => {
  setHintHiddenPermanently(true);
};

  const handleSubmit = async () => {
    setIsChecking(true);
    setFeedback({ type: null, message: '' });
    
    try {
      const result = await checkAnswer(quest.id, code);
      const type = result.success ? 'success' : 'error';
      setFeedback({ type, message: result.message });
      
      if (result.success) {
        setTimeout(() => {
          onCorrect(); // вызовет переход к следующему заданию
        }, 1200);
      }
    } catch (err) {
      setFeedback({ type: 'error', message: '❌ Ошибка подключения. Попробуй позже.' });
    } finally {
      setIsChecking(false);
    }
  };

  const langExtension = getLanguageExtension(quest.language);

  return (
    <div className="quest-card">
      <div className="quest-header">
        <h2>{quest.title}</h2>
        <span className="quest-badge">{quest.category.toUpperCase()}</span>
      </div>

      <p className="quest-description">{quest.description}</p>

      {/* Пример кода */}
      <div className="code-example">
        <div className="code-label">Исходный фрагмент:</div>
        <pre className="example-code"><code>{quest.code_snippet}</code></pre>
      </div>

      {quest.hint && !hintHiddenPermanently && (
        <div className="hint-box">
          <div className="hint-header">
            💡 <strong>Подсказка:</strong>
            <button className="hint-close-btn" onClick={hideHintForever}>×</button>
          </div>
          <div>{quest.hint}</div>
        </div>
      )}

      {/* Редактор */}
      <div className="editor-section">
        <div className="code-label">Твой код:</div>
        <CodeMirror
          value={code}
          height="180px"
          extensions={[langExtension]}
          theme={oneDark}
          onChange={(value) => setCode(value)}
          basicSetup={{
            lineNumbers: true,
            highlightActiveLine: true,
            bracketMatching: true,
            closeBrackets: true,
            autocompletion: true,
          }}
        />
      </div>

      {/* Кнопка */}
      <button
        className={`submit-btn ${isChecking ? 'checking' : ''}`}
        onClick={handleSubmit}
        disabled={isChecking || !code.trim()}
      >
        {isChecking ? 'Проверяем...' : 'Проверить решение'}
      </button>

      {/* Фидбэк */}
      {feedback.type && (
        <div className={`feedback ${feedback.type}`}>
          {feedback.message}
        </div>
      )}
    </div>
  );
}