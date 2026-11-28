const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Scroll progress bar fallback
if (!reducedMotion && !CSS.supports('animation-timeline', 'scroll()')) {
  const progress = document.getElementById('scroll-progress');
  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    if (progress) progress.style.transform = `scaleX(${ratio})`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();
}

// Scroll reveal fallback
if (!reducedMotion && !CSS.supports('(animation-timeline: view()) and (animation-range: entry)')) {
  const items = document.querySelectorAll('.reveal-up');
  items.forEach((el, idx) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(36px) scale(0.95)';
    const delay = (idx % 4) * 70;
    el.style.transition = `opacity 560ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform 560ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`;
  });

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0) scale(1)';
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.1 },
  );

  items.forEach((el) => observer.observe(el));
}

// Interactive Phone Mockup Mood Switcher (switches live Pip scene video)
const pills = document.querySelectorAll('.mood-pill');
const phoneVideo = document.getElementById('phone-video');
const phoneFallback = document.getElementById('phone-fallback-img');
const phonePct = document.getElementById('phone-pct');
const phoneMl = document.getElementById('phone-ml');
const phoneMsg = document.getElementById('phone-msg');

if (pills.length > 0 && phoneVideo && phonePct && phoneMl && phoneMsg) {
  pills.forEach((btn) => {
    btn.addEventListener('click', () => {
      pills.forEach((p) => p.classList.remove('is-active'));
      btn.classList.add('is-active');

      const { video, poster, pct, ml, msg } = btn.dataset;
      if (pct) phonePct.textContent = pct;
      if (ml) phoneMl.textContent = ml;
      if (msg) phoneMsg.textContent = `“${msg}”`;
      if (phoneFallback && poster) phoneFallback.src = poster;

      if (video && phoneVideo.getAttribute('src') !== video) {
        phoneVideo.classList.add('is-swapping');
        window.setTimeout(() => {
          if (poster) phoneVideo.poster = poster;
          phoneVideo.src = video;
          phoneVideo.load();
          if (!reducedMotion) phoneVideo.play().catch(() => {});
          phoneVideo.classList.remove('is-swapping');
        }, reducedMotion ? 0 : 120);
      }
    });
  });
}

// Auto-play/pause scene videos only while visible in viewport for smooth performance.
if (!reducedMotion) {
  const sceneVideos = document.querySelectorAll('.scene-video');
  const videoObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.play().catch(() => {});
        } else {
          entry.target.pause();
        }
      }
    },
    { threshold: 0.25 },
  );
  sceneVideos.forEach((vid) => videoObserver.observe(vid));
}
