import React, { useState, useEffect, useCallback, useRef } from 'react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
const INITIAL_DIRECTION = 'UP';
const BASE_SPEED = 150;

const SnakeGame = () => {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(
    parseInt(localStorage.getItem('snakeHighScore')) || 0
  );
  const [isPaused, setIsPaused] = useState(false);

  // Use a ref for direction to prevent "double-turn" collision bugs
  const lastProcessedDirection = useRef(INITIAL_DIRECTION);

  const generateFood = useCallback(() => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    setFood(newFood);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === ' ') {
        e.preventDefault();
        setIsPaused(prev => !prev);
        return;
      }
      switch (e.key) {
        case 'ArrowUp': 
          if (lastProcessedDirection.current !== 'DOWN') setDirection('UP'); break;
        case 'ArrowDown': 
          if (lastProcessedDirection.current !== 'UP') setDirection('DOWN'); break;
        case 'ArrowLeft': 
          if (lastProcessedDirection.current !== 'RIGHT') setDirection('LEFT'); break;
        case 'ArrowRight': 
          if (lastProcessedDirection.current !== 'LEFT') setDirection('RIGHT'); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (isGameOver || isPaused) {
      return;
    }

    // Dynamic speed formula: starts at 150ms, gets faster as score increases
    const speed = Math.max(30, BASE_SPEED - (score * 2));

    const moveSnake = setInterval(() => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = { ...head };

        if (direction === 'UP') newHead.y -= 1;
        if (direction === 'DOWN') newHead.y += 1;
        if (direction === 'LEFT') newHead.x -= 1;
        if (direction === 'RIGHT') newHead.x += 1;

        lastProcessedDirection.current = direction;

        if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE ||
            prevSnake.some(s => s.x === newHead.x && s.y === newHead.y)) {
          setIsGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 1);
          generateFood();
        } else {
          newSnake.pop();
        }
        return newSnake;
      });
    }, speed);

    return () => clearInterval(moveSnake);
  }, [direction, food, isGameOver, isPaused, score, highScore, generateFood]);

  useEffect(() => {
    if (isGameOver) {
      if (score > highScore) {
        setHighScore(score);
        localStorage.setItem('snakeHighScore', score);
      }
    }
  }, [isGameOver, score, highScore]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setIsGameOver(false);
    generateFood();
  };

  return (
    <div style={{ textAlign: 'center', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ marginBottom: '10px' }}>
        <h2 style={{ margin: '5px' }}>Score: {score} | High Score: {highScore}</h2>
        <p>Speed: {Math.round(1000 / (BASE_SPEED - (score * 2)) * 10) / 10} moves/sec</p>
      </div>
      
      <div style={{
        position: 'relative',
        width: GRID_SIZE * 20,
        height: GRID_SIZE * 20,
        backgroundColor: '#1a1a1a',
        margin: '0 auto',
        border: '4px solid #333',
        boxShadow: '0 0 20px rgba(0,0,0,0.5)'
      }}>
        {snake.map((s, i) => (
          <div key={i} style={{
            position: 'absolute',
            left: s.x * 20, top: s.y * 20,
            width: 19, height: 19,
            backgroundColor: i === 0 ? '#00FF41' : '#008F11',
            borderRadius: i === 0 ? '4px' : '2px',
            zIndex: 2
          }} />
        ))}
        <div style={{
          position: 'absolute',
          left: food.x * 20, top: food.y * 20,
          width: 19, height: 19,
          backgroundColor: '#FF3131',
          borderRadius: '50%',
          boxShadow: '0 0 10px #FF3131'
        }} />
      </div>

      {isGameOver && (
        <div style={{ marginTop: '20px' }}>
          <h2 style={{ color: '#FF3131' }}>GAME OVER!</h2>
          <button onClick={resetGame} style={buttonStyle}>Play Again</button>
        </div>
      )}

      {isPaused && !isGameOver && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#1a1a1a',
            padding: '40px',
            borderRadius: '10px',
            border: '3px solid #008F11',
            textAlign: 'center'
          }}>
            <h1 style={{ color: '#00FF41', margin: '0 0 20px 0' }}>PAUSED</h1>
            <p style={{ color: '#888', marginBottom: '20px' }}>Press SPACEBAR to resume</p>
            <button onClick={resetGame} style={buttonStyle}>Restart Game</button>
          </div>
        </div>
      )}
    </div>
  );
};

const buttonStyle = {
  padding: '10px 25px',
  fontSize: '16px',
  cursor: 'pointer',
  backgroundColor: '#008F11',
  color: 'white',
  border: 'none',
  borderRadius: '5px'
};

export default SnakeGame;
