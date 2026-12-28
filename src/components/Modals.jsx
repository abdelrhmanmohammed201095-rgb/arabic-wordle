import { useState } from 'react';
import { MAX, evaluate, status } from '../utils/game.js';

export function Modal({ title, onClose, children }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="إغلاق">✕</button>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export const Help = () => (
  <>
    <p>خمّن الكلمة في {MAX} محاولات، ثم اضغط «إدخال».</p>
    <p><b className="chip correct">أخضر</b> الحرف في موضعه. <b className="chip present">أصفر</b> في موضع آخر. <b className="chip absent">رمادي</b> غير موجود أو استُوفي عدده.</p>
    <p>أ و إ و آ تُعامل معاملة ا.</p>
    <p>أما ء ؤ ئ ة ه ى ي فحروف مختلفة.</p>
  </>
);

export function Stats({ stats, game, mode, today }) {
  const streak = mode === 'daily' && stats.last !== null && stats.last < today - 1 ? 0 : stats.streak;
  const top = Math.max(1, ...stats.dist);
  const tries = game && status(game) === 'won' ? game.guesses.length : 0;
  return (
    <>
      <div className="numbers">
        {[[stats.played, 'لعبت'], [stats.played ? Math.round(stats.wins / stats.played * 100) : 0, 'الفوز ٪'],
          [streak, 'السلسلة'], [stats.max, 'الأطول']].map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}
      </div>
      <h3>توزيع المحاولات</h3>
      {stats.dist.map((n, i) => (
        <div className="bar" key={i}>
          <span>{i + 1}</span>
          <i className={tries === i + 1 ? 'correct' : ''} style={{ width: `${8 + n / top * 85}%` }}>{n}</i>
        </div>
      ))}
    </>
  );
}

export function Result({ game, mode, onNew }) {
  const [msg, setMsg] = useState('');
  const won = status(game) === 'won';
  const share = async () => {
    const grid = game.guesses.map(g => '\u200F' + evaluate(g, game.word)
      .map(m => ({ correct: '🟩', present: '🟨', absent: '⬛' }[m])).join('')).join('\n');
    const text = `كلمة ${mode === 'daily' ? new Date(game.day * 864e5).toISOString().slice(0, 10) : 'حرة'} ${won ? game.guesses.length : 'X'}/${MAX}\n${grid}`;
    try { await navigator.clipboard.writeText(text); setMsg('نُسخت النتيجة'); }
    catch { setMsg(text); }
  };
  return (
    <div className="result">
      <p>{won ? 'أحسنت! الكلمة هي' : 'الكلمة كانت'}</p>
      <strong>{game.word}</strong>
      <p>{game.meaning}</p>
      <button className="primary" onClick={share}>نسخ النتيجة</button>
      {mode === 'unlimited' && <button className="primary" onClick={onNew}>لعبة جديدة</button>}
      {msg && <pre role="status">{msg}</pre>}
    </div>
  );
}
