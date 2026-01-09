// src/components/AptitudeQuiz.js
import React, { useState, useEffect, useCallback, useRef } from 'react';
import AllQuestions, { Categories, headerImage as dataHeader } from "../../data/AllQuestions";
import './AptitudeQuiz.css'; // <--- new stylesheet
import { getAuth } from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  updateDoc,
  increment,
  arrayUnion,
  addDoc,
  collection
} from "firebase/firestore";




// Use uploaded file path (your environment will expose it). Fallback kept too.
const bgImage = dataHeader || '/mnt/data/Screenshot 2025-11-25 122231.png';

const DEFAULT_NEGATIVE = 0.25;
const DEFAULT_PER_QUESTION = 30;
const DEFAULT_PLACEMENT_MIN = 20;

const categoryNames = ['All', ...Object.keys(Categories || {})];

export default function AptitudeQuiz() {
  // config
  const [mode, setMode] = useState('Practice');
  const [category, setCategory] = useState('All');
  const [negMark, setNegMark] = useState(DEFAULT_NEGATIVE);
  const [perQuestionSeconds, setPerQuestionSeconds] = useState(DEFAULT_PER_QUESTION);
  const [placementMinutes, setPlacementMinutes] = useState(DEFAULT_PLACEMENT_MIN);

  // runtime
  const [questions, setQuestions] = useState(AllQuestions.slice());
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(0);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [paused, setPaused] = useState(false);

  // timers
  const [questionSecondsLeft, setQuestionSecondsLeft] = useState(perQuestionSeconds);
  const [placementLeft, setPlacementLeft] = useState(placementMinutes * 60);
  const timerRef = useRef(null);
  const savedOnceRef = useRef(false);


  useEffect(() => {
    if (started) return;
    if (!Categories || category === 'All') setQuestions(AllQuestions.slice());
    else setQuestions((Categories[category] || []).slice());
    setIndex(0);
  }, [category, started]);

  const handleStart = useCallback(() => {
    savedOnceRef.current = false;
    const pool = category === 'All' ? AllQuestions.slice() : (Categories[category] || []).slice();
    setQuestions(pool);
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
    savedOnceRef.current = false;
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

  const submitAnswer = useCallback((choiceIndex) => {
    if (!started || finished) return;
    const q = questions[index];
    if (!q) return;
    const isCorrect = choiceIndex === q.answer;
    const timeTaken = perQuestionSeconds - questionSecondsLeft;

    setAnswers(prev => ({ ...prev, [q.id]: { choice: choiceIndex, correct: isCorrect, timeTaken } }));

    if (mode === 'Practice' && isCorrect) setScore(s => s + 1);

    // next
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

  useEffect(() => {
    if (!started || finished || paused) {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
      return;
    }

    timerRef.current = setInterval(() => {
      setQuestionSecondsLeft(prev => {
        if (prev <= 1) {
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

  const computeFinalScore = useCallback(() => {
    if (mode !== 'Placement') return score;
    const right = Object.values(answers).filter(a => a.correct).length;
    const attempted = Object.keys(answers).length;
    const wrong = attempted - right;
    const raw = right - wrong * negMark;
    return Math.max(0, Math.round(raw * 100) / 100);
  }, [mode, answers, negMark, score]);

  const saveResult = useCallback(async () => {
  if (savedOnceRef.current) return;
  savedOnceRef.current = true;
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
    /* 🔥 SAVE TO FIRESTORE */
    const auth = getAuth();
    const db = getFirestore();
    const user = auth.currentUser;

    if (user) {
  const userRef = doc(db, "users", user.uid);

  // ✅ 1. ENSURE aptitude object EXISTS (ONLY ONCE, NO RESET)


  // ✅ 2. APPEND NEW ATTEMPT (NEVER OVERWRITES)
  await updateDoc(userRef, {
    "aptitude.attempts": increment(1),
    "aptitude.lastScore": data.score,
    "aptitude.accuracy": data.accuracy,
    "aptitude.trend": arrayUnion({
  score: data.score,
  at: Date.now(),
}),

    "aptitude.updatedAt": Date.now(),
  });

  // ✅ 3. NOTIFY ANALYTICS
  window.dispatchEvent(new Event("aptitude-updated"));

  // ✅ 4. SAVE FULL ATTEMPT HISTORY (GOOD – KEEP THIS)
  await addDoc(collection(db, "aptitudeResults"), {
    studentId: user.uid,
    score: data.score,
    accuracy: data.accuracy,
    attempted,
    correct: right,
    wrong,
    category,
    mode,
    totalQuestions: questions.length,
    createdAt: Date.now(),
  });
}
 

    const key = 'aptitude_quiz_records_v1';
    const prev = JSON.parse(localStorage.getItem(key) || '[]');
    prev.unshift(data);
    localStorage.setItem(key, JSON.stringify(prev.slice(0, 50)));
    return data;
  }, [answers, mode, category, questions.length, computeFinalScore, score]);

  const exportResultJSON = useCallback(async () => {
  const key = 'aptitude_quiz_records_v1';
  const prev = JSON.parse(localStorage.getItem(key) || '[]');
  const d = prev[0]; // latest saved attempt

    const json = JSON.stringify(d, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aptitude_result.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [saveResult]);

  useEffect(() => { if (finished) saveResult(); }, [finished, saveResult]);

  const fmt = s => {
    const mm = Math.floor(s / 60).toString().padStart(2, '0');
    const ss = Math.floor(s % 60).toString().padStart(2, '0');
    return `${mm}:${ss}`;
  };

  const attemptedCount = Object.keys(answers).length;
  const correctCount = Object.values(answers).filter(a => a.correct).length;
  // eslint-disable-next-line no-unused-vars


  const accuracy = attemptedCount ? Math.round((correctCount / attemptedCount) * 100) : 0;

  // UI render
  if (!started) {
    return (
      <div className="aq-page" style={{ backgroundImage: `url("${bgImage}")` }}>
        <div className="aq-overlay" />
        <div className="aq-container assignment-shell">
          <header className="aq-header fade-in-down assignment-header">
            <div className="aq-logo" />
            <div>
              <h1>Aptitude — Placement Practice</h1>
              <p className="muted">Simulate a company placement round with timers & negative marking</p>
            </div>
          </header>

          <main className="aq-card glass fade-in-up assignment-card">
            <div className="aq-row">
              <label>Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)}>
                {categoryNames.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="aq-row">
              <label>Mode</label>
              <select value={mode} onChange={e => setMode(e.target.value)}>
                <option>Practice</option>
                <option>Placement</option>
              </select>
            </div>

            <div className="aq-grid">
              <div className="aq-row">
                <label>Per-question (sec)</label>
                <input type="number" min="5" value={perQuestionSeconds} onChange={e => setPerQuestionSeconds(Number(e.target.value) || 10)} />
              </div>

              <div className="aq-row">
                <label>Placement time (min)</label>
                <input type="number" min="1" value={placementMinutes} onChange={e => setPlacementMinutes(Number(e.target.value) || 10)} />
              </div>

              <div className="aq-row">
                <label>Negative marking</label>
                <input type="number" step="0.05" min="0" value={negMark} onChange={e => setNegMark(Math.max(0, Number(e.target.value) || 0))} />
              </div>

              <div className="aq-actions">
                <button className="btn primary" onClick={handleStart}>Start {mode}</button>
                <button className="btn ghost" onClick={() => {
                  const pool = category === 'All' ? AllQuestions : (Categories[category] || []);
                  const sample = pool.slice().sort(() => Math.random() - 0.5).slice(0, 10);
                  setQuestions(sample);
                  setIndex(0);
                  setAnswers({});
                  setStarted(true);
                  setQuestionSecondsLeft(perQuestionSeconds);
                  setPlacementLeft(placementMinutes * 60);
                }}>Quick 10</button>
                <button className="btn ghost" onClick={() => {
                  const rec = JSON.parse(localStorage.getItem('aptitude_quiz_records_v1') || '[]');
                  alert(`Saved attempts: ${rec.length} (check console)`);
                  console.log(rec);
                }}>Saved Attempts</button>
              </div>
            </div>
          </main>

          <footer className="aq-footer muted">Tip: Use Placement mode to simulate a timed company round.</footer>
        </div>
      </div>
    );
  }

  if (finished && !showReview) {
    const final = mode === 'Placement' ? computeFinalScore() : score;
    return (
      <div className="aq-page" style={{ backgroundImage: `url("${bgImage}")` }}>
        <div className="aq-overlay" />
        <div className="aq-container">
          <main className="aq-card glass fade-in-up">
            <h2>Result — {mode}</h2>
            <p className="muted">{category} • {questions.length} Qs</p>

            <div className="aq-row stats">
              <div><strong>Score</strong><div className="big">{final}</div></div>
              <div><strong>Attempted</strong><div>{attemptedCount}</div></div>
              <div><strong>Correct</strong><div>{correctCount}</div></div>
              
              <div><strong>Accuracy</strong><div>{accuracy}%</div></div>
            </div>

            <div className="aq-actions">
              <button className="btn primary" onClick={() => setShowReview(true)}>Review Answers</button>
              <button className="btn ghost" onClick={handleRestart}>Retry</button>
              <button className="btn ghost" onClick={exportResultJSON}>Export JSON</button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (showReview) {
    return (
      <div className="aq-page aptitude-shell">
        <div className="aq-overlay" />
        <div className="aq-container">
          <main className="aq-card glass fade-in-up">
            <button className="btn ghost" onClick={() => setShowReview(false)}>Back</button>
            <h2>Review</h2>
            <ol className="review-list">
              {questions.map(q => {
                const a = answers[q.id];
                const userText = a ? q.options[a.choice] : 'Not answered';
                const correctText = q.options[q.answer];
                const isCorrect = a && a.correct;
                return (
                  <li key={q.id} className={`review-item ${isCorrect ? 'correct' : 'wrong'}`}>
                    <div className="q-text">{q.question}</div>
                    <div className="q-meta">Correct: <strong>{correctText}</strong> — Your: <span>{userText}</span></div>
                  </li>
                );
              })}
            </ol>
            <div className="aq-actions">
              <button className="btn primary" onClick={handleRestart}>Retry</button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const q = questions[index];
  const answered = q && answers[q.id];
  const progressPct = Math.round((index / Math.max(1, questions.length)) * 100);

  return (
    <div className="aq-page" style={{ backgroundImage: `url("${bgImage}")` }}>
      <div className="aq-overlay" />
      <div className="aq-container">
        <header className="aq-header small fade-in-down">
          <div>
            <h2>Aptitude — {mode}</h2>
            <p className="muted">{category} • Q {index + 1} / {questions.length}</p>
          </div>

          <div className="header-right">
            <div className="small muted">Attempted: {attemptedCount}</div>
            <div className="timer">{mode === 'Placement' ? fmt(placementLeft) : fmt(questionSecondsLeft)}</div>
          </div>
        </header>

        <main className="aq-card glass fade-in-up">
          <div className="progress-wrap">
            <div className="progress-bar" style={{ width: `${progressPct}%` }} />
          </div>

          <div className="q-block">
            <div className="q-number">Q{index + 1}</div>
            <div className="q-text large">{q?.question}</div>
            {q?.explain && <div className="explain">{q.explain}</div>}

            <div className="options">
              {q?.options?.map((opt, i) => {
                const chosen = answered && answered.choice === i;
                return (
                  <button
                    key={i}
                    onClick={() => submitAnswer(i)}
                    disabled={!!answered}
                    className={`opt-btn ${chosen ? 'chosen' : ''}`}
                    aria-pressed={chosen}
                  >
                    <span className="opt-letter">{String.fromCharCode(65 + i)}</span>
                    <span className="opt-text">{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="aq-actions">
            <button className="btn ghost" onClick={handlePrevious} disabled={index === 0}>Previous</button>
            <button className="btn ghost" onClick={handleSkip}>Skip</button>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <button className="btn small" onClick={handlePauseToggle}>{paused ? 'Resume' : 'Pause'}</button>
              <button className="btn small" onClick={() => setShowReview(true)}>Review</button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
