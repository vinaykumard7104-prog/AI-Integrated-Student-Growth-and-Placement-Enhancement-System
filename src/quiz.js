// src/quiz.js
import React, { useState, useEffect, useCallback, useRef } from 'react';
import AllQuestions, { Categories, headerImage } from './data/aptitude/AllQuestions';

// Config defaults (tweak as needed)
const DEFAULT_NEGATIVE = 0.25;
const DEFAULT_PER_QUESTION = 30;   // seconds
const DEFAULT_PLACEMENT_MINUTES = 20;

const categoryNames = ['All', ...Object.keys(Categories)];

export default function Quiz() {
  // configuration UI state
  const [mode, setMode] = useState('Practice'); // Practice | Placement
  const [category, setCategory] = useState('All');
  const [negMark, setNegMark] = useState(DEFAULT_NEGATIVE);
  const [perQuestionSeconds, setPerQuestionSeconds] = useState(DEFAULT_PER_QUESTION);
  const [placementMinutes, setPlacementMinutes] = useState(DEFAULT_PLACEMENT_MINUTES);

  // run-time state
  const [questions, setQuestions] = useState(AllQuestions.slice());
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { questionId: { choice, correct, timeTaken } }
  const [score, setScore] = useState(0);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [paused, setPaused] = useState(false);

  // timers
  const [questionSecondsLeft, setQuestionSecondsLeft] = useState(perQuestionSeconds);
  const [placementLeft, setPlacementLeft] = useState(placementMinutes * 60);

  const timerRef = useRef(null);

  // update working question list when category changes (before start)
  useEffect(() => {
    if (started) return;
    if (category === 'All') {
      setQuestions(AllQuestions.slice());
    } else {
      const catArr = Categories[category] || [];
      setQuestions(catArr.slice());
    }
    setIndex(0);
  }, [category, started]);

  // start test
  const handleStart = useCallback(() => {
    const setQ = category === 'All' ? AllQuestions.slice() : (Categories[category] || []).slice();
    setQuestions(setQ);
    setIndex(0);
    setAnswers({});
    setScore(0);
    setStarted(true);
    setFinished(false);
    setShowReview(false);
    setPaused(false);
    setQuestionSecondsLeft(perQuestionSeconds);
    setPlacementLeft(placementMinutes * 60);
  }, [category, perQuestionSeconds, placementMinutes]);

  const handleRestart = useCallback(() => {
    setStarted(false);
    setFinished(false);
    setShowReview(false);
    setAnswers({});
    setScore(0);
    setIndex(0);
    setPaused(false);
    setQuestionSecondsLeft(perQuestionSeconds);
    setPlacementLeft(placementMinutes * 60);
  }, [perQuestionSeconds, placementMinutes]);

  // submit answer
  const submitAnswer = useCallback((choiceIndex) => {
    if (!started || finished) return;
    const q = questions[index];
    if (!q) return;

    const isCorrect = choiceIndex === q.answer;
    const timeTaken = perQuestionSeconds - questionSecondsLeft;

    setAnswers(prev => ({ ...prev, [q.id]: { choice: choiceIndex, correct: isCorrect, timeTaken } }));

    // scoring for practice mode immediate; placement final computed later with negative marking
    if (mode === 'Practice' && isCorrect) setScore(s => s + 1);

    // move next
    if (index + 1 < questions.length) {
      setIndex(i => i + 1);
      setQuestionSecondsLeft(perQuestionSeconds);
    } else {
      setFinished(true);
    }
  }, [started, finished, questions, index, questionSecondsLeft, perQuestionSeconds, mode]);

  const handleSkip = useCallback(() => {
    if (!started || finished) return;
    if (index + 1 < questions.length) {
      setIndex(i => i + 1);
      setQuestionSecondsLeft(perQuestionSeconds);
    } else {
      setFinished(true);
    }
  }, [started, finished, index, questions.length, perQuestionSeconds]);

  const handlePrevious = useCallback(() => {
    setIndex(i => Math.max(0, i - 1));
    setQuestionSecondsLeft(perQuestionSeconds);
  }, [perQuestionSeconds]);

  const handlePauseToggle = useCallback(() => {
    setPaused(p => !p);
  }, []);

  // timer effect
  useEffect(() => {
    if (!started || finished || paused) {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
      return;
    }

    timerRef.current = setInterval(() => {
      setQuestionSecondsLeft(prev => {
        if (prev <= 1) {
          // auto-skip current Q
          if (index + 1 < questions.length) {
            setIndex(i => i + 1);
            return perQuestionSeconds;
          } else {
            setFinished(true);
            return 0;
          }
        }
        return prev - 1;
      });

      if (mode === 'Placement') {
        setPlacementLeft(prev => {
          if (prev <= 1) {
            setFinished(true);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => { clearInterval(timerRef.current); timerRef.current = null; };
  }, [started, finished, paused, mode, index, questions.length, perQuestionSeconds]);

  // compute final placement score with negative marking
  const computeFinalScore = useCallback(() => {
    if (mode !== 'Placement') return score;
    const right = Object.values(answers).filter(a => a.correct).length;
    const attempted = Object.keys(answers).length;
    const wrong = attempted - right;
    const raw = right - wrong * negMark;
    return Math.max(0, Math.round(raw * 100) / 100);
  }, [mode, answers, negMark, score]);

  // save result to localStorage
  const saveResult = useCallback(() => {
    const attempted = Object.keys(answers).length;
    const right = Object.values(answers).filter(a => a.correct).length;
    const wrong = attempted - right;
    const data = {
      timestamp: new Date().toISOString(),
      mode, category,
      total: questions.length,
      attempted, right, wrong,
      accuracy: attempted ? Math.round((right / attempted) * 100) : 0,
      score: mode === 'Placement' ? computeFinalScore() : score,
      answers
    };
    const key = 'aptitude_quiz_records_v1';
    const prev = JSON.parse(localStorage.getItem(key) || '[]');
    prev.unshift(data);
    localStorage.setItem(key, JSON.stringify(prev.slice(0, 50)));
    return data;
  }, [answers, mode, category, questions.length, computeFinalScore, score]);

  const exportResultJSON = useCallback(() => {
    const d = saveResult();
    const json = JSON.stringify(d, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aptitude_result.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [saveResult]);

  useEffect(() => {
    if (finished) saveResult();
  }, [finished, saveResult]);

  // helpers
  const fmt = s => {
    const mm = Math.floor(s / 60).toString().padStart(2, '0');
    const ss = Math.floor(s % 60).toString().padStart(2, '0');
    return `${mm}:${ss}`;
  };

  // derived stats
  const attemptedCount = Object.keys(answers).length;
  const correctCount = Object.values(answers).filter(a => a.correct).length;
  const wrongCount = attemptedCount - correctCount;
  const accuracy = attemptedCount ? Math.round((correctCount / attemptedCount) * 100) : 0;

  // UI: not started
  if (!started) {
    return (
      <div style={styles.page}>
        <header style={styles.header}>
          <img src={headerImage} alt="header" style={styles.headerImg} />
          <div>
            <h1 style={{ margin: 0 }}>Aptitude — Placement Practice</h1>
            <div style={{ color: '#475569' }}>Choose category & mode to start</div>
          </div>
        </header>

        <div style={styles.card}>
          <div style={styles.row}>
            <label style={{ minWidth: 120 }}>Category:</label>
            <select value={category} onChange={e => setCategory(e.target.value)}>
              {categoryNames.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div style={styles.row}>
            <label style={{ minWidth: 120 }}>Mode:</label>
            <select value={mode} onChange={e => setMode(e.target.value)}>
              <option>Practice</option>
              <option>Placement</option>
            </select>
          </div>

          <div style={styles.row}>
            <label style={{ minWidth: 120 }}>Per-question (sec):</label>
            <input type="number" min="5" value={perQuestionSeconds} onChange={e => setPerQuestionSeconds(Number(e.target.value) || 10)} />
          </div>

          <div style={styles.row}>
            <label style={{ minWidth: 120 }}>Placement time (min):</label>
            <input type="number" min="1" value={placementMinutes} onChange={e => setPlacementMinutes(Number(e.target.value) || 10)} />
          </div>

          <div style={styles.row}>
            <label style={{ minWidth: 120 }}>Negative marking:</label>
            <input type="number" step="0.05" min="0" value={negMark} onChange={e => setNegMark(Math.max(0, Number(e.target.value) || 0))} />
          </div>

          <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
            <button style={styles.primary} onClick={handleStart}>Start {mode}</button>
            <button style={styles.ghost} onClick={() => {
              // quick 10 Q demo shuffle
              const pool = category === 'All' ? AllQuestions : (Categories[category] || []);
              const sample = pool.slice().sort(() => Math.random() - 0.5).slice(0, 10);
              setQuestions(sample);
              setIndex(0);
              setAnswers({});
              setStarted(true);
              setQuestionSecondsLeft(perQuestionSeconds);
              setPlacementLeft(placementMinutes * 60);
            }}>Quick 10</button>
            <button style={styles.ghost} onClick={() => {
              const rec = JSON.parse(localStorage.getItem('aptitude_quiz_records_v1') || '[]');
              alert(`Saved attempts: ${rec.length} (see console)`);
              console.log(rec);
            }}>View saved</button>
          </div>
        </div>
      </div>
    );
  }

  // finished & not reviewing
  if (finished && !showReview) {
    const final = mode === 'Placement' ? computeFinalScore() : score;
    return (
      <div style={styles.page}>
        <header style={styles.header}>
          <img src={headerImage} alt="header" style={styles.headerImg} />
          <div>
            <h1 style={{ margin: 0 }}>Result — {mode}</h1>
            <div style={{ color: '#475569' }}>{category} • {questions.length} Qs</div>
          </div>
        </header>

        <div style={styles.card}>
          <h2 style={{ marginTop: 0 }}>Score: {final} / {questions.length}</h2>
          <div style={styles.row}>
            <div><strong>Attempted</strong><div>{attemptedCount}</div></div>
            <div><strong>Correct</strong><div>{correctCount}</div></div>
            <div><strong>Wrong</strong><div>{wrongCount}</div></div>
            <div><strong>Accuracy</strong><div>{accuracy}%</div></div>
          </div>

          <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
            <button style={styles.primary} onClick={() => setShowReview(true)}>Review Answers</button>
            <button style={styles.ghost} onClick={handleRestart}>Retry</button>
            <button style={styles.ghost} onClick={exportResultJSON}>Export JSON</button>
          </div>
        </div>
      </div>
    );
  }

  // review view
  if (showReview) {
    return (
      <div style={styles.page}>
        <header style={styles.header}>
          <img src={headerImage} alt="header" style={styles.headerImg} />
          <div>
            <h1 style={{ margin: 0 }}>Review Answers</h1>
            <div style={{ color: '#475569' }}>{category}</div>
          </div>
        </header>

        <div style={styles.card}>
          <button style={styles.ghost} onClick={() => setShowReview(false)}>Back</button>
          <ol>
            {questions.map(q => {
              const a = answers[q.id];
              const userText = a ? q.options[a.choice] : 'Not answered';
              const correctText = q.options[q.answer];
              const isCorrect = a && a.correct;
              return (
                <li key={q.id} style={{ marginBottom: 12 }}>
                  <div style={{ fontWeight: 700 }}>{q.question}</div>
                  <div>Correct: <strong>{correctText}</strong></div>
                  <div>Your answer: <span style={{ color: isCorrect ? 'green' : 'crimson' }}>{userText}</span></div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    );
  }

  // running test view
  const q = questions[index];
  const answered = answers[q?.id];

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <img src={headerImage} alt="header" style={styles.headerImg} />
        <div>
          <h1 style={{ margin: 0 }}>Aptitude — {mode}</h1>
          <div style={{ color: '#475569' }}>{category} • Q {index + 1} / {questions.length}</div>
        </div>

        <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
          <div style={{ fontSize: 12, color: '#475569' }}>Attempted: {attemptedCount}</div>
          <div style={{ fontWeight: 800 }}>{mode === 'Placement' ? fmt(placementLeft) : fmt(questionSecondsLeft)} remaining</div>
        </div>
      </header>

      <div style={styles.card}>
        <div style={{ fontSize: 18, fontWeight: 700 }}>{q.question}</div>
        {q.explain && <div style={{ color: '#475569', marginTop: 6 }}>{q.explain}</div>}

        <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
          {q.options.map((opt, i) => {
            const chosen = answered && answered.choice === i;
            return (
              <button
                key={i}
                onClick={() => submitAnswer(i)}
                disabled={!!answered}
                style={{
                  ...styles.option,
                  borderColor: chosen ? '#065f46' : '#cbd5e1',
                  background: chosen ? '#ecfccb' : '#fff'
                }}
              >
                <div style={{ fontWeight: 800, marginRight: 8 }}>{String.fromCharCode(65 + i)}.</div>
                <div>{opt}</div>
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
          <button onClick={handlePrevious} disabled={index === 0} style={styles.ghost}>Previous</button>
          <button onClick={handleSkip} style={styles.ghost}>Skip</button>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <button onClick={handlePauseToggle} style={styles.small}>{paused ? 'Resume' : 'Pause'}</button>
            <button onClick={() => setShowReview(true)} style={styles.small}>Review</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// styles
const styles = {
  page: { maxWidth: 1100, margin: '18px auto', padding: '0 16px', fontFamily: 'Segoe UI, Roboto, Arial' },
  header: { display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 },
  headerImg: { height: 64, width: 64, objectFit: 'cover', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  card: { padding: 18, borderRadius: 10, background: '#fff', boxShadow: '0 4px 18px rgba(15,23,42,0.06)' },
  row: { display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 },
  primary: { background: '#0b69ff', color: '#fff', padding: '8px 12px', borderRadius: 8, border: 'none', cursor: 'pointer' },
  ghost: { background: '#f8fafc', border: '1px solid #e6edf3', padding: '8px 10px', borderRadius: 8, cursor: 'pointer' },
  option: { display: 'flex', gap: 12, alignItems: 'center', padding: '10px 12px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', textAlign: 'left' },
  small: { padding: '6px 8px', borderRadius: 6, border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer' }
};
