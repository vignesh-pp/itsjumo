import React, { useEffect, useRef, useState } from "react";
import "./DinoRun.css";
import Run from "../images/runn.gif";
import Jump from "../images/jumpp.png";
import Car from "../images/racecar.gif";

// 🔊 Audio imports
import bgMusic from "../audios/game-bgm.mp3";
import jumpSound from "../audios/jump.mp3";
import hitSound from "../audios/car-crash.mp3";
import runSound from "../audios/game-bgm.mp3";

const DinoRun = () => {
  const dinoRef = useRef(null);
  const carRef = useRef(null);
  const passedRef = useRef(false);
  const hasStartedAudio = useRef(false);

  // 🔊 Audio refs
  const bgAudio = useRef(new Audio(bgMusic));
  const jumpAudio = useRef(new Audio(jumpSound));
  const hitAudio = useRef(new Audio(hitSound));
  const runAudio = useRef(new Audio(runSound));

  const [isJumping, setIsJumping] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  useEffect(() => {
    const savedHighScore = localStorage.getItem("highScore");
    if (savedHighScore) {
      setHighScore(Number(savedHighScore));
    }
  }, []);

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem("highScore", score);
    }
  }, [score, highScore]);

  useEffect(() => {
    bgAudio.current.loop = true;
    bgAudio.current.volume = 0.3;

    runAudio.current.loop = true;
    runAudio.current.volume = 0.4;
    jumpAudio.current.volume = 0.1;
    hitAudio.current.volume = 0.2;
    return () => {
      bgAudio.current.pause();
      runAudio.current.pause();
    };
  }, []);

  const safePlay = (audio, reset = false) => {
    if (!audio) return;
    if (reset) audio.currentTime = 0;
    if (audio.paused) {
      audio.play().catch(() => {});
    }
  };

  const safePause = (audio) => {
    if (!audio || audio.paused) return;
    audio.pause();
  };

  const startAudioOnce = () => {
    if (hasStartedAudio.current) return;

    safePlay(bgAudio.current);
    safePlay(runAudio.current);

    hasStartedAudio.current = true;
  };

  const jump = () => {
    if (isJumping || isGameOver) return;

    startAudioOnce();
    safePlay(jumpAudio.current, true);

    setIsJumping(true);
    setTimeout(() => setIsJumping(false), 600);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === "Space") jump();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isJumping, isGameOver]);

  useEffect(() => {
    let interval;

    if (!isGameOver) {
      interval = setInterval(() => {
        const dino = dinoRef.current;
        const car = carRef.current;

        if (!dino || !car) return;

        const dinoBottom = parseInt(
          getComputedStyle(dino).getPropertyValue("bottom")
        );
        const carLeft = parseInt(
          getComputedStyle(car).getPropertyValue("left")
        );

        // 💥 COLLISION (PLAY ONCE)
        if (carLeft < 120 && carLeft > 40 && dinoBottom < 160) {
          safePause(bgAudio.current);
          safePause(runAudio.current);
          safePlay(hitAudio.current, true);

          setIsGameOver(true);
          clearInterval(interval);
        }

        // 🧮 SCORE
        if (carLeft < 0 && !passedRef.current) {
          setScore((s) => s + 1);
          passedRef.current = true;
        }

        if (carLeft > window.innerWidth) {
          passedRef.current = false;
        }
      }, 50);
    }

    return () => clearInterval(interval);
  }, [isGameOver]);

  const restartGame = () => {
    setScore(0);
    setIsGameOver(false);
    passedRef.current = false;
    hasStartedAudio.current = false;

    safePlay(bgAudio.current);
    safePlay(runAudio.current);
  };

  return (
    <div className="game-container" onClick={jump}>
      {/* Runner */}
      <div className={`dino ${isJumping ? "jump" : ""}`} ref={dinoRef}>
        <img
          src={isJumping ? Jump : Run}
          alt="Runner"
          style={{ transform: "scaleX(-1)" }}
        />
      </div>

      {/* Car */}
      <div className={`car ${isGameOver ? "paused" : ""}`} ref={carRef}>
        <img src={Car} alt="Car" style={{ transform: "scaleX(-1)" }} />
      </div>

      {/* Road */}
      <div className="road">
        <div className="lane"></div>
      </div>

      {!hasStartedAudio.current && !isGameOver && (
        <div className="instructions">
          <p>🕹️ How to Play</p>
          <p>
            ⬆️ Press <b>SPACE</b> or <b>Click</b> to Jump
          </p>
          <p>🚗 Avoid the Car</p>
        </div>
      )}

      {/* Score */}
      <div className="score">
        <div style={{ padding: "10px" }}>Score: {score}</div>
        <div style={{ padding: "10px" }}>High Score: {highScore}</div>
      </div>

      {/* Game Over */}
      {isGameOver && (
        <div className="game-over">
          Game Over <br />
          <button onClick={restartGame}>Restart</button>
        </div>
      )}
    </div>
  );
};

export default DinoRun;
