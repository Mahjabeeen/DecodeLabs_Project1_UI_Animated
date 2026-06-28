// ═══════════════════════════════════════════════════════
//  DecodeLabs | Particle / Circuit Animation Engine
//  Floating nodes connected by glowing lines — PDF style
// ═══════════════════════════════════════════════════════
(function(){
  const canvas = document.getElementById('particleCanvas');
  const ctx    = canvas.getContext('2d');

  let W, H, particles, animId;
  const COUNT  = 55;
  const C_CYAN = 'rgba(0,229,255,';
  const C_GRN  = 'rgba(0,255,136,';
  const LINK_DIST = 130;

  function resize(){
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function randRange(a,b){ return a + Math.random()*(b-a); }

  function mkParticle(){
    return {
      x  : randRange(0, W),
      y  : randRange(0, H),
      vx : randRange(-.25, .25),
      vy : randRange(-.25, .25),
      r  : randRange(1.5, 3),
      color: Math.random() > .5 ? C_CYAN : C_GRN,
      pulse: Math.random() * Math.PI * 2,
    };
  }

  function init(){
    resize();
    particles = Array.from({length: COUNT}, mkParticle);
  }

  function draw(){
    ctx.clearRect(0, 0, W, H);

    // Update + draw nodes
    for(let p of particles){
      p.x += p.vx;
      p.y += p.vy;
      p.pulse += .03;
      if(p.x < 0) p.x = W;
      if(p.x > W) p.x = 0;
      if(p.y < 0) p.y = H;
      if(p.y > H) p.y = 0;

      const alpha = .4 + .3 * Math.sin(p.pulse);
      const glow  = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*3);
      glow.addColorStop(0, p.color + alpha + ')');
      glow.addColorStop(1, p.color + '0)');
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fillStyle = glow;
      ctx.fill();

      // Core dot
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * .5, 0, Math.PI*2);
      ctx.fillStyle = p.color + alpha + ')';
      ctx.fill();
    }

    // Draw links
    for(let i=0; i<particles.length; i++){
      for(let j=i+1; j<particles.length; j++){
        const a = particles[i], b = particles[j];
        const dx = a.x-b.x, dy = a.y-b.y;
        const dist = Math.sqrt(dx*dx+dy*dy);
        if(dist < LINK_DIST){
          const opacity = (1 - dist/LINK_DIST) * .18;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = C_CYAN + opacity + ')';
          ctx.lineWidth = .8;
          ctx.stroke();
        }
      }
    }

    // Occasional data-flow dots along links
    drawDataFlow();

    animId = requestAnimationFrame(draw);
  }

  // Animated dots flowing along links
  let flowT = 0;
  function drawDataFlow(){
    flowT += .008;
    for(let i=0; i<particles.length; i+=6){
      const a = particles[i], b = particles[(i+1) % particles.length];
      const dx = a.x-b.x, dy = a.y-b.y;
      const dist = Math.sqrt(dx*dx+dy*dy);
      if(dist < LINK_DIST * 1.5){
        const t = (flowT * 1.5 + i*.1) % 1;
        const x = a.x + (b.x-a.x)*t;
        const y = a.y + (b.y-a.y)*t;
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI*2);
        ctx.fillStyle = C_CYAN + '.7)';
        ctx.fill();
      }
    }
  }

  init();
  draw();
  window.addEventListener('resize', ()=>{
    cancelAnimationFrame(animId);
    init();
    draw();
  });
})();
