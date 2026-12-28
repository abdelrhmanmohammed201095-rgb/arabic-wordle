const ROWS = ['ضصثقفغعهخ', 'حجدشسيبلا', 'تنمكطئءؤر', 'ىةوزظذ'];

export default function Keyboard({ states, onKey }) {
  return (
    <div className="keyboard">
      {ROWS.map((row, r) => (
        <div className="keys" key={row}>
          {r === 3 && <button className="wide" onClick={() => onKey('Enter')}>إدخال</button>}
          {[...row].map(c => <button key={c} className={states[c] || ''} onClick={() => onKey(c)}>{c}</button>)}
          {r === 3 && <button className="wide" aria-label="حذف" onClick={() => onKey('Backspace')}>⌫</button>}
        </div>
      ))}
    </div>
  );
}
