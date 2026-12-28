import { useEffect, useState } from 'react';
import Board from './components/Board.jsx';
import Keyboard from './components/Keyboard.jsx';
import { Modal, Help, Stats, Result } from './components/Modals.jsx';
import { VALID_GUESSES_4, VALID_GUESSES_5 } from './data/words.js';
import { dailyGame, randomGame, dayNumber, evaluate, status, record, emptyStats } from './utils/game.js';
import { normalize, LETTERS } from './utils/normalize.js';
import { useStored } from './utils/storage.js';

const RANK = { absent: 1, present: 2, correct: 3 };

export default function App() {
  const [today, setToday] = useState(dayNumber);
  const [mode, setMode] = useStored('w:mode', 'daily');
  const [setting, setSetting] = useStored('w:len', '5');
  const [theme, setTheme] = useStored('w:theme', () => matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const [daily, setDaily] = useStored('w:daily', () => dailyGame(dayNumber()));
  const [free, setFree] = useStored('w:free', () => randomGame('5'));
  const [stats, setStats] = useStored('w:stats', () => ({ daily: emptyStats(), unlimited: emptyStats() }));
  const [input, setInput] = useState('');
  const [toast, setToast] = useState('');
  const [shake, setShake] = useState(false);
  const [reveal, setReveal] = useState(null);
  const [modal, setModal] = useState(null);

  const game = mode === 'daily' ? daily : free;
  const setGame = mode === 'daily' ? setDaily : setFree;
  const len = [...game.word].length;
  const state = status(game);

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => {
    const t = setInterval(() => setToday(dayNumber()), 10000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (daily.day !== today) { setDaily(dailyGame(today)); setInput(''); setReveal(null); setModal(null); }
  }, [today, daily.day]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 1800);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    if (reveal === null) return;
    const t = setTimeout(() => { setReveal(null); if (state !== 'playing') setModal('end'); }, len * 220 + 500);
    return () => clearTimeout(t);
  }, [reveal]);

  const reset = () => { setInput(''); setReveal(null); setModal(null); setShake(false); };

  const reject = text => {
    setToast(text); setShake(true); setTimeout(() => setShake(false), 450);
  };

  function press(key) {
    if (modal || reveal !== null || state !== 'playing') return;
    if (key === 'Backspace') return setInput(s => s.slice(0, -1));
    if (key === 'Enter') {
      if (input.length < len) return reject('أكمل الحروف أولًا');
      if (!(len === 4 ? VALID_GUESSES_4 : VALID_GUESSES_5).has(input)) return reject('الكلمة ليست في المعجم');
      const next = { ...game, guesses: [...game.guesses, input] };
      setGame(next); setReveal(game.guesses.length); setInput('');
      const result = status(next);
      if (result !== 'playing') setStats(s => ({ ...s, [mode]:
        record(s[mode], result === 'won', next.guesses.length, mode === 'daily' ? next.day : null) }));
      return;
    }
    const chars = [...normalize(key)];
    if (chars.every(c => LETTERS.has(c))) setInput(s => (s + chars.join('')).slice(0, len));
  }

  useEffect(() => {
    const onKey = e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape') return setModal(null);
      if (modal) return;
      if (e.key === 'Enter') e.preventDefault();
      press(e.key);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const newGame = (value = setting) => { setFree(randomGame(value, free.word)); reset(); };

  // Changing length mid-round counts as a loss, so streaks stay honest.
  function chooseLength(value) {
    if (value === setting) return;
    if (status(free) === 'playing' && free.guesses.length) {
      if (!window.confirm('ستُحتسب الجولة الحالية خسارة. هل تتابع؟')) return;
      setStats(s => ({ ...s, unlimited: record(s.unlimited, false) }));
    }
    setSetting(value); newGame(value);
  }

  const keyStates = {};
  game.guesses.forEach((g, r) => {
    if (r === reveal) return;
    evaluate(g, game.word).forEach((m, i) => {
      if (RANK[m] > (RANK[keyStates[g[i]]] || 0)) keyStates[g[i]] = m;
    });
  });

  return (
    <main>
      <header>
        <button onClick={() => setModal('help')} aria-label="طريقة اللعب">؟</button>
        <h1>كلمة</h1>
        <button onClick={() => setModal('stats')} aria-label="الإحصاءات">📊</button>
        <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="تبديل المظهر">{theme === 'dark' ? '☀️' : '🌙'}</button>
      </header>
      <nav>
        {[['daily', 'اليومية'], ['unlimited', 'الحرة']].map(([v, l]) =>
          <button key={v} aria-pressed={mode === v} onClick={e => { e.currentTarget.blur(); setMode(v); reset(); }}>{l}</button>)}
      </nav>
      {mode === 'unlimited' && <nav>
        {[['4', '4 حروف'], ['5', '5 حروف'], ['random', 'عشوائي']].map(([v, l]) =>
          <button key={v} aria-pressed={setting === v} onClick={e => { e.currentTarget.blur(); chooseLength(v); }}>{l}</button>)}
      </nav>}
      <div className="toast" role="status">{toast}</div>
      <Board key={mode + game.word} game={game} input={input} shake={shake} reveal={reveal} />
      {state !== 'playing' && reveal === null && <button className="primary" onClick={() => setModal('end')}>عرض النتيجة</button>}
      <Keyboard states={keyStates} onKey={k => { document.activeElement?.blur(); press(k); }} />
      {modal && (
        <Modal title={{ help: 'طريقة اللعب', stats: 'إحصاءاتك', end: 'انتهت الجولة' }[modal]} onClose={() => setModal(null)}>
          {modal === 'help' && <Help />}
          {modal === 'end' && <Result game={game} mode={mode} onNew={() => newGame()} />}
          {modal !== 'help' && <Stats stats={stats[mode]} game={game} mode={mode} today={today} />}
        </Modal>
      )}
    </main>
  );
}
