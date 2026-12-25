(function () {
  'use strict';

  var album = document.querySelector('[data-photo-album]');

  if (!album) return;

  var cards = Array.prototype.slice.call(
    album.querySelectorAll('.photo-card')
  );

  var filters = Array.prototype.slice.call(
    album.querySelectorAll('[data-photo-filter]')
  );

  var count = document.getElementById('photo-album-count');

  var dialog = document.querySelector('.photo-lightbox');

  if (!cards.length || !dialog || typeof dialog.showModal !== 'function') {
    return;
  }

  var lightboxImage = dialog.querySelector('.photo-lightbox-image');
  var caption = dialog.querySelector('.photo-lightbox-caption');
  var previous = dialog.querySelector('[data-photo-prev]');
  var next = dialog.querySelector('[data-photo-next]');
  var close = dialog.querySelector('[data-photo-close]');

  var visibleCards = [];
  var currentIndex = 0;
  var previousTrigger = null;

  function updateVisibleCards() {
    visibleCards = cards.filter(function (card) {
      return !card.hidden;
    });

    if (count) {
      count.textContent = 'Showing ' + visibleCards.length +
        ' photograph' + (visibleCards.length === 1 ? '' : 's');
    }
  }

  function applyFilter(folder) {
    filters.forEach(function (button) {
      var active = button.dataset.photoFilter === folder;

      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    cards.forEach(function (card) {
      card.hidden = folder !== 'all' &&
        card.dataset.category !== folder;
    });

    updateVisibleCards();
  }

  function showPhoto(index) {
    if (!visibleCards.length) return;

    currentIndex = (index + visibleCards.length) % visibleCards.length;

    var card = visibleCards[currentIndex];
    var thumbnail = card.querySelector('img');

    lightboxImage.src = thumbnail.src;
    lightboxImage.alt = thumbnail.alt;

    caption.textContent =
      card.querySelector('figcaption').textContent;

    previous.disabled = visibleCards.length < 2;
    next.disabled = visibleCards.length < 2;
  }

  function openPhoto(card) {
    updateVisibleCards();

    currentIndex = visibleCards.indexOf(card);

    if (currentIndex < 0) return;

    previousTrigger = card.querySelector('[data-photo-open]');

    showPhoto(currentIndex);
    dialog.showModal();
    close.focus();
  }

  function closeViewer() {
    if (dialog.open) dialog.close();
  }

  filters.forEach(function (button) {
    button.addEventListener('click', function () {
      if (dialog.open) closeViewer();
      applyFilter(button.dataset.photoFilter);
    });
  });

  cards.forEach(function (card) {
    var button = card.querySelector('[data-photo-open]');

    button.addEventListener('click', function () {
      openPhoto(card);
    });
  });

  previous.addEventListener('click', function () {
    showPhoto(currentIndex - 1);
  });

  next.addEventListener('click', function () {
    showPhoto(currentIndex + 1);
  });

  close.addEventListener('click', closeViewer);

  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) {
      closeViewer();
    }
  });

  dialog.addEventListener('close', function () {
    lightboxImage.removeAttribute('src');

    if (previousTrigger) {
      previousTrigger.focus();
      previousTrigger = null;
    }
  });

  dialog.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showPhoto(currentIndex - 1);
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(currentIndex + 1);
    }
  });

  applyFilter('all');
})();