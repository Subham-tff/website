const glow = document.querySelector(".cursor-glow");

window.addEventListener("pointermove", (event) => {
  glow.style.left = `${event.clientX}px`;
  glow.style.top = `${event.clientY}px`;
});

const score = document.querySelector(".score");
const targetScore = Number(score.dataset.count);
let currentScore = 0;

const animateScore = () => {
  const step = Math.ceil(targetScore / 42);
  currentScore = Math.min(targetScore, currentScore + step);
  score.textContent = currentScore;

  if (currentScore < targetScore) {
    requestAnimationFrame(animateScore);
  }
};

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.18 }
);

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

const scoreObserver = new IntersectionObserver(
  (entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      animateScore();
      scoreObserver.disconnect();
    }
  },
  { threshold: 0.35 }
);

scoreObserver.observe(score);

const canvas = document.querySelector(".hero-canvas");
const context = canvas?.getContext("2d");
const particles = [];

if (canvas && context) {
  const particleCount = 42;

  for (let index = 0; index < particleCount; index += 1) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.55,
      vy: (Math.random() - 0.5) * 0.55,
      radius: Math.random() * 2.5 + 1.4,
    });
  }

  const drawNetwork = () => {
    context.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((particle, index) => {
      particle.x += particle.vx;
      particle.y += particle.vy;

      if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
      if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;

      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fillStyle = index % 3 === 0 ? "rgba(0, 169, 143, 0.72)" : "rgba(37, 99, 235, 0.48)";
      context.fill();

      for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
        const nextParticle = particles[nextIndex];
        const distance = Math.hypot(particle.x - nextParticle.x, particle.y - nextParticle.y);

        if (distance < 118) {
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(nextParticle.x, nextParticle.y);
          context.strokeStyle = `rgba(16, 20, 25, ${0.12 - distance / 1200})`;
          context.lineWidth = 1;
          context.stroke();
        }
      }
    });

    requestAnimationFrame(drawNetwork);
  };

  drawNetwork();
}

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const message = button.dataset.copy;
    const status = document.querySelector(".copy-status");

    try {
      await navigator.clipboard.writeText(message);
      status.textContent = "Message copied. Paste it in your email reply.";
    } catch {
      status.textContent = message;
    }
  });
});
