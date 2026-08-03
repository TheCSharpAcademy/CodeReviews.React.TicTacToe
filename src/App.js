import {useState} from 'react';

function Square({value, onSquareClick, isWinningSquare}) {
  return(
    <button className={`square ${isWinningSquare ? 'highlight' : ''}`} onClick={onSquareClick}>
      {value}
    </button>
  );
}


function Board({xIsNext, squares, onPlay}) {
  function handleClick(i) {
    if(squares[i] || calculateWinner(squares)){
      return;
    }
    const nextSquares = squares.slice();
    if(xIsNext){
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    onPlay(nextSquares, i);
  }

  const winInfo = calculateWinner(squares);
  const winner = winInfo ? winInfo.winner : null;
  const winningLine = winInfo ? winInfo.line : [];

  let status; 
  if(winner){
    status = "Winner: " + winner;
  } else if (!squares.includes(null)) {
    status = "Result: Draw";
  } else {
    status = "Next player: " + (xIsNext ? "X" : "O");
  }

  return (
    <>
      <div className='status'>{status}</div>
      {[0, 1, 2].map((row) => (
        <div key={row} className="board-row">
          {[0, 1, 2].map((col) => {
            const squareIndex = row * 3 + col;
            const isWinningSquare = winningLine.includes(squareIndex);
            return (
              <Square
                key={squareIndex}
                value={squares[squareIndex]}
                onSquareClick={() => handleClick(squareIndex)}
                isWinningSquare={isWinningSquare}
              />
            );
          })}
        </div>
      ))}
    </>
  );
}

export default function Game(){
  const [history, setHistory] = useState([
    { squares: Array(9).fill(null), location: null }
  ]);
  const [currentMove, setCurrentMove] = useState(0);
  const [isAscending, setIsAscending] = useState(true);

  const xIsNext = currentMove%2 === 0; 
  const currentSquares = history[currentMove].squares;

  function handlePlay(nextSquares, location){
    const nextHistory = [
      ...history.slice(0, currentMove + 1),
      { squares: nextSquares, location: location }
    ];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(nextMove){
    setCurrentMove(nextMove);
  }

  const moves = history.map((step, move) => {
    const location = step.location;
    const row = location !== null ? Math.floor(location / 3) + 1 : null;
    const col = location !== null ? (location % 3) + 1 : null;
    const locString = location !== null ? ` (${row}, ${col})` : '';

    let description;
    if (move > 0) {
      description = `Go to move #${move}${locString}`;
    } else {
      description = 'Go to game start';
    }

    return (
      <li key={move}>
        {move === currentMove ? (
          move > 0 ? `You are at move #${move}${locString}` : `You are at move #0`
        ) : (
          <button onClick={() => jumpTo(move)}>{description}</button>
        )}
      </li>
    );
  });

  if (!isAscending) {
    moves.reverse();
  }

  return (
    <div className="game">
      <div className='game-Board'>
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className='game-info'>
        <button onClick={() => setIsAscending(!isAscending)}>
          {isAscending ? 'Sort Descending' : 'Sort Ascending'}
        </button>
        <ol>{moves}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares){
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
  ];
  for(let i = 0; i < lines.length; i++){
    const [a, b, c] = lines[i];
    if(squares[a] && squares[a] === squares[b] && squares[b] === squares[c]){
      return { winner: squares[a], line: [a, b, c] };
    }
  }
  return null;
}
