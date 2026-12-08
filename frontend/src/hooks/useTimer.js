import { useEffect, useState } from 'react';

export function useTimer(initialSeconds = 600, activeTurn = 'w', onTimeout) {
  const [whiteTime, setWhiteTime] = useState(initialSeconds);
  const [blackTime, setBlackTime] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);

  const isUnlimited = initialSeconds <= 0;

  useEffect(() => {
    if (!isRunning || isUnlimited) return;

    const timer = setInterval(() => {
      if (activeTurn === 'w') {
        setWhiteTime((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            if (onTimeout) onTimeout('w');
            return 0;
          }
          return prev - 1;
        });
      } else {
        setBlackTime((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            if (onTimeout) onTimeout('b');
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, activeTurn, isUnlimited, onTimeout]);

  function start() {
    if (!isUnlimited) setIsRunning(true);
  }

  function pause() {
    setIsRunning(false);
  }

  function reset(newSeconds = initialSeconds) {
    setIsRunning(false);
    setWhiteTime(newSeconds);
    setBlackTime(newSeconds);
  }

  return {
    whiteTime: isUnlimited ? null : whiteTime,
    blackTime: isUnlimited ? null : blackTime,
    isRunning,
    start,
    pause,
    reset
  };
}
