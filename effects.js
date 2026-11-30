(() => {
  // 1. Mouse Glow
  const mouseGlow = document.getElementById("mouseGlow");
  window.addEventListener("pointermove", (e) => {
    if (!mouseGlow) return;
    mouseGlow.style.left = `${e.clientX}px`;
    mouseGlow.style.top = `${e.clientY}px`;
  });

  // 2. 3D Tilt on Cards
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 4.5).toFixed(2)}deg) rotateY(${(x * 4.5).toFixed(2)}deg)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  // 3. Particle Network Canvas
  const canvas = document.getElementById("particleCanvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let particles = [];
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const count = Math.min(58, Math.floor(window.innerWidth / 24));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: 1.4 + Math.random() * 1.8
      });
    }

    function drawParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(56, 189, 248, 0.55)";
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 115) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(129, 140, 248, ${(1 - dist / 115) * 0.16})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(drawParticles);
    }
    drawParticles();
  }

  // 4. Audio Waveform Visualizer
  const waveCanvas = document.getElementById("audioWaveCanvas");
  window.ZamanzanWave = {
    active: false,
    tick: 0
  };
  if (waveCanvas) {
    const wctx = waveCanvas.getContext("2d");
    function renderWave() {
      const w = waveCanvas.width;
      const h = waveCanvas.height;
      wctx.clearRect(0, 0, w, h);
      window.ZamanzanWave.tick += window.ZamanzanWave.active ? 0.14 : 0.03;
      const t = window.ZamanzanWave.tick;

      const bars = 56;
      const gap = w / bars;
      for (let i = 0; i < bars; i++) {
        const norm = i / bars;
        const env = Math.sin(norm * Math.PI);
        const amp = window.ZamanzanWave.active
          ? (0.28 + 0.68 * Math.abs(Math.sin(t * 1.4 + i * 0.34))) * env
          : (0.12 + 0.16 * Math.abs(Math.sin(t + i * 0.25))) * env;
        const barH = Math.max(8, amp * (h - 24));
        const x = i * gap + gap * 0.25;
        const y = (h - barH) / 2;

        const grad = wctx.createLinearGradient(0, y, 0, y + barH);
        grad.addColorStop(0, "#38bdf8");
        grad.addColorStop(0.55, "#818cf8");
        grad.addColorStop(1, "#f59e0b");

        wctx.fillStyle = grad;
        wctx.beginPath();
        wctx.roundRect(x, y, Math.max(4, gap * 0.5), barH, 6);
        wctx.fill();
      }
      requestAnimationFrame(renderWave);
    }
    renderWave();
  }

  // 5. Copy Burst Effect
  window.spawnCopySparks = function (x, y) {
    const colors = ["#38bdf8", "#fbbf24", "#818cf8", "#10b981"];
    for (let i = 0; i < 14; i++) {
      const spark = document.createElement("span");
      spark.className = "copy-spark";
      const angle = (Math.PI * 2 * i) / 14;
      const dist = 34 + Math.random() * 34;
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.style.background = colors[i % colors.length];
      spark.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      spark.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      document.body.appendChild(spark);
      setTimeout(() => spark.remove(), 700);
    }
  };
})();
