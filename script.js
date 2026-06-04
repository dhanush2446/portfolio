/* ═══ CURSOR: Dot + Ring + Particle Trail ═══ */
const dot = document.getElementById('cursorDot');
const ring = document.getElementById('cursorRing');
const trailCanvas = document.getElementById('trail-canvas');
let mx = 0, my = 0, rx = 0, ry = 0;

if (dot && ring) {
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.left = mx - 4 + 'px'; dot.style.top = my - 4 + 'px'; });
  (function animRing() { rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12; ring.style.left = rx + 'px'; ring.style.top = ry + 'px'; requestAnimationFrame(animRing); })();
  document.querySelectorAll('a,button,.ochip,.proj,.cert,.clink,.acard,.magnetic').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
  });
}

// Particle trail
if (trailCanvas) {
  const tc = trailCanvas.getContext('2d');
  trailCanvas.width = innerWidth; trailCanvas.height = innerHeight;
  window.addEventListener('resize', () => { trailCanvas.width = innerWidth; trailCanvas.height = innerHeight; });
  const pts = [];
  class P { constructor(x,y){ this.x=x;this.y=y;this.s=Math.random()*2.5+0.8;this.l=1;this.d=0.025+Math.random()*0.015;this.vx=(Math.random()-0.5)*1;this.vy=(Math.random()-0.5)*1;this.h=Math.random()>0.5?263:187; } }
  let fc=0;
  document.addEventListener('mousemove', e => { fc++; if(fc%3===0){ pts.push(new P(e.clientX,e.clientY)); if(pts.length>45)pts.shift(); } });
  (function animTrail(){ tc.clearRect(0,0,trailCanvas.width,trailCanvas.height); for(let i=pts.length-1;i>=0;i--){ const p=pts[i]; p.x+=p.vx;p.y+=p.vy;p.l-=p.d;p.s*=0.97; tc.globalAlpha=p.l*0.5; tc.fillStyle=`hsl(${p.h},70%,70%)`; tc.beginPath();tc.arc(p.x,p.y,p.s,0,Math.PI*2);tc.fill(); if(p.l<=0)pts.splice(i,1); } tc.globalAlpha=1; requestAnimationFrame(animTrail); })();
}

/* ═══ 3D NAME TILT ═══ */
const hero3d = document.getElementById('hero3d');
if (hero3d) {
  const n3d = hero3d.querySelector('.name-3d');
  document.addEventListener('mousemove', e => {
    const rY = ((e.clientX / innerWidth) - 0.5) * 20;
    const rX = ((e.clientY / innerHeight) - 0.5) * -12;
    n3d.style.transform = `rotateX(${rX}deg) rotateY(${rY}deg)`;
  });
}

/* ═══ CONSTELLATION BACKGROUND ═══ */
(function initConstellation() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;

  function resize() {
    W = canvas.width = innerWidth;
    H = canvas.height = innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const PARTICLE_COUNT = 90;
  const CONNECTION_DIST = 150;
  const MOUSE_RADIUS = 200;
  let mouseX = -9999, mouseY = -9999;

  document.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; });

  class Node {
    constructor() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.radius = Math.random() * 1.8 + 0.5;
      // Organic slow drift using unique phase offsets
      this.baseX = this.x;
      this.baseY = this.y;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      this.phaseX = Math.random() * Math.PI * 2;
      this.phaseY = Math.random() * Math.PI * 2;
      this.freqX = 0.0003 + Math.random() * 0.0005;
      this.freqY = 0.0003 + Math.random() * 0.0005;
      this.ampX = 30 + Math.random() * 50;
      this.ampY = 30 + Math.random() * 50;
      // Color: mix of violet and cyan
      this.hue = Math.random() > 0.6 ? 263 : (Math.random() > 0.5 ? 187 : 280);
      this.alpha = 0.3 + Math.random() * 0.4;
    }

    update(t) {
      // Smooth organic drift
      this.x = this.baseX + Math.sin(t * this.freqX + this.phaseX) * this.ampX;
      this.y = this.baseY + Math.cos(t * this.freqY + this.phaseY) * this.ampY;

      // Gentle linear drift
      this.baseX += this.vx;
      this.baseY += this.vy;

      // Wrap around edges with buffer
      if (this.baseX < -50) this.baseX = W + 50;
      if (this.baseX > W + 50) this.baseX = -50;
      if (this.baseY < -50) this.baseY = H + 50;
      if (this.baseY > H + 50) this.baseY = -50;

      // Mouse repulsion — gentle push away
      const dx = this.x - mouseX;
      const dy = this.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < MOUSE_RADIUS && dist > 0) {
        const force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS;
        this.x += (dx / dist) * force * 20;
        this.y += (dy / dist) * force * 20;
      }
    }

    draw(ctx) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${this.hue}, 60%, 70%, ${this.alpha})`;
      ctx.fill();

      // Subtle glow for larger particles
      if (this.radius > 1.2) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 3, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${this.hue}, 60%, 70%, ${this.alpha * 0.08})`;
        ctx.fill();
      }
    }
  }

  const nodes = Array.from({ length: PARTICLE_COUNT }, () => new Node());

  // Also some slowly pulsing "stars" for depth
  const stars = [];
  for (let i = 0; i < 40; i++) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 0.8 + 0.2,
      phase: Math.random() * Math.PI * 2,
      speed: 0.001 + Math.random() * 0.002,
    });
  }

  function drawConnections(ctx, t) {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECTION_DIST) {
          const opacity = (1 - dist / CONNECTION_DIST) * 0.15;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(124, 58, 237, ${opacity})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }

      // Connect to mouse if close
      const dmx = nodes[i].x - mouseX;
      const dmy = nodes[i].y - mouseY;
      const distM = Math.sqrt(dmx * dmx + dmy * dmy);
      if (distM < MOUSE_RADIUS) {
        const opacity = (1 - distM / MOUSE_RADIUS) * 0.25;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(mouseX, mouseY);
        ctx.strokeStyle = `rgba(6, 182, 212, ${opacity})`;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
    }
  }

  let startTime = Date.now();
  function animate() {
    requestAnimationFrame(animate);
    const t = Date.now() - startTime;

    ctx.clearRect(0, 0, W, H);

    // Draw pulsing stars
    for (const s of stars) {
      const pulse = 0.3 + Math.sin(t * s.speed + s.phase) * 0.3;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(148, 163, 184, ${pulse})`;
      ctx.fill();
    }

    // Update and draw constellation nodes
    for (const node of nodes) {
      node.update(t);
      node.draw(ctx);
    }

    drawConnections(ctx, t);
  }

  animate();

  // Re-distribute on resize
  window.addEventListener('resize', () => {
    for (const s of stars) { s.x = Math.random() * W; s.y = Math.random() * H; }
  });
})();

/* ═══ TEXT SCRAMBLE EFFECT ═══ */
class TextScramble {
  constructor(el) { this.el = el; this.chars = '!<>-_\\/[]{}—=+*^?#αβγδ'; this.original = el.textContent; }
  scramble() {
    const orig = this.original; let iteration = 0;
    const interval = setInterval(() => {
      this.el.textContent = orig.split('').map((c, i) => i < iteration ? orig[i] : this.chars[Math.floor(Math.random() * this.chars.length)]).join('');
      iteration += 0.5;
      if (iteration >= orig.length) { this.el.textContent = orig; clearInterval(interval); }
    }, 30);
  }
}
document.querySelectorAll('[data-scramble]').forEach(el => {
  new IntersectionObserver((entries, obs) => {
    if (entries[0].isIntersecting) {
      new TextScramble(el).scramble();
      el.querySelectorAll('[data-scramble]').forEach(c => new TextScramble(c).scramble());
      obs.unobserve(el);
    }
  }, { threshold: 0.3 }).observe(el);
});

/* ═══ MAGNETIC BUTTONS ═══ */
document.querySelectorAll('.magnetic').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const r = btn.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2;
    const y = e.clientY - r.top - r.height / 2;
    btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
  });
  btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
});

/* ═══ 3D TILT ON CARDS + SPOTLIGHT ═══ */
/* Tilt removed from project cards — kept for cert cards only */
document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave', () => { card.style.transform = ''; });
});

/* ═══ PROJECT LINK CLICK HANDLERS ═══ */
(function initProjLinks() {
  // Prevent links from opening in edit mode
  document.addEventListener('click', e => {
    if (!document.body.classList.contains('edit-active')) return;
    const link = e.target.closest('.proj-link');
    if (link) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  // "Live link not available" toast for empty live demo links (outside edit mode)
  document.addEventListener('click', e => {
    if (document.body.classList.contains('edit-active')) return;
    const link = e.target.closest('.proj-link-live');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href === '' || href === window.location.href || href === window.location.origin + '/') {
      e.preventDefault();
      e.stopPropagation();
      // Show "not available" toast
      const toast = document.getElementById('editToast');
      if (toast) {
        toast.textContent = 'Live link not available';
        toast.classList.add('show');
        setTimeout(() => {
          toast.classList.remove('show');
          toast.textContent = '\u2713 Changes saved';
        }, 2000);
      }
    }
  });
})();

/* ═══ GLITCH TEXT ON SCROLL ═══ */
document.querySelectorAll('.glitch-text').forEach(el => {
  new IntersectionObserver((entries, obs) => {
    if (entries[0].isIntersecting) {
      el.classList.add('glitching');
      setTimeout(() => el.classList.remove('glitching'), 500);
      obs.unobserve(el);
    }
  }, { threshold: 0.5 }).observe(el);
});

/* ═══ MORPHING BLOB ═══ */
(function initBlob() {
  const blobPath = document.getElementById('blobPath');
  if (!blobPath) return;

  const shapes = [
    'M250,80 C370,60 470,180 420,300 C370,420 260,470 140,420 C20,370 30,220 120,140 C180,90 180,90 250,80Z',
    'M260,100 C380,120 440,240 380,340 C320,440 200,460 120,380 C40,300 60,160 160,120 C220,100 200,80 260,100Z',
    'M240,90 C340,70 460,200 410,320 C360,440 220,480 130,400 C40,320 50,180 140,130 C190,105 180,100 240,90Z',
    'M270,110 C390,90 450,220 390,330 C330,440 210,450 130,370 C50,290 70,170 170,130 C230,110 220,120 270,110Z',
  ];
  let si = 0;

  function morph() {
    si = (si + 1) % shapes.length;
    blobPath.setAttribute('d', shapes[si]);
  }

  setInterval(morph, 2500);

  // React to mouse
  const heroBlob = document.getElementById('heroBlob');
  if (heroBlob) {
    document.addEventListener('mousemove', e => {
      const cx = innerWidth / 2;
      const cy = innerHeight / 2;
      const dx = (e.clientX - cx) / cx * 30;
      const dy = (e.clientY - cy) / cy * 30;
      heroBlob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    });
  }
})();

/* ═══ PARTICLE EXPLOSION ON CLICK ═══ */
document.querySelectorAll('.btn,.proj-link,.clink,.ochip').forEach(el => {
  el.addEventListener('click', e => {
    const burst = document.createElement('div');
    burst.className = 'particle-burst';
    burst.style.left = e.clientX + 'px';
    burst.style.top = e.clientY + 'px';
    document.body.appendChild(burst);

    const colors = ['#7c3aed', '#06b6d4', '#f59e0b', '#f43f5e', '#10b981', '#a78bfa', '#67e8f9'];
    for (let i = 0; i < 14; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      const angle = (Math.PI * 2 / 14) * i + (Math.random() - 0.5) * 0.5;
      const dist = 40 + Math.random() * 60;
      const px = Math.cos(angle) * dist;
      const py = Math.sin(angle) * dist;
      p.style.cssText = `
        width:${3 + Math.random() * 5}px;
        height:${3 + Math.random() * 5}px;
        background:${colors[Math.floor(Math.random() * colors.length)]};
        --px:${px}px;--py:${py}px;
      `;
      burst.appendChild(p);
    }

    setTimeout(() => burst.remove(), 800);
  });
});

/* ═══ MAGNETIC GRAVITY ON SKILL CHIPS ═══ */
(function initMagneticChips() {
  const chips = document.querySelectorAll('.ochip');
  let cmx = -9999, cmy = -9999;
  const PULL_RANGE = 150;

  document.addEventListener('mousemove', e => {
    cmx = e.clientX;
    cmy = e.clientY;
  });

  function animChips() {
    chips.forEach(chip => {
      const r = chip.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = cmx - cx;
      const dy = cmy - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < PULL_RANGE && dist > 0) {
        const force = (PULL_RANGE - dist) / PULL_RANGE;
        const moveX = dx * force * 0.15;
        const moveY = dy * force * 0.15;
        chip.style.transform = `translate(${moveX}px, ${moveY}px) scale(${1 + force * 0.08})`;
        chip.classList.add('magnetic-pull');
      } else {
        chip.style.transform = '';
        chip.classList.remove('magnetic-pull');
      }
    });
    requestAnimationFrame(animChips);
  }

  animChips();
})();

/* ═══ ADMIN SYSTEM ═══ */
const AdminSystem = (function() {
  // Simple hash for password storage (not crypto-secure, but hidden from visitors)
  function simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return hash.toString(36);
  }

  const DEFAULT_HASH = simpleHash('admin');
  let isAdmin = false;
  let isEditing = false;
  let awaitingPassword = false;
  let awaitingNewPassword = false;
  let awaitingOldPassword = false;
  const adminDot = document.getElementById('adminDot');
  const editToast = document.getElementById('editToast');

  function getPasswordHash() {
    return localStorage.getItem('_dv_ph') || DEFAULT_HASH;
  }

  function setPasswordHash(newPass) {
    localStorage.setItem('_dv_ph', simpleHash(newPass));
  }

  function checkPassword(input) {
    return simpleHash(input) === getPasswordHash();
  }

  function enableAdmin() {
    isAdmin = true;
    updateIndicator();
    loadSavedContent();
  }

  function disableAdmin() {
    isAdmin = false;
    if (isEditing) disableEditing();
    updateIndicator();
  }

  function enableEditing() {
    isEditing = true;
    document.body.classList.add('edit-active');
    updateIndicator();

    // Add click handlers to edit buttons
    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn._editHandler = function(e) {
        e.preventDefault();
        e.stopPropagation();
        const wrap = btn.closest('.editable-wrap');
        if (!wrap) return;

        const isCurrentlyEditing = wrap.classList.contains('editing-now');

        // Save any currently editing element
        document.querySelectorAll('.editable-wrap.editing-now').forEach(w => {
          saveEditableContent(w);
          w.classList.remove('editing-now');
          w.querySelectorAll('[contenteditable]').forEach(el => {
            el.contentEditable = 'false';
          });
          const editLinksContainer = w.querySelector('.edit-links-container');
          if (editLinksContainer) editLinksContainer.remove();
        });

        if (!isCurrentlyEditing) {
          wrap.classList.add('editing-now');
          const editTargets = wrap.querySelectorAll('[data-edit-target]');
          editTargets.forEach(el => {
            el.contentEditable = 'true';
            el.focus();
          });
          // Create a grouped container for link edit inputs
          const projLinksDiv = wrap.querySelector('.proj-links');
          if (projLinksDiv) {
            const container = document.createElement('div');
            container.className = 'edit-links-container';
            const editLinks = wrap.querySelectorAll('[data-edit-link]');
            editLinks.forEach(el => {
              const isLive = el.dataset.editLink.endsWith('-live');
              const row = document.createElement('div');
              row.className = 'edit-link-row';
              const label = document.createElement('label');
              label.className = 'edit-link-label';
              label.textContent = isLive ? 'Live Demo URL (optional)' : 'GitHub URL';
              const input = document.createElement('input');
              input.type = 'text';
              input.value = (el.href && el.href !== window.location.href && el.href !== window.location.origin + '/') ? el.href : '';
              input.className = 'edit-link-input';
              input.placeholder = isLive ? 'https://your-project.vercel.app' : 'https://github.com/...';
              input.onclick = (e) => { e.stopPropagation(); e.preventDefault(); };
              input.oninput = (e) => {
                const val = e.target.value.trim();
                el.href = val;
              };
              row.appendChild(label);
              row.appendChild(input);
              container.appendChild(row);
            });
            projLinksDiv.appendChild(container);
          } else {
            // Fallback for non-project editable wraps (like contact github)
            const editLinks = wrap.matches('[data-edit-link]') ? [wrap, ...wrap.querySelectorAll('[data-edit-link]')] : wrap.querySelectorAll('[data-edit-link]');
            if (editLinks.length > 0) {
              const container = document.createElement('div');
              container.className = 'edit-links-container';
              editLinks.forEach(linkEl => {
                const row = document.createElement('div');
                row.className = 'edit-link-row';
                const label = document.createElement('label');
                label.className = 'edit-link-label';
                label.textContent = 'Link URL';
                const input = document.createElement('input');
                input.type = 'text';
                input.value = linkEl.href || '';
                input.className = 'edit-link-input';
                input.placeholder = 'https://...';
                input.onclick = (e) => { e.stopPropagation(); e.preventDefault(); };
                input.oninput = (e) => { linkEl.href = e.target.value.trim(); };
                row.appendChild(label);
                row.appendChild(input);
                container.appendChild(row);
              });
              wrap.appendChild(container);
            }
          }
        }
      };
      btn.addEventListener('click', btn._editHandler);
    });
  }

  function disableEditing() {
    isEditing = false;
    document.body.classList.remove('edit-active');

    // Save all editing elements
    document.querySelectorAll('.editable-wrap.editing-now').forEach(w => {
      saveEditableContent(w);
      w.classList.remove('editing-now');
      w.querySelectorAll('[contenteditable]').forEach(el => {
        el.contentEditable = 'false';
      });
      const editLinksContainer = w.querySelector('.edit-links-container');
      if (editLinksContainer) editLinksContainer.remove();
    });

    // Remove click handlers
    document.querySelectorAll('.edit-btn').forEach(btn => {
      if (btn._editHandler) {
        btn.removeEventListener('click', btn._editHandler);
        delete btn._editHandler;
      }
    });

    updateIndicator();
  }

  function saveEditableContent(wrap) {
    const editTargets = wrap.querySelectorAll('[data-edit-target]');
    editTargets.forEach(el => {
      const key = '_dv_edit_' + el.dataset.editTarget;
      localStorage.setItem(key, el.innerHTML);
    });
    const editLinks = wrap.matches('[data-edit-link]') ? [wrap, ...wrap.querySelectorAll('[data-edit-link]')] : wrap.querySelectorAll('[data-edit-link]');
    editLinks.forEach(el => {
      const key = '_dv_edit_' + el.dataset.editLink;
      localStorage.setItem(key, el.href);
    });
    showToast();
  }

  function loadSavedContent() {
    document.querySelectorAll('[data-edit-target]').forEach(el => {
      const key = '_dv_edit_' + el.dataset.editTarget;
      const saved = localStorage.getItem(key);
      if (saved !== null) {
        el.innerHTML = saved;
      }
    });
    document.querySelectorAll('[data-edit-link]').forEach(el => {
      const key = '_dv_edit_' + el.dataset.editLink;
      const saved = localStorage.getItem(key);
      if (saved !== null) {
        el.href = saved;
      }
    });
  }

  function showToast() {
    if (!editToast) return;
    editToast.classList.add('show');
    setTimeout(() => editToast.classList.remove('show'), 2000);
  }

  function updateIndicator() {
    if (!adminDot) return;
    adminDot.classList.remove('active', 'editing');
    if (isAdmin && isEditing) {
      adminDot.classList.add('active', 'editing');
    } else if (isAdmin) {
      adminDot.classList.add('active');
    }
  }

  // Load saved content on page load for all visitors
  document.querySelectorAll('[data-edit-target]').forEach(el => {
    const key = '_dv_edit_' + el.dataset.editTarget;
    const saved = localStorage.getItem(key);
    if (saved !== null) {
      el.innerHTML = saved;
    }
  });
  document.querySelectorAll('[data-edit-link]').forEach(el => {
    const key = '_dv_edit_' + el.dataset.editLink;
    const saved = localStorage.getItem(key);
    if (saved !== null) {
      el.href = saved;
    }
  });

  // Hide static projects that were deleted
  document.querySelectorAll('article.proj:not([data-dynamic])').forEach(card => {
    const projId = card.dataset.editable;
    if (localStorage.getItem('_dv_deleted_' + projId) === 'true') {
      card.remove();
    }
  });

  return {
    get isAdmin() { return isAdmin; },
    get isEditing() { return isEditing; },
    get awaitingPassword() { return awaitingPassword; },
    set awaitingPassword(v) { awaitingPassword = v; },
    get awaitingNewPassword() { return awaitingNewPassword; },
    set awaitingNewPassword(v) { awaitingNewPassword = v; },
    get awaitingOldPassword() { return awaitingOldPassword; },
    set awaitingOldPassword(v) { awaitingOldPassword = v; },
    enableAdmin,
    disableAdmin,
    enableEditing,
    disableEditing,
    checkPassword,
    setPasswordHash,
  };
})();

/* ═══ TERMINAL ═══ */
const termOverlay = document.getElementById('terminalOverlay');
const termInput = document.getElementById('termInput');
const termBody = document.getElementById('termBody');
const termClose = document.getElementById('termClose');
const termHint = document.getElementById('termHint');

function openTerminal() { termOverlay.classList.add('open'); setTimeout(() => termInput.focus(), 100); if(termHint)termHint.style.display='none'; }
function closeTerminal() { termOverlay.classList.remove('open'); }

document.addEventListener('keydown', e => {
  if (e.key === '`' && !termOverlay.classList.contains('open')) { e.preventDefault(); openTerminal(); }
  else if (e.key === 'Escape' && termOverlay.classList.contains('open')) closeTerminal();
});
if (termClose) termClose.addEventListener('click', closeTerminal);
termOverlay.addEventListener('click', e => { if (e.target === termOverlay) closeTerminal(); });

const COMMANDS = {
  help: `Available commands:
  <span class="term-cmd">about</span>     — Learn about me
  <span class="term-cmd">skills</span>    — View my tech stack
  <span class="term-cmd">projects</span>  — See my projects
  <span class="term-cmd">contact</span>   — Get my contact info
  <span class="term-cmd">github</span>    — Open my GitHub
  <span class="term-cmd">linkedin</span>  — Open my LinkedIn
  <span class="term-cmd">clear</span>     — Clear terminal
  <span class="term-cmd">exit</span>      — Close terminal`,
  about: `<span class="term-result">Vegesna Dhanush Varma</span>
  B.Tech CSE @ GRIET, Hyderabad (2023–2027)
  CGPA: 7.47 | ServiceNow Intern (April 2026)
  Focus: Full-Stack Development & AI/ML`,
  skills: `<span class="term-result">Languages:</span> Python, Java, C, JavaScript, TypeScript, SQL
  <span class="term-result">Frontend:</span> React.js, HTML5, CSS3, Tailwind
  <span class="term-result">Backend:</span> Node.js, FastAPI, Express.js, JWT
  <span class="term-result">Data/ML:</span> Scikit-learn, OpenCV, NLP, Pandas
  <span class="term-result">Cloud:</span> Firebase, MongoDB, MySQL, Databricks, Git, Vercel`,
  projects: `<span class="term-result">01.</span> SafeCrowd AI — ML risk prediction + LLM safety plans (87% accuracy)
  <span class="term-result">02.</span> Intelli-Credit — AI loan appraisal platform (80-90% time saved)
  <span class="term-result">03.</span> ChordLoom — Gesture theremin with MediaPipe (<20ms latency)
  <span class="term-result">04.</span> SurfShield — Mental wellness content filter (200+ keywords)`,
  contact: `<span class="term-result">Email:</span> dhanushvarmavegesna2446@gmail.com
  <span class="term-result">Phone:</span> +91 9133932446
  <span class="term-result">LinkedIn:</span> linkedin.com/in/dhanush-varma-vegesna
  <span class="term-result">GitHub:</span> github.com/dhanush2446`,
};

function termPrint(html) {
  termBody.innerHTML += `<div class="term-line">${html}</div>`;
  termBody.scrollTop = termBody.scrollHeight;
}

if (termInput) {
  termInput.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const cmd = termInput.value.trim();
    const cmdLower = cmd.toLowerCase();
    termInput.value = '';
    if (!cmd) return;

    // Handle password input states
    if (AdminSystem.awaitingPassword) {
      termPrint(`<span class="term-prompt">$</span> ${'•'.repeat(cmd.length)}`);
      AdminSystem.awaitingPassword = false;
      if (AdminSystem.checkPassword(cmd)) {
        AdminSystem.enableAdmin();
        termPrint(`<span class="term-success">✓ Access granted. Admin mode enabled.</span>`);
        termPrint(`<span class="term-admin">Admin Panel:</span>
  <span class="admin-menu-item"><span class="term-cmd">edit</span>       — Toggle content editing</span>
  <span class="admin-menu-item"><span class="term-cmd">addproject</span> — Add a new project</span>
  <span class="admin-menu-item"><span class="term-cmd">password</span>   — Change admin password</span>
  <span class="admin-menu-item"><span class="term-cmd">admin</span>      — Disable admin mode</span>`);
      } else {
        termPrint(`<span class="term-error">✕ Access denied.</span>`);
      }
      termBody.scrollTop = termBody.scrollHeight;
      return;
    }

    if (AdminSystem.awaitingOldPassword) {
      termPrint(`<span class="term-prompt">$</span> ${'•'.repeat(cmd.length)}`);
      AdminSystem.awaitingOldPassword = false;
      if (AdminSystem.checkPassword(cmd)) {
        AdminSystem.awaitingNewPassword = true;
        termPrint(`<span class="term-warning">Enter new password:</span>`);
      } else {
        termPrint(`<span class="term-error">✕ Incorrect current password.</span>`);
      }
      termBody.scrollTop = termBody.scrollHeight;
      return;
    }

    if (AdminSystem.awaitingNewPassword) {
      termPrint(`<span class="term-prompt">$</span> ${'•'.repeat(cmd.length)}`);
      AdminSystem.awaitingNewPassword = false;
      if (cmd.length < 3) {
        termPrint(`<span class="term-error">Password must be at least 3 characters.</span>`);
      } else {
        AdminSystem.setPasswordHash(cmd);
        termPrint(`<span class="term-success">✓ Password changed successfully.</span>`);
      }
      termBody.scrollTop = termBody.scrollHeight;
      return;
    }

    // Normal command handling
    termBody.innerHTML += `<div class="term-line"><span class="term-prompt">$</span> ${cmd}</div>`;

    if (cmdLower === 'admin') {
      if (AdminSystem.isAdmin) {
        // Already admin — disable
        AdminSystem.disableAdmin();
        termPrint(`<span class="term-warning">⊘ Admin mode disabled.</span>`);
      } else {
        // Request password
        AdminSystem.awaitingPassword = true;
        termPrint(`<span class="term-admin">🔐 Enter admin password:</span>`);
      }
    } else if (cmdLower === 'edit' && AdminSystem.isAdmin) {
      if (AdminSystem.isEditing) {
        AdminSystem.disableEditing();
        termPrint(`<span class="term-warning"><svg class="edit-svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle; margin-right: 4px;"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg> Edit mode disabled.</span>`);
      } else {
        AdminSystem.enableEditing();
        termPrint(`<span class="term-success"><svg class="edit-svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle; margin-right: 4px;"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg> Edit mode enabled. Hover over content and click the edit icon to edit.</span>`);
      }
    } else if (cmdLower === 'password' && AdminSystem.isAdmin) {
      AdminSystem.awaitingOldPassword = true;
      termPrint(`<span class="term-warning">Enter current password:</span>`);
    } else if (cmdLower === 'clear') {
      termBody.innerHTML = '';
    } else if (cmdLower === 'exit') {
      closeTerminal();
    } else if (cmdLower === 'github') {
      window.open('https://github.com/dhanush2446', '_blank');
      termPrint(`<span class="term-result">Opening GitHub...</span>`);
    } else if (cmdLower === 'linkedin') {
      window.open('https://linkedin.com/in/dhanush-varma-vegesna', '_blank');
      termPrint(`<span class="term-result">Opening LinkedIn...</span>`);
    } else if (cmdLower === 'addproject' && AdminSystem.isAdmin) {
      termPrint(`<span class="term-success">Opening project creator...</span>`);
      setTimeout(() => { if (typeof ProjectManager !== 'undefined') { ProjectManager.openModal(); closeTerminal(); } }, 400);
    } else if (COMMANDS[cmdLower]) {
      termPrint(COMMANDS[cmdLower]);
    } else {
      termPrint(`<span class="term-error">Command not found: "${cmd}". Type <span class="term-cmd">help</span> for commands.</span>`);
    }

    if (['about','skills','projects','contact'].includes(cmdLower)) {
      setTimeout(() => { closeTerminal(); document.getElementById(cmdLower)?.scrollIntoView({ behavior: 'smooth' }); }, 600);
    }
    termBody.scrollTop = termBody.scrollHeight;
  });
}

/* ═══ SECTION DOTS NAV ═══ */
const sdots = document.querySelectorAll('.sdot');
const sectionIds = ['hero','about','skills','projects','certifications','contact'];
window.addEventListener('scroll', () => {
  let current = '';
  sectionIds.forEach(id => { const s = document.getElementById(id); if (s && s.offsetTop - 300 <= scrollY) current = id; });
  sdots.forEach(d => d.classList.toggle('active', d.dataset.section === current));
});

/* ═══ SCROLL REVEAL ═══ */
document.querySelectorAll('.reveal').forEach(el => {
  new IntersectionObserver((entries, obs) => {
    if (entries[0].isIntersecting) { entries[0].target.classList.add('visible'); obs.unobserve(entries[0].target); }
  }, { threshold: 0.12 }).observe(el);
});

/* ═══ NAV + SCROLL ═══ */
const nav = document.getElementById('nav'), sp = document.getElementById('scrollProgress'), stb = document.getElementById('scrollTop');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', scrollY > 50);
  if(sp) sp.style.width = (scrollY / (document.documentElement.scrollHeight - innerHeight)) * 100 + '%';
  if(stb) stb.classList.toggle('visible', scrollY > 400);
});
if(stb) stb.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
const navToggle = document.getElementById('navToggle'), navLinks = document.querySelector('.nav-links');
if(navToggle && navLinks){ navToggle.addEventListener('click', ()=>navLinks.classList.toggle('open')); navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>navLinks.classList.remove('open'))); }

/* ═══ TYPED TEXT ═══ */
const typedEl = document.getElementById('typedText');
if(typedEl){
  const ph=['AI-powered platforms.','full-stack web apps.','Chrome extensions.','ML risk engines.','real-time systems.','beautiful experiences.'];
  let pi=0,ci=0,del=false;
  (function typeLoop(){const c=ph[pi];typedEl.textContent=c.substring(0,ci);if(!del){ci++;if(ci>c.length){del=true;setTimeout(typeLoop,1800);return;}setTimeout(typeLoop,65+Math.random()*40);}else{ci--;if(ci<0){del=false;pi=(pi+1)%ph.length;setTimeout(typeLoop,400);return;}setTimeout(typeLoop,30);}})();
}

/* ═══ COUNTERS ═══ */
document.querySelectorAll('.metric-num[data-target]').forEach(el=>{
  new IntersectionObserver((entries,obs)=>{if(!entries[0].isIntersecting)return;const t=+el.dataset.target;let c=0;const s=Math.max(1,Math.floor(t/25));const ti=setInterval(()=>{c+=s;if(c>=t){c=t;clearInterval(ti);}el.textContent=c;},50);obs.unobserve(el);},{threshold:0.5}).observe(el);
});

/* ═══ SMOOTH SCROLL ═══ */
document.querySelectorAll('a[href^="#"]').forEach(a=>{a.addEventListener('click',e=>{e.preventDefault();const t=document.querySelector(a.getAttribute('href'));if(t)t.scrollIntoView({behavior:'smooth',block:'start'});});});

/* ═══ ADD PROJECT SYSTEM ═══ */
const ProjectManager = (function() {
  const STORAGE_KEY = '_dv_custom_projects';
  const addBtn = document.getElementById('addProjectBtn');
  const modal = document.getElementById('addProjectModal');
  const modalCloseBtn = document.getElementById('modalClose');
  const modalCancelBtn = document.getElementById('modalCancel');
  const modalSubmitBtn = document.getElementById('modalSubmit');
  const addProjectWrap = document.getElementById('addProjectWrap');

  function getStoredProjects() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
  }

  function saveProjects(projects) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  }

  function openModal() {
    if (!modal) return;
    modal.classList.add('open');
    setTimeout(() => document.getElementById('projNameInput')?.focus(), 100);
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    clearForm();
  }

  function clearForm() {
    ['projNameInput','projBadge1Input','projBadge2Input','projTaglineInput',
     'projDescInput','projStat1Num','projStat1Desc','projStat2Num','projStat2Desc',
     'projStat3Num','projStat3Desc','projFeaturesInput','projTechInput','projGithubInput','projLiveInput'
    ].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  }

  function getFormData() {
    return {
      name: document.getElementById('projNameInput')?.value || 'New Project',
      badge1: document.getElementById('projBadge1Input')?.value || '',
      badge2: document.getElementById('projBadge2Input')?.value || '',
      tagline: document.getElementById('projTaglineInput')?.value || '',
      description: document.getElementById('projDescInput')?.value || '',
      stats: [
        { num: document.getElementById('projStat1Num')?.value || '—', desc: document.getElementById('projStat1Desc')?.value || 'Stat 1' },
        { num: document.getElementById('projStat2Num')?.value || '—', desc: document.getElementById('projStat2Desc')?.value || 'Stat 2' },
        { num: document.getElementById('projStat3Num')?.value || '—', desc: document.getElementById('projStat3Desc')?.value || 'Stat 3' },
      ],
      features: (document.getElementById('projFeaturesInput')?.value || '').split('\n').filter(f => f.trim()),
      tech: (document.getElementById('projTechInput')?.value || '').split(',').map(t => t.trim()).filter(Boolean),
      github: document.getElementById('projGithubInput')?.value || 'https://github.com/',
      liveLink: document.getElementById('projLiveInput')?.value || '',
    };
  }

  function getBadgeClass(text) {
    if (!text) return 'badge-web';
    const l = text.toLowerCase();
    if (l.includes('ai') || l.includes('ml')) return 'badge-ai';
    if (l.includes('fin') || l.includes('money') || l.includes('bank')) return 'badge-fin';
    if (l.includes('research') || l.includes('paper')) return 'badge-research';
    if (l.includes('vision') || l.includes('cv')) return 'badge-cv';
    if (l.includes('chrome') || l.includes('ext')) return 'badge-ext';
    if (l.includes('social') || l.includes('impact')) return 'badge-social';
    if (l.includes('full') || l.includes('stack') || l.includes('web')) return 'badge-web';
    return 'badge-web';
  }

  function createProjectHTML(data, projNum) {
    const id = `proj-${projNum}`;
    const numStr = String(projNum).padStart(2, '0');
    const featuresHTML = data.features.map(f => `<li>${f}</li>`).join('');
    const techHTML = data.tech.map(t => `<span>${t}</span>`).join('');

    return `<article class="proj reveal visible editable-wrap" data-editable="${id}" data-dynamic="true">
        <button class="edit-btn" title="Edit"><svg class="edit-svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg></button>
        <button class="delete-proj-btn" title="Delete Project"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
        <div class="proj-header"><div class="proj-num" data-edit-target="${id}-num">${numStr}</div><div class="proj-meta">${data.badge1 ? `<span class="proj-badge ${getBadgeClass(data.badge1)}" data-edit-target="${id}-badge1">${data.badge1}</span>` : ''}${data.badge2 ? `<span class="proj-badge ${getBadgeClass(data.badge2)}" data-edit-target="${id}-badge2">${data.badge2}</span>` : ''}</div></div>
        <h3 class="proj-title" data-edit-target="${id}-title">${data.name}</h3>
        <p class="proj-tagline" data-edit-target="${id}-tagline">${data.tagline}</p>
        <p class="proj-desc" data-edit-target="${id}-desc">${data.description}</p>
        <div class="proj-highlights">
          <div class="proj-stat"><span class="proj-stat-num" data-edit-target="${id}-stat1-num">${data.stats[0].num}</span><span data-edit-target="${id}-stat1-desc">${data.stats[0].desc}</span></div>
          <div class="proj-stat"><span class="proj-stat-num" data-edit-target="${id}-stat2-num">${data.stats[1].num}</span><span data-edit-target="${id}-stat2-desc">${data.stats[1].desc}</span></div>
          <div class="proj-stat"><span class="proj-stat-num" data-edit-target="${id}-stat3-num">${data.stats[2].num}</span><span data-edit-target="${id}-stat3-desc">${data.stats[2].desc}</span></div>
        </div>
        <ul class="proj-features" data-edit-target="${id}-features">${featuresHTML}</ul>
        <div class="proj-tech" data-edit-target="${id}-tech">${techHTML}</div>
        <div class="proj-links">
          <a href="${data.github}" target="_blank" class="proj-link proj-link-gh magnetic" data-edit-link="${id}-gh">View on GitHub →</a>
          <a href="${data.liveLink || ''}" target="_blank" class="proj-link proj-link-live magnetic" data-edit-link="${id}-live">Live Demo ↗</a>
        </div>
      </article>`;
  }

  function initCardEffects(card) {
    // Cursor ring hover
    const ring = document.getElementById('cursorRing');
    if (ring) {
      card.addEventListener('mouseenter', () => ring.classList.add('hover'));
      card.addEventListener('mouseleave', () => ring.classList.remove('hover'));
    }
  }

  function renderProject(data, projNum) {
    const html = createProjectHTML(data, projNum);
    if (addProjectWrap) {
      addProjectWrap.insertAdjacentHTML('beforebegin', html);
    }

    const newCard = document.querySelector(`[data-editable="proj-${projNum}"]`);
    if (!newCard) return;

    initCardEffects(newCard);

    // Delete button logic is now handled globally via event delegation

    // Wire up edit button if currently in edit mode
    if (AdminSystem.isEditing) {
      const editBtn = newCard.querySelector('.edit-btn');
      if (editBtn) {
        editBtn._editHandler = function(e) {
          e.preventDefault();
          e.stopPropagation();
          const wrap = editBtn.closest('.editable-wrap');
          if (!wrap) return;
          const isCurrentlyEditing = wrap.classList.contains('editing-now');
          document.querySelectorAll('.editable-wrap.editing-now').forEach(w => {
            w.classList.remove('editing-now');
            w.querySelectorAll('[contenteditable]').forEach(el => { el.contentEditable = 'false'; });
          });
          if (!isCurrentlyEditing) {
            wrap.classList.add('editing-now');
            wrap.querySelectorAll('[data-edit-target]').forEach(el => { el.contentEditable = 'true'; el.focus(); });
          }
        };
        editBtn.addEventListener('click', editBtn._editHandler);
      }
    }

    // Load any saved edits for this project
    newCard.querySelectorAll('[data-edit-target]').forEach(el => {
      const key = '_dv_edit_' + el.dataset.editTarget;
      const saved = localStorage.getItem(key);
      if (saved !== null) el.innerHTML = saved;
    });
  }

  function updateProjectCount() {
    const metric = document.getElementById('projectsMetric');
    if (!metric) return;
    const count = document.querySelectorAll('article.proj').length;
    metric.dataset.target = count;
    if (metric.textContent !== "0") metric.textContent = count;
  }

  function addProject(data) {
    const projects = getStoredProjects();
    const projNum = 5 + projects.length;
    const projectData = { ...data, id: projNum };
    projects.push(projectData);
    saveProjects(projects);
    renderProject(projectData, projNum);
    updateProjectCount();
    return projNum;
  }

  // Load saved projects on startup
  function loadProjects() {
    const projects = getStoredProjects();
    projects.forEach((data, index) => {
      const projNum = data.id || (5 + index);
      renderProject(data, projNum);
    });
    updateProjectCount();
  }

  // Event listeners
  document.addEventListener('click', e => {
    const deleteBtn = e.target.closest('.delete-proj-btn');
    if (!deleteBtn || !document.body.classList.contains('edit-active')) return;
    
    e.preventDefault();
    e.stopPropagation();
    if (confirm('Delete this project?')) {
      const card = deleteBtn.closest('.proj');
      if (!card) return;
      const projId = card.dataset.editable; // e.g., 'proj-1'
      
      card.style.transition = 'opacity .3s, transform .3s';
      card.style.opacity = '0';
      card.style.transform = 'scale(0.95)';
      setTimeout(() => { card.remove(); updateProjectCount(); }, 300);

      // If it's a dynamic project, remove from saved projects
      if (card.hasAttribute('data-dynamic')) {
        const idNum = parseInt(projId.split('-')[1]);
        let projects = getStoredProjects();
        projects = projects.filter(p => p.id !== idNum);
        saveProjects(projects);
      } else {
        // It's a static project. Save a flag so we hide it on next load
        localStorage.setItem('_dv_deleted_' + projId, 'true');
      }

      // Clean up localStorage edit data
      const prefix = `_dv_edit_${projId}`;
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith(prefix)) localStorage.removeItem(key);
      });
    }
  });

  if (addBtn) addBtn.addEventListener('click', openModal);
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalCancelBtn) modalCancelBtn.addEventListener('click', closeModal);
  if (modal) modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

  // Escape to close modal
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeModal();
  });

  if (modalSubmitBtn) {
    modalSubmitBtn.addEventListener('click', () => {
      const data = getFormData();
      if (!data.name.trim()) {
        const nameInput = document.getElementById('projNameInput');
        if (nameInput) { nameInput.style.borderColor = 'var(--rose)'; nameInput.focus(); }
        return;
      }
      addProject(data);
      closeModal();

      // Show toast
      const editToast = document.getElementById('editToast');
      if (editToast) {
        editToast.textContent = '✓ Project added!';
        editToast.classList.add('show');
        setTimeout(() => { editToast.classList.remove('show'); editToast.textContent = '✓ Changes saved'; }, 2000);
      }
    });
  }

  // Validate name input — clear red border on type
  const nameInput = document.getElementById('projNameInput');
  if (nameInput) {
    nameInput.addEventListener('input', () => { nameInput.style.borderColor = ''; });
  }

  // Load on startup
  loadProjects();

  return { openModal, closeModal, addProject };
})();
