import { MAX, evaluate } from '../utils/game.js';

export default function Board({ game, input, shake, reveal }) {
  const len = [...game.word].length;
  return (
    <div className="board" style={{ '--len': len }}>
      {Array.from({ length: MAX }, (_, r) => {
        const done = game.guesses[r], active = r === game.guesses.length;
        const letters = [...(done || (active ? input : ''))];
        const marks = done && evaluate(done, game.word);
        return (
          <div key={r} className={'row' + (active && shake ? ' shake' : '')}>
            {Array.from({ length: len }, (_, i) => (
              <div key={i + (done ? 'd' : letters[i] || '')}
                className={'tile ' + (marks ? `${marks[i]} ${reveal === r ? 'flip' : ''}` : letters[i] ? 'pop' : '')}
                style={{ '--i': i }}
                aria-label={marks ? `${letters[i]} ${{ correct: 'صحيح', present: 'في موضع آخر', absent: 'غير موجود' }[marks[i]]}` : letters[i]}>
                {letters[i]}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
