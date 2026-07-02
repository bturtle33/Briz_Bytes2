import confetti from "canvas-confetti";

export function fireConfetti() {
  confetti({
    particleCount: 120,
    spread: 75,
    origin: { y: 0.6 },
    colors: ["#D9534F", "#D4A24C", "#8AA173", "#F6D6D6"],
  });
}

export function fireHeartBurst() {
  const end = Date.now() + 600;
  (function frame() {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ["#D9534F", "#F6D6D6"],
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ["#D9534F", "#F6D6D6"],
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}
