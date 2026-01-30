/**
 * 99Clothes — Constant falling snow effect
 * Snow falls from the top of the screen across the whole page
 */
(function () {
  'use strict';

  var canvas, ctx, particles = [], raf;
  var fallSpeed = 0.6;
  var sizeMin = 1.5;
  var sizeMax = 4;
  var opacityMax = 0.7;
  var maxParticles = 80;
  var spawnChance = 0.15;

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function createParticle() {
    return {
      x: rand(0, window.innerWidth),
      y: rand(-20, 0),
      size: rand(sizeMin, sizeMax),
      speedY: rand(fallSpeed * 0.6, fallSpeed * 1.4),
      speedX: rand(-0.15, 0.15),
      opacity: rand(0.3, opacityMax),
    };
  }

  function init() {
    canvas = document.getElementById('snow-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (particles.length < maxParticles && Math.random() < spawnChance) {
        particles.push(createParticle());
      }
      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        p.y += p.speedY;
        p.x += p.speedX;
        if (p.y > canvas.height + 20) {
          particles.splice(i, 1);
          continue;
        }
        if (p.x < -10) p.x = canvas.width + 10;
        if (p.x > canvas.width + 10) p.x = -10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + p.opacity + ')';
        ctx.fill();
      }
      raf = requestAnimationFrame(animate);
    }
    animate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

document.addEventListener("DOMContentLoaded", () => {

  const snowContainer = document.getElementById("snow-container");
  if(!snowContainer) return;

  function createSnowflake(){
    const snow = document.createElement("div");
    snow.className = "snowflake";
    snow.textContent = "❄";

    const size = Math.random() * 10 + 10;
    snow.style.fontSize = size + "px";
    snow.style.left = Math.random() * window.innerWidth + "px";

    const duration = Math.random() * 1.5 + 1.5;
    snow.style.animationDuration = duration + "s";

    snowContainer.appendChild(snow);

    setTimeout(() => snow.remove(), duration * 1000);
  }

  setInterval(createSnowflake, 100);

});

// ---- cursor blue flakes effect ----

// ---- light-blue snowflake trail ----

let lastFlakeTime = 0;
let lastX = 0;
let lastY = 0;

document.addEventListener("pointermove", (e) => {

  const now = Date.now();
  if (now - lastFlakeTime < 12) return;   // fast but smooth
  lastFlakeTime = now;

  const x = e.clientX;
  const y = e.clientY;

  // create trail BEHIND the cursor
  const trailX = lastX || x;
  const trailY = lastY || y;

  lastX = x;
  lastY = y;

  const flake = document.createElement("div");
  flake.className = "cursor-flake";
  flake.textContent = "❄";

  // slight randomness so it looks natural
  flake.style.left = trailX + (Math.random() * 6 - 3) + "px";
  flake.style.top  = trailY + (Math.random() * 6 - 3) + "px";

  document.body.appendChild(flake);

  setTimeout(() => flake.remove(), 2000);
});

// animated counters for stats strip
(function(){

  const nums = document.querySelectorAll('.stat-num');
  if(!nums.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(e=>{
      if(!e.isIntersecting) return;

      const el = e.target;
      const target = +el.dataset.count;
      let cur = 0;
      const step = Math.max(1, Math.floor(target / 60));

      const t = setInterval(()=>{
        cur += step;
        if(cur >= target){
          cur = target;
          clearInterval(t);
        }
        el.textContent = cur.toLocaleString("en-IN");
      }, 16);

      io.unobserve(el);
    });
  }, {threshold:0.6});

  nums.forEach(n=>io.observe(n));

})();




