if ('IntersectionObserver' in window &&
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.remove('is-pending');
        observer.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -24px 0px' });

  for (const section of document.querySelectorAll('section > .wrap')) {
    if (section.getBoundingClientRect().top >= window.innerHeight) {
      section.classList.add('scroll-reveal', 'is-pending');
      observer.observe(section);
    }
  }
}
