const toggle = document.querySelector('.menu-toggle');
const links = document.querySelector('.nav-links');
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

if (toggle && links) {
  const closeMenu = () => {
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation menu');
    toggle.innerHTML = '<svg class="icon" aria-hidden="true" focusable="false"><use href="images/icons.svg#solid-bars"></use></svg>';
  };

  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    toggle.innerHTML = open
      ? '<svg class="icon" aria-hidden="true" focusable="false"><use href="images/icons.svg#solid-xmark"></use></svg>'
      : '<svg class="icon" aria-hidden="true" focusable="false"><use href="images/icons.svg#solid-bars"></use></svg>';
  });

  links.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && links.classList.contains('open')) {
      closeMenu();
      toggle.focus();
    }
  });

  const desktopViewport = window.matchMedia('(min-width: 761px)');

  desktopViewport.addEventListener('change', (event) => {
    if (event.matches && links.classList.contains('open')) {
      closeMenu();
    }
  });
}

const sectionLinks = document.querySelectorAll(
  '.nav-links a[href^="#"]'
);

const brandLink = document.querySelector('.brand[href="#home"]');
const homeSection = document.querySelector('#home');

const trackedSections = Array.from(sectionLinks)
  .map((link) => ({
    link,
    section: document.querySelector(link.getAttribute('href'))
  }))
  .filter((item) => item.section);

if (brandLink && homeSection) {
  trackedSections.push({
    link: brandLink,
    section: homeSection
  });
}

if ('IntersectionObserver' in window && trackedSections.length) {
  const sectionObserver = new IntersectionObserver((entries) => {
    const visibleSections = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

    if (!visibleSections.length) return;

    const activeSection = visibleSections[0].target;

    if (activeSection.id === 'home' && window.location.hash) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`
      );
    }

    trackedSections.forEach(({ link, section }) => {
      const isActive = section === activeSection;

      link.classList.toggle('is-active', isActive);

      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }, {
    rootMargin: '-25% 0px -65% 0px',
    threshold: 0
  });

  trackedSections.forEach(({ section }) => {
    sectionObserver.observe(section);
  });
}
