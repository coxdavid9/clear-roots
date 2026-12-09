if ('IntersectionObserver' in window &&
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const revealInset = 160;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.remove('is-pending');
        observer.unobserve(entry.target);
      }
    }
  }, { rootMargin: `0px 0px -${revealInset}px 0px` });

  const targets = 'section > .wrap:not(:has(.cards)), .cards > .card';
  for (const section of document.querySelectorAll(targets)) {
    if (section.getBoundingClientRect().top >= window.innerHeight - revealInset) {
      section.classList.add('scroll-reveal', 'is-pending');
      observer.observe(section);
    }
  }
}
