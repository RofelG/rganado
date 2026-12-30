import { useEffect } from 'react';

// Reveals elements marked with [data-reveal] as they scroll into view.
// Optional per-element stagger delay via an inline `--d` custom property.
// Honors prefers-reduced-motion by showing everything immediately.
export function useRevealOnScroll(dependencies = []) {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const targets = document.querySelectorAll('[data-reveal]:not(.is-visible)');

    if (reduced.matches) {
      targets.forEach((target) => target.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);
}