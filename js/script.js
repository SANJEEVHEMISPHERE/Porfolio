(function () {
  'use strict';

  var SCROLL_THRESHOLD = 40;
  var DESKTOP_BREAKPOINT = '(min-width: 992px)';

  /**
   * Initialize navbar scrolled appearance and top scroll-progress bar using rAF.
   */
  function initScrollEffects() {
    var header = document.getElementById('site-header');
    var progressBar = document.getElementById('scroll-progress-bar');
    var ticking = false;

    function updateOnScroll() {
      ticking = false;
      var scrollTop = window.scrollY || window.pageYOffset || 0;

      if (header) {
        header.classList.toggle('is-scrolled', scrollTop > SCROLL_THRESHOLD);
      }

      if (progressBar) {
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
        progressBar.style.transform = 'scaleX(' + ratio + ')';
      }
    }

    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateOnScroll);
      }
    }

    updateOnScroll();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
  }

  /**
   * Initialize mobile navigation overlay with focus management and Escape/resize closing.
   */
  function initMobileMenu() {
    var openBtn = document.getElementById('menu-toggle');
    var closeBtn = document.getElementById('menu-close');
    var overlay = document.getElementById('mobile-menu');

    if (!openBtn || !overlay) {
      return;
    }

    var overlayLinks = overlay.querySelectorAll('a[href^="#"]');
    var desktopMq = window.matchMedia(DESKTOP_BREAKPOINT);
    var isOpen = false;

    function getFocusableInOverlay() {
      return overlay.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
    }

    function openMenu() {
      if (isOpen) {
        return;
      }
      isOpen = true;
      overlay.hidden = false;
      openBtn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('menu-open');

      var focusTarget = closeBtn || overlayLinks[0];
      if (focusTarget) {
        focusTarget.focus();
      }
    }

    function closeMenu(restoreFocus) {
      if (!isOpen) {
        return;
      }
      isOpen = false;
      overlay.hidden = true;
      openBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');

      if (restoreFocus) {
        openBtn.focus();
      }
    }

    openBtn.addEventListener('click', openMenu);

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        closeMenu(true);
      });
    }

    overlayLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        closeMenu(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (!isOpen) {
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu(true);
        return;
      }

      if (event.key === 'Tab') {
        var focusable = getFocusableInOverlay();
        if (!focusable.length) {
          return;
        }
        var first = focusable[0];
        var last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    function handleBreakpointChange(event) {
      if (event.matches && isOpen) {
        closeMenu(false);
      }
    }

    if (typeof desktopMq.addEventListener === 'function') {
      desktopMq.addEventListener('change', handleBreakpointChange);
    } else if (typeof desktopMq.addListener === 'function') {
      desktopMq.addListener(handleBreakpointChange);
    }
  }

  /**
   * Highlight the active navigation link via IntersectionObserver.
   */
  function initActiveNavObserver() {
    var navLinks = document.querySelectorAll('.site-nav-link');
    if (!navLinks.length || typeof IntersectionObserver === 'undefined') {
      return;
    }

    var linkMap = new Map();
    var sections = [];

    navLinks.forEach(function (link) {
      var href = link.getAttribute('href');
      if (href && href.charAt(0) === '#') {
        var section = document.getElementById(href.slice(1));
        if (section) {
          linkMap.set(section.id, link);
          sections.push(section);
        }
      }
    });

    function setActiveLink(sectionId) {
      navLinks.forEach(function (link) {
        link.classList.remove('is-active');
      });
      var match = linkMap.get(sectionId);
      if (match) {
        match.classList.add('is-active');
      }
    }

    var homeSection = document.getElementById('home');
    if (homeSection) {
      sections.unshift(homeSection);
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveLink(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-45% 0px -50% 0px',
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });

    // Ensure the final section highlights when scrolled to the bottom on tall viewports.
    window.addEventListener(
      'scroll',
      function () {
        var atBottom =
          window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8;
        if (atBottom && linkMap.has('contact')) {
          setActiveLink('contact');
        }
      },
      { passive: true }
    );
  }

  /**
   * Run the one-time hero entrance animation if motion is allowed.
   */
  function initHeroSequence() {
    var hero = document.getElementById('home');
    if (!hero) {
      return;
    }

    var prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      hero.classList.add('is-loaded');
      return;
    }

    document.documentElement.classList.add('js');
    // Force layout before triggering transitions so initial state applies cleanly.
    void hero.offsetWidth;

    window.requestAnimationFrame(function () {
      hero.classList.add('is-loaded');
    });
  }

  /**
   * Link the skills request-path diagram nodes to the skills ledger pills.
   */
  function initSkillsDiagram() {
    var pathList = document.getElementById('request-path');
    var ledger = document.getElementById('skills-ledger');

    if (!pathList || !ledger) {
      return;
    }

    var nodes = pathList.querySelectorAll('.path-node[data-layer]');
    var layeredPills = ledger.querySelectorAll('.skill-pill[data-layer]');
    var activeTouchLayer = null;
    var lastPointerType = '';

    function applyHighlight(activeLayer) {
      nodes.forEach(function (node) {
        node.classList.toggle('is-active', Boolean(activeLayer && node.getAttribute('data-layer') === activeLayer));
      });

      layeredPills.forEach(function (pill) {
        var pillLayer = pill.getAttribute('data-layer');
        if (!activeLayer) {
          pill.classList.remove('is-lit', 'is-dim');
        } else if (pillLayer === activeLayer) {
          pill.classList.add('is-lit');
          pill.classList.remove('is-dim');
        } else {
          pill.classList.remove('is-lit');
          pill.classList.add('is-dim');
        }
      });
    }

    function getNode(target) {
      return target && target.closest ? target.closest('.path-node[data-layer]') : null;
    }

    pathList.addEventListener('pointerdown', function (event) {
      lastPointerType = event.pointerType || '';
    });

    pathList.addEventListener('pointerover', function (event) {
      if (event.pointerType === 'touch') {
        return;
      }
      var node = getNode(event.target);
      if (node) {
        applyHighlight(node.getAttribute('data-layer'));
      }
    });

    pathList.addEventListener('pointerout', function (event) {
      if (event.pointerType === 'touch') {
        return;
      }
      var node = getNode(event.target);
      var related = getNode(event.relatedTarget);
      if (!node || node === related) {
        return;
      }

      var focusedNode = getNode(document.activeElement);
      if (focusedNode) {
        applyHighlight(focusedNode.getAttribute('data-layer'));
      } else {
        applyHighlight(activeTouchLayer);
      }
    });

    pathList.addEventListener('focusin', function (event) {
      if (lastPointerType === 'touch') {
        return;
      }
      var node = getNode(event.target);
      if (node) {
        applyHighlight(node.getAttribute('data-layer'));
      }
    });

    pathList.addEventListener('focusout', function (event) {
      if (lastPointerType === 'touch') {
        return;
      }
      var related = getNode(event.relatedTarget);
      if (related) {
        return;
      }
      applyHighlight(activeTouchLayer);
    });

    pathList.addEventListener('click', function (event) {
      if (lastPointerType !== 'touch') {
        return;
      }
      var node = getNode(event.target);
      if (!node) {
        return;
      }
      var layer = node.getAttribute('data-layer');
      activeTouchLayer = activeTouchLayer === layer ? null : layer;
      applyHighlight(activeTouchLayer);
      lastPointerType = '';
    });
  }

  /**
   * Initialize the shared certificate/offer-letter viewer dialog without scrolling.
   */
  function initCertViewer() {
    var experienceSection = document.getElementById('experience');
    var dialog = document.getElementById('cert-viewer');
    var imgEl = document.getElementById('cert-viewer-img');
    var errorEl = document.getElementById('cert-viewer-error');
    var captionEl = document.getElementById('cert-viewer-caption');
    var closeBtn = document.getElementById('cert-viewer-close');

    if (!experienceSection || !dialog || !imgEl || !errorEl || !captionEl || typeof dialog.showModal !== 'function') {
      return;
    }

    var lastOpener = null;

    function openThumb(thumb) {
      var src = thumb.getAttribute('data-cert-src') || '';
      var company = thumb.getAttribute('data-cert-company') || '';
      var role = thumb.getAttribute('data-cert-role') || '';
      var customAlt = thumb.getAttribute('data-cert-alt') || '';

      captionEl.textContent = company && role ? company + ', ' + role : company || role;
      errorEl.hidden = true;
      imgEl.hidden = false;
      imgEl.alt = customAlt || (company ? 'Internship certificate from ' + company : 'Internship certificate');
      imgEl.src = src;

      lastOpener = thumb;
      document.documentElement.classList.add('dialog-open');
      document.body.classList.add('dialog-open');
      dialog.showModal();
    }

    imgEl.addEventListener('error', function () {
      if (dialog.open) {
        imgEl.hidden = true;
        errorEl.hidden = false;
      }
    });

    experienceSection.addEventListener('click', function (event) {
      var thumb = event.target && event.target.closest ? event.target.closest('.cert-thumb[data-cert-src]') : null;
      if (!thumb) {
        return;
      }
      openThumb(thumb);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        dialog.close();
      });
    }

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    dialog.addEventListener('close', function () {
      document.documentElement.classList.remove('dialog-open');
      document.body.classList.remove('dialog-open');
      imgEl.removeAttribute('src');
      imgEl.hidden = false;
      errorEl.hidden = true;

      if (lastOpener && typeof lastOpener.focus === 'function') {
        lastOpener.focus({ preventScroll: true });
      }
      lastOpener = null;
    });
  }

  /**
   * Handle broken or missing project screenshots using capture-phase delegation.
   */
  function initProjectScreenshots() {
    var projectsSection = document.getElementById('projects');
    if (!projectsSection) {
      return;
    }

    function showFallback(img) {
      img.hidden = true;
      var screen = img.parentElement;
      if (screen) {
        var fallback = screen.querySelector('.project-screenshot-error');
        if (fallback) {
          fallback.hidden = false;
        }
      }
    }

    projectsSection.addEventListener(
      'error',
      function (event) {
        var target = event.target;
        if (!target || !target.classList || !target.classList.contains('project-screenshot')) {
          return;
        }
        showFallback(target);
      },
      true
    );

    var screenshots = projectsSection.querySelectorAll('.project-screenshot');
    screenshots.forEach(function (img) {
      if (img.complete && img.currentSrc && img.naturalWidth === 0) {
        showFallback(img);
      }
    });
  }

  /**
   * Handle the Copy email button with Clipboard API and Range selection fallback.
   */
  function initCopyEmail() {
    var contactSection = document.getElementById('contact');
    var emailEl = document.getElementById('contact-email');
    var statusEl = document.getElementById('copy-email-status');

    if (!contactSection || !emailEl || !statusEl) {
      return;
    }

    var resetTimer = null;

    function selectEmailRange() {
      try {
        var range = document.createRange();
        range.selectNodeContents(emailEl);
        var selection = window.getSelection();
        if (selection) {
          selection.removeAllRanges();
          selection.addRange(range);
        }
      } catch (e) {
        // Ignore selection errors in restricted environments.
      }
    }

    function setFeedback(btn, label, announcement, duration) {
      window.clearTimeout(resetTimer);
      btn.textContent = label;
      statusEl.textContent = announcement;
      resetTimer = window.setTimeout(function () {
        btn.textContent = 'Copy email';
        statusEl.textContent = '';
      }, duration);
    }

    contactSection.addEventListener('click', function (event) {
      var btn = event.target && event.target.closest ? event.target.closest('#copy-email-btn') : null;
      if (!btn) {
        return;
      }

      var emailText = emailEl.textContent.trim();

      function handleFallback() {
        selectEmailRange();
        setFeedback(btn, 'Press Ctrl+C to copy', 'Press Ctrl+C to copy', 3000);
      }

      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(emailText).then(
            function () {
              setFeedback(btn, 'Copied', 'Email copied', 2000);
            },
            handleFallback
          );
        } else {
          handleFallback();
        }
      } catch (e) {
        handleFallback();
      }
    });
  }

  /**
   * Auto-scroll multi-screen project frames with pause on hover/focus and dot controls.
   */
  function initProjectSlideshows() {
    var frames = document.querySelectorAll('[data-slideshow]');
    if (!frames.length) {
      return;
    }

    var prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    frames.forEach(function (frame) {
      var track = frame.querySelector('[data-slideshow-track]');
      var slides = frame.querySelectorAll('.project-slide');
      var labelEl = frame.querySelector('[data-slideshow-label]');
      var dots = frame.querySelectorAll('.project-slideshow-dot');

      if (!track || slides.length < 2) {
        return;
      }

      var currentIndex = 0;
      var isHovering = false;
      var isFocused = false;
      var timerId = null;
      var INTERVAL_MS = 2000;

      function goToSlide(index) {
        currentIndex = (index + slides.length) % slides.length;
        track.style.transform = 'translateX(-' + currentIndex * 100 + '%)';

        slides.forEach(function (slide, slideIndex) {
          slide.classList.toggle('is-active', slideIndex === currentIndex);
        });

        if (labelEl) {
          var nextLabel = slides[currentIndex].getAttribute('data-slide-label') || '';
          labelEl.textContent = nextLabel;
        }

        dots.forEach(function (dot, dotIndex) {
          var active = dotIndex === currentIndex;
          dot.classList.toggle('is-active', active);
          dot.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      }

      function stopTimer() {
        if (timerId !== null) {
          window.clearInterval(timerId);
          timerId = null;
        }
      }

      function startTimer() {
        if (prefersReduced || isHovering || isFocused || document.hidden) {
          return;
        }
        stopTimer();
        timerId = window.setInterval(function () {
          goToSlide(currentIndex + 1);
        }, INTERVAL_MS);
      }

      frame.addEventListener('click', function (event) {
        var dot = event.target && event.target.closest ? event.target.closest('.project-slideshow-dot') : null;
        if (!dot) {
          return;
        }
        var targetIndex = parseInt(dot.getAttribute('data-slide-index'), 10);
        if (!isNaN(targetIndex)) {
          goToSlide(targetIndex);
          startTimer();
        }
      });

      frame.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          goToSlide(currentIndex - 1);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          goToSlide(currentIndex + 1);
        }
      });

      frame.addEventListener('pointerenter', function (event) {
        if (event.pointerType !== 'touch') {
          isHovering = true;
          stopTimer();
        }
      });

      frame.addEventListener('pointerleave', function (event) {
        if (event.pointerType !== 'touch') {
          isHovering = false;
          startTimer();
        }
      });

      frame.addEventListener('focusin', function () {
        isFocused = true;
        stopTimer();
      });

      frame.addEventListener('focusout', function (event) {
        if (!frame.contains(event.relatedTarget)) {
          isFocused = false;
          startTimer();
        }
      });

      document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
          stopTimer();
        } else {
          startTimer();
        }
      });

      goToSlide(0);
      startTimer();
    });
  }

  /**
   * Initialize the developer-style bracket reticle and terminal caret cursor.
   */
  function initDeveloperCursor() {
    var cursorRoot = document.getElementById('dev-cursor');
    var reticle = document.getElementById('dev-cursor-reticle');
    var caret = document.getElementById('dev-cursor-caret');
    var tagEl = document.getElementById('dev-cursor-tag');

    if (!cursorRoot || !reticle || !caret || !tagEl || typeof window.matchMedia !== 'function') {
      return;
    }

    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) {
      return;
    }

    var targetX = 0;
    var targetY = 0;
    var reticleX = 0;
    var reticleY = 0;
    var hasMoved = false;
    var rafId = null;

    function getContextForTarget(target) {
      if (!target || !target.closest) {
        return { interactive: false, tag: '' };
      }

      if (target.closest('#copy-email-btn')) {
        return { interactive: true, tag: 'copy()' };
      }
      if (target.closest('a[download]')) {
        return { interactive: true, tag: 'get.pdf' };
      }
      if (target.closest('a[href^="mailto:"]')) {
        return { interactive: true, tag: 'mail()' };
      }
      if (target.closest('a[href^="tel:"]')) {
        return { interactive: true, tag: 'call()' };
      }
      if (target.closest('.cert-thumb')) {
        return { interactive: true, tag: 'view()' };
      }
      if (target.closest('.path-node')) {
        return { interactive: true, tag: 'trace()' };
      }
      if (target.closest('.project-frame, .project-slideshow-dot')) {
        return { interactive: true, tag: 'inspect()' };
      }
      if (target.closest('a[target="_blank"]')) {
        return { interactive: true, tag: 'open()' };
      }
      if (target.closest('a, button')) {
        return { interactive: true, tag: 'nav()' };
      }
      if (target.closest('.api-card')) {
        return { interactive: false, tag: '{json}' };
      }
      return { interactive: false, tag: '' };
    }

    function updateTagAndState(target) {
      var ctx = getContextForTarget(target);
      cursorRoot.classList.toggle('is-hover', ctx.interactive);
      if (ctx.tag) {
        if (tagEl.textContent !== ctx.tag) {
          tagEl.textContent = ctx.tag;
        }
        cursorRoot.classList.add('has-tag');
      } else {
        cursorRoot.classList.remove('has-tag');
      }
    }

    function renderFrame() {
      var reticleTargetX = targetX + 5;
      var reticleTargetY = targetY + 5;
      reticleX += (reticleTargetX - reticleX) * 0.22;
      reticleY += (reticleTargetY - reticleY) * 0.22;

      reticle.style.transform =
        'translate3d(' + reticleX + 'px, ' + reticleY + 'px, 0) translate(-50%, -50%)';
      tagEl.style.transform =
        'translate3d(' + (reticleX + 20) + 'px, ' + (reticleY + 20) + 'px, 0)';

      if (Math.abs(reticleTargetX - reticleX) > 0.2 || Math.abs(reticleTargetY - reticleY) > 0.2) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        reticleX = reticleTargetX;
        reticleY = reticleTargetY;
        reticle.style.transform =
          'translate3d(' + reticleX + 'px, ' + reticleY + 'px, 0) translate(-50%, -50%)';
        tagEl.style.transform =
          'translate3d(' + (reticleX + 20) + 'px, ' + (reticleY + 20) + 'px, 0)';
        rafId = null;
      }
    }

    function scheduleRender() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    }

    document.addEventListener(
      'pointermove',
      function (event) {
        if (event.pointerType === 'touch') {
          return;
        }

        targetX = event.clientX;
        targetY = event.clientY;
        caret.style.transform =
          'translate3d(' + targetX + 'px, ' + targetY + 'px, 0) translate(-2px, -1.5px)';

        if (!hasMoved) {
          hasMoved = true;
          reticleX = targetX + 5;
          reticleY = targetY + 5;
          document.documentElement.classList.add('has-custom-cursor');
        }

        cursorRoot.classList.add('is-visible');
        updateTagAndState(event.target);
        scheduleRender();
      },
      { passive: true }
    );

    document.addEventListener(
      'pointerdown',
      function (event) {
        if (event.pointerType !== 'touch') {
          cursorRoot.classList.add('is-down');
        }
      },
      { passive: true }
    );

    document.addEventListener(
      'pointerup',
      function () {
        cursorRoot.classList.remove('is-down');
      },
      { passive: true }
    );

    document.documentElement.addEventListener('mouseleave', function () {
      cursorRoot.classList.remove('is-visible', 'is-down');
    });
  }

  function init() {
    initHeroSequence();
    initScrollEffects();
    initMobileMenu();
    initActiveNavObserver();
    initSkillsDiagram();
    initCertViewer();
    initProjectScreenshots();
    initProjectSlideshows();
    initCopyEmail();
    initDeveloperCursor();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
