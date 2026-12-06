import { useState } from "react";
import { sendGameMove } from "./service";
import "./App.css";

const emptyBoard = () => Array(9).fill(null);
const winningCombinations = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function getResult(board) {
  for (const combination of winningCombinations) {
    const [first, second, third] = combination;
    if (board[first] && board[first] === board[second] && board[first] === board[third]) {
      return { winner: board[first], line: combination };
    }
  }
  return { winner: null, line: [] };
}

function App() {
  const [board, setBoard] = useState(emptyBoard);
  const [player, setPlayer] = useState("X");
  const [winner, setWinner] = useState(null);
  const [winningLine, setWinningLine] = useState([]);
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });
  const [apiState, setApiState] = useState("ready");
  const [apiError, setApiError] = useState("");

  const isDraw = !winner && board.every(Boolean);

  async function handleMove(index) {
    if (board[index] || winner || isDraw) return;

    const nextBoard = [...board];
    nextBoard[index] = player;
    const result = getResult(nextBoard);

    setBoard(nextBoard);
    setWinner(result.winner);
    setWinningLine(result.line);

    if (result.winner) {
      setScores((current) => ({ ...current, [result.winner]: current[result.winner] + 1 }));
    } else if (nextBoard.every(Boolean)) {
      setScores((current) => ({ ...current, draws: current.draws + 1 }));
    } else {
      setPlayer(player === "X" ? "O" : "X");
    }

    setApiState("sending");
    setApiError("");
    try {
      await sendGameMove({ board: nextBoard, move: index, player });
      setApiState("connected");
    } catch (error) {
      setApiState("error");
      setApiError(error.message);
    }
  }

  function resetRound() {
    setBoard(emptyBoard());
    setPlayer("X");
    setWinner(null);
    setWinningLine([]);
  }

  function resetEverything() {
    resetRound();
    setScores({ X: 0, O: 0, draws: 0 });
  }

  let gameMessage = `Player ${player}’s turn`;
  if (winner) gameMessage = `Player ${winner} takes the round!`;
  else if (isDraw) gameMessage = "It’s a draw. Good game!";

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Tic Tac Toe home">
          <span className="brand-mark" aria-hidden="true">
            <span>X</span><span>O</span><span>X</span><span>O</span>
          </span>
          <span>little <strong>victories</strong></span>
        </a>
        <div className={`connection-pill connection-${apiState}`} aria-live="polite">
          <span className="connection-dot" />
          {apiState === "sending" ? "Syncing move" : apiState === "connected" ? "API connected" : apiState === "error" ? "Playing locally" : "Ready to play"}
        </div>
      </header>

      <section className="game-layout">
        <div className="intro">
          <p className="eyebrow"><span /> THE CLASSIC, MADE PLAYFUL</p>
          <h1>One little grid.<br /><span>Big rival energy.</span></h1>
          <p className="intro-copy">A quick round of Xs and Os is always a good idea. Pass the screen, pick your square, and let the best player win.</p>
          <div className="how-to-play">
            <span className="how-icon" aria-hidden="true">✳</span>
            <p><strong>How to play</strong><br />Get three in a row to win. Take turns, and don’t forget to gloat politely.</p>
          </div>
        </div>

        <section className="game-card" aria-label="Tic-tac-toe game">
          <div className="game-card-head">
            <div>
              <p className="card-kicker">ROUND IN PROGRESS</p>
              <h2>Make your move</h2>
            </div>
            <span className="round-number">01 <span>/ 01</span></span>
          </div>

          <div className="turn-banner" aria-live="polite">
            <span className={`turn-symbol ${winner ? `symbol-${winner.toLowerCase()}` : `symbol-${player.toLowerCase()}`}`}>
              {winner || (isDraw ? "—" : player)}
            </span>
            <span>{gameMessage}</span>
            {!winner && !isDraw && <span className="turn-hint">YOU’RE UP</span>}
          </div>

          <div className="board" role="grid" aria-label="Tic-tac-toe board">
            {board.map((value, index) => {
              const isWinningCell = winningLine.includes(index);
              return (
                <button
                  className={`cell ${value ? `cell-${value.toLowerCase()}` : ""} ${isWinningCell ? "cell-winning" : ""}`}
                  key={index}
                  type="button"
                  role="gridcell"
                  aria-label={`Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}${value ? `, ${value}` : ", empty"}`}
                  disabled={Boolean(value) || Boolean(winner) || isDraw}
                  onClick={() => handleMove(index)}
                >
                  {value}
                </button>
              );
            })}
          </div>

          <div className="scoreboard" aria-label="Score">
            <div className="score-player">
              <span className="score-marker marker-x">X</span>
              <span className="score-name">PLAYER X</span>
              <strong>{scores.X}</strong>
            </div>
            <div className="score-player score-draw">
              <span className="score-name">DRAWS</span>
              <strong>{scores.draws}</strong>
            </div>
            <div className="score-player score-o">
              <span className="score-marker marker-o">O</span>
              <span className="score-name">PLAYER O</span>
              <strong>{scores.O}</strong>
            </div>
          </div>

          <div className="game-actions">
            <button className="reset-button" type="button" onClick={resetRound}>
              <span aria-hidden="true">↻</span> Play again
            </button>
            <button className="clear-button" type="button" onClick={resetEverything}>Reset score</button>
          </div>
          {apiError && <p className="api-error" role="status">Couldn’t reach the game API: {apiError}. Your game is still saved in this session.</p>}
        </section>
      </section>

      <footer className="footer">
        <span>GOOD GAMES, GOOD COMPANY.</span>
        <span>Made for your next rematch <span className="footer-star" aria-hidden="true">✳</span></span>
      </footer>
    </main>
  );
}

export default App;
