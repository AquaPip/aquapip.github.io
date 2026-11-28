// Progressive-enhancement fallbacks for browsers without CSS scroll-driven animations.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

if (!reducedMotion && !CSS.supports('(animation-timeline: view()) and (animation-range: entry)')) {
  const cards = document.querySelectorAll('.reveal-card');
  cards.forEach((el, idx) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(42px) scale(0.95)';
    const delay = (idx % 4) * 70;
    el.style.transition = `opacity 600ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform 600ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`;
  });

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0) scale(1)';
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08, rootMargin: '0px 0px -6% 0px' },
  );

  cards.forEach((el) => observer.observe(el));
}

// Scrollytelling Hero: swaps the Pip mascot, water level, % and quote inside the sticky Pool card as you scroll.
const heroOtter = document.getElementById('hero-otter-img');
const heroWater = document.getElementById('hero-pool-water');
const heroPct = document.getElementById('hero-pool-pct');
const heroGoal = document.getElementById('hero-pool-goal');
const heroBubble = document.getElementById('hero-pool-bubble');
const scrollySteps = document.querySelectorAll('.scrolly-step');

if (heroOtter && heroWater && heroPct && heroGoal && heroBubble && scrollySteps.length > 0) {
  scrollySteps.forEach((step) => {
    if (step.dataset.pipPose) {
      const img = new Image();
      img.src = step.dataset.pipPose;
    }
  });

  const activateStep = (step) => {
    scrollySteps.forEach((s) => s.classList.toggle('is-current', s === step));
    const { pipPose, pipPct, pipGoal, pipWater, pipQuote } = step.dataset;
    if (pipWater) heroWater.style.height = `${pipWater}%`;
    if (pipPct) heroPct.textContent = pipPct;
    if (pipGoal) heroGoal.textContent = pipGoal;
    if (pipQuote) heroBubble.textContent = `“${pipQuote}”`;

    if (pipPose && heroOtter.getAttribute('src') !== pipPose) {
      heroOtter.classList.add('is-swapping');
      window.setTimeout(() => {
        heroOtter.src = pipPose;
        heroOtter.classList.remove('is-swapping');
      }, reducedMotion ? 0 : 140);
    }
  };

  const stepObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) activateStep(entry.target);
      }
    },
    { threshold: 0.4, rootMargin: '-18% 0px -32% 0px' },
  );

  scrollySteps.forEach((step) => stepObserver.observe(step));
}
