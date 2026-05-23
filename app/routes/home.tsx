import { useEffect, useRef, useState, useCallback } from "react";
import type { Route } from "./+types/home";

export function meta(_: Route.MetaArgs) {
  return [{ title: "Snake Game" }];
}

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 1, y: 0 };
const GAME_SPEED = 150;

type Position = { x: number; y: number };
type Direction = { x: number; y: number };

export default function Home() {
  const [snake, setSnake] = useState<Position[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Position>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const directionRef = useRef<Direction>(INITIAL_DIRECTION);

  const generateFood = useCallback((snakeBody: Position[]): Position => {
    let newFood: Position;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (
      snakeBody.some((segment) => segment.x === newFood.x && segment.y === newFood.y)
    );
    return newFood;
  }, []);

  const resetGame = useCallback(() => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setGameOver(false);
    setScore(0);
    setIsPaused(false);
  }, [generateFood]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (gameOver) {
        if (e.key === " " || e.key === "Enter") {
          resetGame();
        }
        return;
      }

      if (e.key === " ") {
        e.preventDefault();
        setIsPaused((prev) => !prev);
        return;
      }

      const currentDirection = directionRef.current;
      let newDirection: Direction | null = null;

      switch (e.key) {
        case "ArrowUp":
        case "w":
        case "W":
          if (currentDirection.y === 0) newDirection = { x: 0, y: -1 };
          break;
        case "ArrowDown":
        case "s":
        case "S":
          if (currentDirection.y === 0) newDirection = { x: 0, y: 1 };
          break;
        case "ArrowLeft":
        case "a":
        case "A":
          if (currentDirection.x === 0) newDirection = { x: -1, y: 0 };
          break;
        case "ArrowRight":
        case "d":
        case "D":
          if (currentDirection.x === 0) newDirection = { x: 1, y: 0 };
          break;
      }

      if (newDirection) {
        e.preventDefault();
        directionRef.current = newDirection;
        setDirection(newDirection);
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [gameOver, resetGame]);

  useEffect(() => {
    if (gameOver || isPaused) return;

    const gameLoop = setInterval(() => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        let newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        // Wrap around when hitting walls
        if (newHead.x < 0) newHead.x = GRID_SIZE - 1;
        if (newHead.x >= GRID_SIZE) newHead.x = 0;
        if (newHead.y < 0) newHead.y = GRID_SIZE - 1;
        if (newHead.y >= GRID_SIZE) newHead.y = 0;

        // Check self collision
        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((prev) => prev + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, GAME_SPEED);

    return () => clearInterval(gameLoop);
  }, [gameOver, isPaused, food, generateFood]);

  return (
    <main style={styles.container}>
      <h1 style={styles.title}>Snake Game</h1>
      <div style={styles.scoreBoard}>
        <div style={styles.score}>Score: {score}</div>
        {isPaused && !gameOver && <div style={styles.paused}>PAUSED</div>}
      </div>
      <div
        style={{
          ...styles.gameBoard,
          width: GRID_SIZE * CELL_SIZE,
          height: GRID_SIZE * CELL_SIZE,
        }}
      >
        {/* Snake */}
        {snake.map((segment, index) => (
          <div
            key={index}
            style={{
              ...styles.snakeSegment,
              left: segment.x * CELL_SIZE,
              top: segment.y * CELL_SIZE,
              backgroundColor: index === 0 ? "#2ecc71" : "#27ae60",
            }}
          />
        ))}
        {/* Food */}
        <div
          style={{
            ...styles.food,
            left: food.x * CELL_SIZE,
            top: food.y * CELL_SIZE,
          }}
        />
        {/* Game Over Overlay */}
        {gameOver && (
          <div style={styles.gameOverOverlay}>
            <div style={styles.gameOverText}>Game Over!</div>
            <div style={styles.finalScore}>Final Score: {score}</div>
            <div style={styles.restartText}>Press SPACE or ENTER to restart</div>
          </div>
        )}
      </div>
      <div style={styles.controls}>
        <p>Controls:</p>
        <ul style={styles.controlsList}>
          <li>Arrow keys or WASD to move</li>
          <li>SPACE to pause/resume</li>
          <li>Eat the red food to grow and score points</li>
        </ul>
      </div>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "100vh",
    backgroundColor: "#1a1a1a",
    color: "#fff",
    fontFamily: "system-ui, -apple-system, sans-serif",
    padding: "20px",
  },
  title: {
    fontSize: "3rem",
    marginBottom: "10px",
    textShadow: "2px 2px 4px rgba(0,0,0,0.5)",
  },
  scoreBoard: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
    marginBottom: "20px",
  },
  score: {
    fontSize: "1.5rem",
    fontWeight: "bold",
    color: "#3498db",
  },
  paused: {
    fontSize: "1.5rem",
    fontWeight: "bold",
    color: "#f39c12",
    animation: "blink 1s infinite",
  },
  gameBoard: {
    position: "relative",
    backgroundColor: "#2c3e50",
    border: "4px solid #34495e",
    boxShadow: "0 8px 16px rgba(0,0,0,0.3)",
  },
  snakeSegment: {
    position: "absolute",
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: "3px",
    boxShadow: "inset 0 0 2px rgba(0,0,0,0.3)",
  },
  food: {
    position: "absolute",
    width: CELL_SIZE,
    height: CELL_SIZE,
    backgroundColor: "#e74c3c",
    borderRadius: "50%",
    boxShadow: "0 0 8px rgba(231,76,60,0.6)",
  },
  gameOverOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.85)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "15px",
  },
  gameOverText: {
    fontSize: "3rem",
    fontWeight: "bold",
    color: "#e74c3c",
    textShadow: "2px 2px 4px rgba(0,0,0,0.5)",
  },
  finalScore: {
    fontSize: "2rem",
    color: "#3498db",
  },
  restartText: {
    fontSize: "1.2rem",
    color: "#95a5a6",
  },
  controls: {
    marginTop: "30px",
    textAlign: "center",
    color: "#95a5a6",
  },
  controlsList: {
    listStyle: "none",
    padding: 0,
    margin: "10px 0 0 0",
  },
};
