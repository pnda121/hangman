import { useEffect, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import HangmanCanvas from './HangmanCanvas.jsx'
import { randomWord } from './words.js'

const MAX_WRONG = 6
const loadScores = () => {
  try { return JSON.parse(localStorage.getItem('scores')) || [] } catch { return [] }
}
const newRound = (previous) => ({ word: randomWord(previous), used: [], attempts: 0, wrong: 0, result: null })

export default function Game() {
  const { username, logout } = useAuth()
  const [round, setRound] = useState(() => newRound())
  const [hint, setHint] = useState({ status: 'loading', text: '' })
  const [letter, setLetter] = useState('')
  const [guess, setGuess] = useState('')
  const [scores, setScores] = useState(loadScores)
  const { word, used, attempts, wrong, result } = round

  // Fetch the definition each time the word changes
  useEffect(() => {
    let ignore = false
    setHint({ status: 'loading', text: '' })
    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`)
      .then((res) => { if (!res.ok) throw new Error('Lookup failed'); return res.json() })
      .then((data) => {
        const text = data[0].meanings[0].definitions[0].definition
        if (!ignore) setHint({ status: 'ready', text })
      })
      .catch(() => { if (!ignore) setHint({ status: 'error', text: '' }) })
    return () => { ignore = true } // drop answers for an old word
  }, [word])

  const playAgain = () => {
    setRound(newRound(word))
    setLetter('')
    setGuess('')
  }

  // Count the guess, check for win or loss, and save one record when the round ends
  const applyGuess = (correct, nextUsed, solved) => {
    const next = { ...round, used: nextUsed, attempts: attempts + 1, wrong: wrong + (correct ? 0 : 1) }
    if (solved) next.result = 'win'
    else if (next.wrong >= MAX_WRONG) next.result = 'lose'
    setRound(next)

    if (next.result) {
      // Win: 100, minus 10 per wrong guess and 2 per correct guess. Loss: 0.
      const score = next.result === 'win'
        ? 100 - next.wrong * 10 - (next.attempts - next.wrong) * 2
        : 0
      const updated = [...loadScores(), { username, word, score, attempts: next.attempts, wrong: next.wrong }]
      localStorage.setItem('scores', JSON.stringify(updated))
      setScores(updated)
    }
  }

  const guessLetter = (e) => {
    e.preventDefault()
    const l = letter.trim().toLowerCase()
    if (result || !/^[a-z]$/.test(l) || used.includes(l)) return
    const nextUsed = [...used, l]
    applyGuess(word.includes(l), nextUsed, [...word].every((c) => nextUsed.includes(c)))
    setLetter('')
  }

  const guessWord = (e) => {
    e.preventDefault()
    const w = guess.trim().toLowerCase()
    if (result || !/^[a-z]+$/.test(w)) return
    applyGuess(w === word, used, w === word)
    setGuess('')
  }

  return (
    <main>
      <section className="top">
        <HangmanCanvas wrong={wrong} />
        <div className="hint" aria-live="polite">
          {hint.status === 'loading' && <p>Loading hint...</p>}
          {hint.status === 'ready' && <p>Hint: {hint.text}</p>}
          {hint.status === 'error' && (
            <>
              <p>Could not find a definition. Try another word, or keep playing without a hint.</p>
              {!result && attempts === 0 && <button onClick={playAgain}>Try another word</button>}{' '}
              <button onClick={() => setHint({ status: 'none', text: '' })}>Play without hint</button>
            </>
          )}
          {hint.status === 'none' && <p>Playing without a hint.</p>}
        </div>
      </section>
      <hr />

      <div className="row">
        <span>Word</span>
        <div className="boxes">
          {[...word].map((c, i) => (
            <span className="box" key={i}>{used.includes(c) || result === 'win' ? c : ''}</span>
          ))}
        </div>
      </div>
      <form className="row" onSubmit={guessLetter}>
        <label htmlFor="letter">Guess Character</label>
        <input id="letter" className="box" maxLength="1" value={letter} disabled={!!result} onChange={(e) => setLetter(e.target.value)} />
        <button className="guess" disabled={!!result}>Guess</button>
      </form>
      <form className="row" onSubmit={guessWord}>
        <label htmlFor="word">Guess Word</label>
        <input id="word" className="wide" value={guess} disabled={!!result} onChange={(e) => setGuess(e.target.value)} />
        <button className="guess" disabled={!!result}>Guess</button>
      </form>
      <div className="row"><span>Used</span><span>{used.join(', ')}</span></div>
      <div className="logout"><button onClick={logout}>Logout</button></div>
      <hr />

      {result && (
        <section className="result">
          <h1 className={result}>{result === 'win' ? 'You Win' : 'You Lose'}</h1>
          {result === 'lose' && <p>The word was {word}.</p>}
          <button className="again" onClick={playAgain}>Play Again</button>
          <h2>Score</h2>
          <div className="scroll">
            <table>
              <thead><tr><th>User</th><th>Word</th><th>Score</th><th>Attempt</th><th>Wrong Guessed</th></tr></thead>
              <tbody>
                {scores.map((s, i) => (
                  <tr key={i}><td>{s.username}</td><td>{s.word}</td><td>{s.score}</td><td>{s.attempts}</td><td>{s.wrong}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  )
}
