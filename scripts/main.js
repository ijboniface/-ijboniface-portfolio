var mb = document.getElementById('mb');
var nav = document.getElementById('nav');

function closeNavigation() {
  nav.classList.remove('open');
  mb.setAttribute('aria-expanded', 'false');
  mb.setAttribute('aria-label', 'Open navigation menu');
}

function toggleNavigation() {
  var isOpen = nav.classList.toggle('open');

  mb.setAttribute('aria-expanded', String(isOpen));
  mb.setAttribute(
    'aria-label',
    isOpen ? 'Close navigation menu' : 'Open navigation menu'
  );
}

mb.addEventListener('click', toggleNavigation);

nav.addEventListener('click', function(e) {
  if (e.target.closest('a')) {
    closeNavigation();
  }
});

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    closeNavigation();
    mb.focus();
  }
});

document.addEventListener('click', function(e) {
  if (
    nav.classList.contains('open') &&
    !nav.contains(e.target) &&
    !mb.contains(e.target)
  ) {
    closeNavigation();
  }
});

window.addEventListener('resize', function() {
  if (window.innerWidth > 760) {
    closeNavigation();
  }
});

// Reveal elements as they enter the viewport.
var els = document.querySelectorAll('.rv');

if ('IntersectionObserver' in window) {
  var io = new IntersectionObserver(function(es) {
    es.forEach(function(e) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });

  els.forEach(function(el) {
    io.observe(el);
  });
} else {
  els.forEach(function(el) {
    el.classList.add('in');
  });
}

// Keep the active navigation link and URL hash in sync with scrolling.
var navLinks = Array.from(
  document.querySelectorAll('header nav a[href^="#"]')
);

var observedSections = navLinks
  .map(function(link) {
    return document.getElementById(
      link.getAttribute('href').slice(1)
    );
  })
  .filter(Boolean);

var currentSectionId = null;

function setActiveNavigation(sectionId, updateAddress) {
  if (!sectionId) return;

  currentSectionId = sectionId;

  navLinks.forEach(function(link) {
    if (link.getAttribute('href') === '#' + sectionId) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  var articleHashActive =
    /^#writing-(?:article-\d+|featured-article)$/.test(
      window.location.hash
    );

  if (
    updateAddress &&
    !articleHashActive &&
    window.location.hash !== '#' + sectionId
  ) {
    window.history.replaceState(
      null,
      '',
      window.location.pathname +
      window.location.search +
      '#' + sectionId
    );
  }
}

// Respect direct links and browser history navigation.
function syncNavigationFromAddress() {
  var sectionId = window.location.hash.slice(1);

  if (
    sectionId &&
    observedSections.some(function(section) {
      return section.id === sectionId;
    })
  ) {
    setActiveNavigation(sectionId, false);
  }

  if (/^writing-(?:article-\d+|featured-article)$/.test(sectionId)) {
    setActiveNavigation('writing', false);
    openWritingArticleFromAddress();
  }
}

window.addEventListener('hashchange', syncNavigationFromAddress);
window.addEventListener('popstate', syncNavigationFromAddress);

if ('IntersectionObserver' in window && observedSections.length) {
  var activeObserver = new IntersectionObserver(function(entries) {
    var visibleSections = entries
      .filter(function(entry) {
        return entry.isIntersecting;
      })
      .sort(function(a, b) {
        return a.boundingClientRect.top - b.boundingClientRect.top;
      });

    if (visibleSections.length) {
      setActiveNavigation(
        visibleSections[0].target.id,
        true
      );
    }
  }, {
    rootMargin: '-18% 0px -68% 0px',
    threshold: 0
  });

  observedSections.forEach(function(section) {
    activeObserver.observe(section);
  });
} else {
  // Fallback for browsers without IntersectionObserver.
  function updateNavigationOnScroll() {
    var marker = window.innerHeight * 0.3;
    var activeSection = observedSections[0];

    observedSections.forEach(function(section) {
      if (section.getBoundingClientRect().top <= marker) {
        activeSection = section;
      }
    });

    if (activeSection) {
      setActiveNavigation(activeSection.id, true);
    }
  }

  window.addEventListener('scroll', updateNavigationOnScroll, {
    passive: true
  });

  updateNavigationOnScroll();
}

syncNavigationFromAddress();

if (!window.location.hash) {
  setActiveNavigation('top', false);
}
// Preserve the existing project-card interaction.
document.querySelectorAll('.card').forEach(function(c) {
  c.addEventListener('mousemove', function(e) {
    var r = c.getBoundingClientRect();
    var x = e.clientX - r.left;
    var y = e.clientY - r.top;

    c.style.setProperty('--mx', x + 'px');
    c.style.setProperty('--my', y + 'px');

    c.style.transform =
      'perspective(700px) rotateX(' +
      ((y / r.height - 0.5) * -6) +
      'deg) rotateY(' +
      ((x / r.width - 0.5) * 6) +
      'deg) translateY(-4px)';
  });

  c.addEventListener('mouseleave', function() {
    c.style.transform = '';
  });
});
// Contact icons: open destinations without exposing browser link previews.
document.querySelectorAll('.social-link[data-contact-url]').forEach(function(button) {
  button.addEventListener('click', function() {
    var destination = button.getAttribute('data-contact-url');

    if (!destination) return;

    if (destination.indexOf('mailto:') === 0) {
      window.location.href = destination;
    } else {
      window.open(destination, '_blank', 'noopener,noreferrer');
    }
  });
});


// WRITING PUBLICATION CONTROLS
function initializeWritingPublicationControls() {
  'use strict';

  var articles = document.querySelectorAll(
    '.writing-entry.writing-publication'
  );

  function getArticleBodyText(article) {
    var content = article.querySelector('.writing-content');

    if (!content) return '';

    var clone = content.cloneNode(true);

    clone.hidden = false;
    clone.removeAttribute('hidden');

    var temporary = document.createElement('div');

    temporary.style.position = 'fixed';
    temporary.style.left = '-100000px';
    temporary.style.top = '0';
    temporary.style.width = '800px';
    temporary.style.visibility = 'visible';

    clone.style.setProperty('display', 'block', 'important');
    clone.style.setProperty('visibility', 'visible', 'important');

    temporary.appendChild(clone);
    document.body.appendChild(temporary);

    var result = (clone.innerText || '').trim();

    if (!result) {
      result = (clone.textContent || '').trim();
    }

    temporary.remove();

    return result;
  }

  function getArticleUrl(article) {
    return window.location.href.split('#')[0] +
      '#' + encodeURIComponent(article.id);
  }

  function getArticleText(article) {
    var title = article.querySelector('h3');
    var author = article.dataset.author ||
      article.querySelector('.writing-byline strong')?.textContent.trim() ||
      'I.J. Boniface';

    var category = article.querySelector('.writing-type')?.textContent.trim() ||
      article.dataset.category ||
      '';

    var date = article.querySelector('time[datetime]');

    var articleTitle = title ? title.textContent.trim() : '';
    var articleDate = date ? date.textContent.trim() : '';
    var body = getArticleBodyText(article);
    var url = getArticleUrl(article);

    return [
      articleTitle,
      'Written by ' + author,
      category ? 'Category: ' + category : '',
      articleDate ? 'Publication date: ' + articleDate : '',
      '',
      body,
      '',
      '© ' + author + '. All rights reserved.',
      'Original article: ' + url
    ].filter(function (line) {
      return line !== null && line !== undefined;
    }).join('\n');
  }

  function copyText(value) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(value);
    }

    return new Promise(function (resolve, reject) {
      var field = document.createElement('textarea');

      field.value = value;
      field.style.position = 'fixed';
      field.style.left = '-9999px';

      document.body.appendChild(field);
      field.select();

      var successful = document.execCommand('copy');
      field.remove();

      if (successful) resolve();
      else reject(new Error('Copy failed'));
    });
  }

  function makeButton(label, extraClass) {
    var button = document.createElement('button');

    button.type = 'button';
    button.className = 'writing-action ' + (extraClass || '');
    button.textContent = label;

    return button;
  }

  articles.forEach(function (article, index) {
    var title = article.querySelector('h3');
    var content = article.querySelector('.writing-content');

    if (!title || !content) return;

    if (!article.id) {
      article.id = 'writing-featured-article';
    }

    if (article.querySelector('.writing-actions')) return;

    var actions = document.createElement('div');
    actions.className = 'writing-actions';
    actions.setAttribute('aria-label', 'Article actions');

    // Read Article
    var readButton = makeButton(
      'Read Article',
      'writing-read-button'
    );

    readButton.setAttribute('aria-expanded', 'false');

    content.hidden = true;

    readButton.addEventListener('click', function () {
      var open = content.hidden;

      content.hidden = !open;
      article.classList.toggle('is-reading', open);

      readButton.textContent = open
        ? 'Close Article'
        : 'Read Article';

      readButton.setAttribute('aria-expanded', String(open));

      if (open) {
        content.insertAdjacentElement('afterend', actions);
        actions.classList.add('is-reading-actions');
      } else {
        var excerpt = article.querySelector('.writing-excerpt');

        if (excerpt) {
          excerpt.insertAdjacentElement('afterend', actions);
        }

        actions.classList.remove('is-reading-actions');
      }
    });

    // Copy complete article with attribution.
    var copyButton = makeButton('Copy Article');

    copyButton.addEventListener('click', function () {
      copyText(getArticleText(article))
        .then(function () {
          copyButton.textContent = 'Copied!';

          setTimeout(function () {
            copyButton.textContent = 'Copy Article';
          }, 2000);
        })
        .catch(function () {
          copyButton.textContent = 'Copy failed';
        });
    });

    // Share article.
    var shareButton = makeButton(
      'Share',
      'writing-share-button'
    );

    shareButton.addEventListener('click', function () {
      var shareData = {
        title: title.textContent.trim(),
        text: 'Read this article by I.J. Boniface.',
        url: getArticleUrl(article)
      };

      if (navigator.share) {
        navigator.share(shareData).catch(function () {});
      } else {
        copyText(shareData.url)
          .then(function () {
            shareButton.textContent = 'Link Ready to Share!';

            setTimeout(function () {
              shareButton.textContent = 'Share';
            }, 2500);
          })
          .catch(function () {
            shareButton.textContent = 'Sharing unavailable';
          });
      }
    });

    actions.appendChild(readButton);
    actions.appendChild(copyButton);
    actions.appendChild(shareButton);

    var excerpt = article.querySelector('.writing-excerpt');

    if (excerpt) {
      excerpt.insertAdjacentElement('afterend', actions);
    } else {
      title.insertAdjacentElement('afterend', actions);
    }

    // Reading-time estimate excludes attribution information.
    var wordCount = getArticleBodyText(article)
      .trim().split(/\s+/).filter(Boolean).length;

    var metadata = article.querySelector('.writing-meta');

    if (metadata && !metadata.querySelector('.writing-reading-time')) {
      var readingTime = document.createElement('span');

      readingTime.className = 'writing-reading-time';
      readingTime.textContent =
        Math.max(1, Math.ceil(wordCount / 200)) + ' min read';

      metadata.appendChild(readingTime);
    }
  });
}


// OPEN THE ARTICLE IDENTIFIED BY THE CURRENT URL.
function openWritingArticleFromAddress() {
  var articleId = window.location.hash.slice(1);

  if (!/^writing-(?:article-\d+|featured-article)$/.test(articleId)) {
    return;
  }

  var article = document.getElementById(articleId);

  // The archive may not have finished loading yet.
  if (!article) return;

  var collection = document.querySelector('.writing-collection');

  if (collection) {
    var toolbar = collection.parentNode.querySelector(
      '.writing-archive-tools'
    );

    if (toolbar) {
      var search = toolbar.querySelector('#writing-search');
      var category = toolbar.querySelector('#writing-category');

      if (search) {
        search.value = '';
        search.dispatchEvent(
          new Event('input', { bubbles: true })
        );
      }

      if (category) {
        category.value = 'all';
        category.dispatchEvent(
          new Event('change', { bubbles: true })
        );
      }
    }
  }

  article.hidden = false;
  article.classList.add('in');

  var content = article.querySelector('.writing-content');
  var readButton = article.querySelector('.writing-read-button');
  var actions = article.querySelector('.writing-actions');

  if (content) {
    content.hidden = false;
  }

  article.classList.add('is-reading');

  if (readButton) {
    readButton.textContent = 'Close Article';
    readButton.setAttribute('aria-expanded', 'true');
  }

  if (content && actions) {
    content.insertAdjacentElement('afterend', actions);
    actions.classList.add('is-reading-actions');
  }

  setActiveNavigation('writing', false);

  window.setTimeout(function () {
    article.scrollIntoView({
      behavior: window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches ? 'auto' : 'smooth',
      block: 'start'
    });
  }, 100);
}

// WRITING ARCHIVE SEARCH AND FILTER
function initializeWritingArchiveFilters() {
  'use strict';

  var collection = document.querySelector('.writing-collection');

  if (!collection) return;

  // Prevent duplicate filter toolbars.
  if (collection.parentNode.querySelector('.writing-archive-tools')) {
    return;
  }

  var articles = Array.from(
    collection.querySelectorAll('.writing-entry')
  );

  if (!articles.length) return;

  var toolbar = document.createElement('div');
  toolbar.className = 'writing-archive-tools';

  toolbar.innerHTML = `
    <div class="writing-search-wrap">
      <label for="writing-search">Search publications</label>
      <input
        type="search"
        id="writing-search"
        placeholder="Search titles and topics..."
        autocomplete="off"
      >
    </div>

    <div class="writing-filter-wrap">
      <label for="writing-category">Filter by category</label>
      <select id="writing-category">
        <option value="all">All publications</option>
      </select>
    </div>

    <button type="button" class="writing-clear-filter">
      Clear filters
    </button>

    <p class="writing-result-count" aria-live="polite"></p>
  `;

  collection.parentNode.insertBefore(toolbar, collection);

  var searchInput = toolbar.querySelector('#writing-search');
  var categorySelect = toolbar.querySelector('#writing-category');
  var clearButton = toolbar.querySelector('.writing-clear-filter');
  var resultCount = toolbar.querySelector('.writing-result-count');

  var categories = new Map();

  articles.forEach(function (article) {
    var category = article.dataset.category ||
      article.dataset.type ||
      'other';

    article.dataset.category = category;

    var label = category
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, function (letter) {
        return letter.toUpperCase();
      });

    categories.set(category, label);
  });

  categories.forEach(function (label, value) {
    var option = document.createElement('option');

    // Use the actual category identifier for filtering.
    option.value = value;
    option.textContent = label;

    categorySelect.appendChild(option);
  });

  function filterArticles() {
    var searchTerm = searchInput.value.trim().toLowerCase();
    var selectedCategory = categorySelect.value;
    var visibleCount = 0;

    articles.forEach(function (article) {
      var text = (
        article.textContent + ' ' +
        article.dataset.category + ' ' +
        article.dataset.type + ' ' +
        article.dataset.author
      ).toLowerCase();

      var matchesSearch = !searchTerm ||
        text.includes(searchTerm);

      var matchesCategory =
        selectedCategory === 'all' ||
        article.dataset.category === selectedCategory;

      var visible = matchesSearch && matchesCategory;

      article.hidden = !visible;

      if (visible) visibleCount++;
    });

    resultCount.textContent =
      visibleCount + (
        visibleCount === 1
          ? ' publication found'
          : ' publications found'
      );
  }

  searchInput.addEventListener('input', filterArticles);
  categorySelect.addEventListener('change', filterArticles);

  clearButton.addEventListener('click', function () {
    searchInput.value = '';
    categorySelect.value = 'all';
    filterArticles();
    searchInput.focus();
  });

  filterArticles();
}


// LOAD THE TEN-ARTICLE ARCHIVE BEFORE INITIALISING CONTROLS
function loadWritingArchive() {
  var collection = document.querySelector('.writing-collection');

  if (!collection) return;

  fetch('content/articles.html', { cache: 'no-cache' })
    .then(function (response) {
      if (!response.ok) {
        throw new Error(
          'Unable to load article archive: HTTP ' + response.status
        );
      }

      return response.text();
    })
    .then(function (markup) {
      var parser = new DOMParser();
      var parsed = parser.parseFromString(markup, 'text/html');

      var newArticles = Array.from(
        parsed.querySelectorAll(
          '.writing-entry.writing-publication'
        )
      );

      if (newArticles.length !== 10) {
        throw new Error(
          'Expected 10 new articles but received ' + newArticles.length
        );
      }

      // Validate every article before inserting anything.
      var incomingIds = new Set();

      newArticles.forEach(function (article) {
        if (
          !article.id ||
          !article.querySelector('h3') ||
          !article.querySelector('.writing-excerpt') ||
          !article.querySelector('.writing-content')
        ) {
          throw new Error('An archive article is missing required content.');
        }

        if (
          incomingIds.has(article.id) ||
          document.getElementById(article.id)
        ) {
          throw new Error('Duplicate article ID: ' + article.id);
        }

        incomingIds.add(article.id);
      });

      var fragment = document.createDocumentFragment();

      newArticles.forEach(function (article) {
        fragment.appendChild(
          document.importNode(article, true)
        );
      });

      // Keep all ten new articles before the existing publication.
      var firstExistingArticle = collection.querySelector('.writing-entry');

      if (firstExistingArticle) {
        collection.insertBefore(fragment, firstExistingArticle);
      } else {
        collection.appendChild(fragment);
      }

      // Register dynamically inserted cards with the existing reveal observer.
      newArticles.forEach(function (article) {
        var insertedArticle = document.getElementById(article.id);

        if (!insertedArticle) return;

        if (typeof io !== 'undefined' && io) {
          io.observe(insertedArticle);
        } else {
          insertedArticle.classList.add('in');
        }
      });

      // Initialise only after all new cards have been inserted.
      initializeWritingPublicationControls();
      initializeWritingArchiveFilters();

      collection.dataset.archiveLoaded = 'true';

      openWritingArticleFromAddress();

      console.info(
        'Writing archive loaded successfully: 10 new articles.'
      );
    })
    .catch(function (error) {
      console.error('Writing archive loading failed:', error);

      // Preserve functionality of the original article if loading fails.
      initializeWritingPublicationControls();
      initializeWritingArchiveFilters();

      collection.dataset.archiveLoaded = 'false';

      openWritingArticleFromAddress();
    });
}

loadWritingArchive();

// SITE BACKGROUND MUSIC PLAYER
(function () {
  'use strict';

  var player = document.getElementById('site-music-player');

  if (!player || player.dataset.initialized === 'true') return;

  var audio = document.getElementById('site-background-audio');
  var panel = document.getElementById('music-player-panel');
  var dragHandle = document.getElementById('music-player-drag-handle');
  var playButton = document.getElementById('music-play-button');
  var muteButton = document.getElementById('music-mute-button');
  var minimizeButton = document.getElementById('music-minimize-button');
  var closeButton = document.getElementById('music-close-button');
  var restoreButton = document.getElementById('music-player-restore');
  var volumeSlider = document.getElementById('music-volume');
  var status = document.getElementById('music-player-status');

  if (
    !audio || !panel || !dragHandle || !playButton ||
    !muteButton || !minimizeButton || !closeButton ||
    !restoreButton || !volumeSlider || !status
  ) {
    return;
  }

  player.dataset.initialized = 'true';

  var storageKey = 'ijboniface-music-player';
  var position = null;
  var dragging = false;
  var pointerOffsetX = 0;
  var pointerOffsetY = 0;

  audio.volume = Number(volumeSlider.value);

  // Load the selected music when a file is supplied.
  var musicSource = player.dataset.musicSrc;

  if (musicSource) {
    audio.src = musicSource;
    audio.load();
    playButton.disabled = false;
    playButton.title = 'Play background music';
    status.textContent = 'Ready to play.';
  }

  function readSavedState() {
    try {
      return JSON.parse(sessionStorage.getItem(storageKey) || '{}');
    } catch (error) {
      return {};
    }
  }

  function saveState() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({
        left: position ? position.left : null,
        top: position ? position.top : null,
        collapsed: player.classList.contains('is-collapsed')
      }));
    } catch (error) {
      // The player remains functional if storage is unavailable.
    }
  }

  function clampPosition(left, top) {
    var maxLeft = Math.max(0, window.innerWidth - player.offsetWidth);
    var maxTop = Math.max(0, window.innerHeight - player.offsetHeight);

    return {
      left: Math.max(0, Math.min(left, maxLeft)),
      top: Math.max(0, Math.min(top, maxTop))
    };
  }

  function applyPosition(left, top) {
    position = clampPosition(left, top);

    player.style.left = position.left + 'px';
    player.style.top = position.top + 'px';
    player.style.right = 'auto';
    player.style.bottom = 'auto';
  }

  function restoreSavedState() {
    var saved = readSavedState();

    if (
      typeof saved.left === 'number' &&
      typeof saved.top === 'number'
    ) {
      applyPosition(saved.left, saved.top);
    }

    if (saved.collapsed === true) {
      collapsePlayer(false);
    }
  }

  function collapsePlayer(shouldSave) {
    player.classList.add('is-collapsed');
    restoreButton.hidden = false;
    restoreButton.setAttribute('aria-label', 'Restore music player');

    if (shouldSave) saveState();
  }

  function expandPlayer(shouldSave) {
    player.classList.remove('is-collapsed');
    restoreButton.hidden = true;

    if (position) {
      applyPosition(position.left, position.top);
    }

    if (shouldSave) saveState();
  }

  // Playback controls.
  playButton.addEventListener('click', function () {
    if (!audio.src) {
      status.textContent = "Welcome to I.J. Boniface's world.";
      return;
    }

    if (audio.paused) {
      audio.play().then(function () {
        playButton.innerHTML = '<span aria-hidden="true">Ⅱ</span>';
        playButton.setAttribute('aria-label', 'Pause background music');
        player.classList.add('is-playing');
        status.textContent = 'Now playing.';
      }).catch(function () {
        status.textContent = 'Unable to play music. Please try again.';
      });
    } else {
      audio.pause();
    }
  });

  audio.addEventListener('pause', function () {
    playButton.innerHTML = '<span aria-hidden="true">▶</span>';
    playButton.setAttribute('aria-label', 'Play background music');
    player.classList.remove('is-playing');

    if (audio.src) {
      status.textContent = 'Playback paused.';
    }
  });

  audio.addEventListener('error', function () {
    if (audio.src) {
      status.textContent = 'Music file unavailable. Check the audio file.';
    }
  });

  // Volume and mute.
  volumeSlider.addEventListener('input', function () {
    audio.volume = Number(volumeSlider.value);

    if (audio.volume > 0 && audio.muted) {
      audio.muted = false;
    }

    updateMuteButton();
  });

  muteButton.addEventListener('click', function () {
    audio.muted = !audio.muted;
    updateMuteButton();
  });

  function updateMuteButton() {
    var muted = audio.muted || audio.volume === 0;

    muteButton.innerHTML = muted
      ? '<span aria-hidden="true">🔇</span>'
      : '<span aria-hidden="true">🔊</span>';

    muteButton.setAttribute(
      'aria-label',
      muted ? 'Unmute music' : 'Mute music'
    );

    muteButton.title = muted ? 'Unmute music' : 'Mute music';
  }

  // Minimise: keep playback running.
  minimizeButton.addEventListener('click', function () {
    collapsePlayer(true);
  });

  // Close: stop playback and collapse the player.
  closeButton.addEventListener('click', function () {
    audio.pause();
    audio.currentTime = 0;
    collapsePlayer(true);
    status.textContent = 'Music player closed.';
  });

  // Restore the player.
  restoreButton.addEventListener('click', function () {
    expandPlayer(true);
  });

  // Pointer-based dragging.
  dragHandle.addEventListener('pointerdown', function (event) {
    if (event.target.closest('button')) return;

    if (!position) {
      var rect = player.getBoundingClientRect();
      position = {
        left: rect.left,
        top: rect.top
      };
    }

    dragging = true;

    var rect = player.getBoundingClientRect();

    pointerOffsetX = event.clientX - rect.left;
    pointerOffsetY = event.clientY - rect.top;

    dragHandle.setPointerCapture(event.pointerId);
  });

  dragHandle.addEventListener('pointermove', function (event) {
    if (!dragging) return;

    applyPosition(
      event.clientX - pointerOffsetX,
      event.clientY - pointerOffsetY
    );
  });

  function stopDragging() {
    if (!dragging) return;

    dragging = false;
    saveState();
  }

  dragHandle.addEventListener('pointerup', stopDragging);
  dragHandle.addEventListener('pointercancel', stopDragging);
  dragHandle.addEventListener('lostpointercapture', stopDragging);

  // Keyboard movement.
  dragHandle.addEventListener('keydown', function (event) {
    var step = event.shiftKey ? 40 : 12;

    var movements = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step]
    };

    var movement = movements[event.key];

    if (!movement) return;

    event.preventDefault();

    if (!position) {
      var rect = player.getBoundingClientRect();
      position = { left: rect.left, top: rect.top };
    }

    applyPosition(
      position.left + movement[0],
      position.top + movement[1]
    );

    saveState();
  });

  // Keep the player within the visible screen after resizing.
  window.addEventListener('resize', function () {
    if (!position) return;

    applyPosition(position.left, position.top);
    saveState();
  });

  restoreSavedState();
  updateMuteButton();

})();
