const toggle = document.querySelector('.menu-toggle');
const links = document.querySelector('.nav-links');
const year = document.querySelector('#year');

// Mobile navigation
if (toggle && links) {
    toggle.addEventListener('click', () => {
        const isOpen = links.classList.toggle('open');

        toggle.setAttribute('aria-expanded', String(isOpen));
        toggle.textContent = isOpen ? '×' : '☰';
    });

    links.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            links.classList.remove('open');

            toggle.setAttribute('aria-expanded', 'false');
            toggle.textContent = '☰';
        });
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && links.classList.contains('open')) {
            links.classList.remove('open');

            toggle.setAttribute('aria-expanded', 'false');
            toggle.textContent = '☰';
            toggle.focus();
        }
    });
}

// Automatic copyright year
if (year) {
    year.textContent = new Date().getFullYear();
}

// Scroll reveal animations
const revealElements = document.querySelectorAll(
    '.section-heading, .section-copy, .skill-item, .project-item, .education-entry, .contact-layout'
);

revealElements.forEach((element) => {
    element.classList.add('reveal');
});

const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
).matches;

if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach((element) => {
        observer.observe(element);
    });
} else {
    revealElements.forEach((element) => {
        element.classList.add('visible');
    });
}