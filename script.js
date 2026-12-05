
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click',e=>{
    if(document.body.classList.contains('portfolio-pilot')) return;
    const el=document.querySelector(a.getAttribute('href'));
    if(el){e.preventDefault();el.scrollIntoView({behavior:'smooth'})}
  });
});


const autoplayVideos = document.querySelectorAll('video[data-autoplay]');
if (autoplayVideos.length && 'IntersectionObserver' in window) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const playbackObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const video = entry.target;
      if (entry.isIntersecting && entry.intersectionRatio >= 0.5 && !reducedMotion.matches) {
        video.muted = true;
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }
  }, { threshold: 0.5 });

  function updateAutoplay() {
    playbackObserver.disconnect();
    for (const video of autoplayVideos) {
      if (reducedMotion.matches) {
        video.pause();
      } else {
        playbackObserver.observe(video);
      }
    }
  }

  reducedMotion.addEventListener('change', updateAutoplay);
  updateAutoplay();
}

const portfolioPilot = document.body.classList.contains('portfolio-pilot');
const heroVideo = document.querySelector('[data-hero-video]');
if (heroVideo) {
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionButton = document.querySelector('.hero-motion-button');
  let userPaused = false;

  function updateHeroVideo() {
    motionButton.hidden = motionPreference.matches;
    if (motionPreference.matches || userPaused || document.hidden) {
      heroVideo.pause();
      if (motionPreference.matches) heroVideo.classList.remove('is-playing');
      return;
    }
    if (!heroVideo.hasAttribute('src')) heroVideo.src = heroVideo.dataset.heroVideo;
    heroVideo.play().catch(() => {
      if (heroVideo.paused) {
        heroVideo.classList.remove('is-playing');
        motionButton.textContent = 'Play video';
      }
    });
  }

  heroVideo.addEventListener('playing', () => {
    if (motionPreference.matches || userPaused || document.hidden) {
      heroVideo.pause();
      return;
    }
    heroVideo.classList.add('is-playing');
    motionButton.textContent = 'Pause video';
  });
  heroVideo.addEventListener('pause', () => { motionButton.textContent = 'Play video'; });
  heroVideo.addEventListener('error', () => { heroVideo.classList.remove('is-playing'); });
  motionButton.addEventListener('click', () => {
    userPaused = !heroVideo.paused;
    updateHeroVideo();
  });
  motionPreference.addEventListener('change', updateHeroVideo);
  document.addEventListener('visibilitychange', updateHeroVideo);
  updateHeroVideo();
}

const projectPreviews = document.querySelectorAll('[data-project-preview]');
if (projectPreviews.length) {
  const previewPreference = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  let activePreview;
  let previewRequest = 0;

  function stopProjectPreview() {
    if (!activePreview) return;
    previewRequest++;
    activePreview.pause();
    activePreview.classList.remove('is-playing');
    if (activePreview.readyState) activePreview.currentTime = 0;
    activePreview = undefined;
  }

  const previewObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting && activePreview && entry.target.contains(activePreview)) stopProjectPreview();
        }
      })
    : null;

  projectPreviews.forEach(video => {
    const card = video.closest('.feature-card');
    previewObserver?.observe(card);
    card.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch' || !previewPreference.matches || document.hidden) return;
      stopProjectPreview();
      activePreview = video;
      const request = ++previewRequest;
      if (!video.hasAttribute('src')) video.src = video.dataset.projectPreview;
      video.play().catch(() => {
        if (request === previewRequest) stopProjectPreview();
      });
    });
    card.addEventListener('pointerleave', () => {
      if (activePreview === video) stopProjectPreview();
    });
    video.addEventListener('playing', () => {
      if (activePreview === video && previewPreference.matches && !document.hidden) {
        video.classList.add('is-playing');
      } else {
        video.pause();
      }
    });
  });
  previewPreference.addEventListener('change', stopProjectPreview);
  document.addEventListener('visibilitychange', stopProjectPreview);
}

const imagePreviewLinks = document.querySelectorAll('.image-preview-link');
const imagePreview = document.createElement('dialog');
if (imagePreviewLinks.length && typeof imagePreview.showModal === 'function') {
  imagePreview.className = 'image-preview-dialog';
  const closeMarkup = '<button type="button" class="image-preview-close" aria-label="Close image preview" autofocus></button>';
  if (portfolioPilot) {
    imagePreview.classList.add('image-preview-inspector');
    imagePreview.setAttribute('aria-labelledby', 'image-inspector-title');
    imagePreview.innerHTML = `
      <div class="image-inspector-toolbar">
        <h2 id="image-inspector-title">Image preview</h2>
        <div class="image-inspector-controls" role="group" aria-label="Image size">
          <button type="button" data-image-mode="fit" aria-pressed="true">Fit</button>
          <button type="button" data-image-mode="actual" aria-pressed="false" aria-label="100%, original size">100%</button>
        </div>
        ${closeMarkup}
      </div>
      <div class="image-inspector-stage" role="region" aria-label="Image inspection area" tabindex="-1">
        <img class="image-preview-image" alt="">
      </div>`;
  } else {
    imagePreview.setAttribute('aria-label', 'Image preview');
    imagePreview.innerHTML = closeMarkup + '<img class="image-preview-image" alt="">';
  }
  document.body.append(imagePreview);

  const previewImage = imagePreview.querySelector('.image-preview-image');
  const closePreview = imagePreview.querySelector('.image-preview-close');
  const inspectorTitle = imagePreview.querySelector('#image-inspector-title');
  const inspectionArea = imagePreview.querySelector('.image-inspector-stage');
  const modeButtons = imagePreview.querySelectorAll('[data-image-mode]');
  let previewTrigger;
  let pressedBackdrop = false;

  function setImageMode(mode) {
    imagePreview.dataset.mode = mode;
    inspectionArea.tabIndex = mode === 'actual' ? 0 : -1;
    inspectionArea.scrollTo(0, 0);
    modeButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.imageMode === mode));
    });
  }

  modeButtons.forEach(button => {
    button.addEventListener('click', () => setImageMode(button.dataset.imageMode));
  });
  imagePreviewLinks.forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const thumbnail = link.querySelector('img');
      previewImage.alt = thumbnail.alt;
      previewImage.src = link.href;
      if (inspectorTitle) {
        inspectorTitle.textContent = link.dataset.previewTitle || 'Image preview';
        setImageMode('fit');
      }
      previewTrigger = link;
      imagePreview.showModal();
    });
  });

  closePreview.addEventListener('click', () => imagePreview.close());
  imagePreview.addEventListener('pointerdown', event => {
    pressedBackdrop = event.target === imagePreview;
  });
  imagePreview.addEventListener('click', event => {
    if (pressedBackdrop && event.target === imagePreview) imagePreview.close();
    pressedBackdrop = false;
  });
  imagePreview.addEventListener('close', () => previewTrigger?.focus({preventScroll: true}));
  if (portfolioPilot) {
    imagePreview.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const stops = [...modeButtons, closePreview];
      if (inspectionArea.tabIndex === 0) stops.push(inspectionArea);
      const first = stops[0];
      const last = stops.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }
}

function initializeCaseNavigation(caseNavigation) {
  const caseContent = caseNavigation.parentElement;
  const marker = caseContent.querySelector('.case-section-marker');
  const siteNavigation = document.querySelector('.nav');
  const row = caseNavigation.querySelector('ul');
  const readingOffset = parseFloat(getComputedStyle(caseNavigation).getPropertyValue('--case-reading-offset')) || 14;
  const destinations = [...row.querySelectorAll('a')].map(link => ({
    link,
    section: document.getElementById(link.hash.slice(1))
  })).filter(({section}) => section);
  if (!destinations.length) return;

  let activeLink;
  let scheduled = false;
  row.querySelectorAll('[aria-current]').forEach(link => link.removeAttribute('aria-current'));

  function horizontalScroll() {
    const maximum = Math.max(0, row.scrollWidth - row.clientWidth);
    // Safari can report offsets outside the scroll range during elastic touch scrolling.
    return {maximum, left: Math.min(maximum, Math.max(0, row.scrollLeft))};
  }

  function updateOverflowHint() {
    const {maximum, left} = horizontalScroll();
    caseNavigation.toggleAttribute('data-offscreen-left', left > 1);
    caseNavigation.toggleAttribute('data-offscreen-right', maximum - left > 1);
  }

  function revealLink(link) {
    const {maximum, left} = horizontalScroll();
    const rowBounds = row.getBoundingClientRect();
    const linkBounds = link.getBoundingClientRect();
    const gutter = 4;
    let destination = left;
    if (linkBounds.left < rowBounds.left + gutter) {
      destination += linkBounds.left - rowBounds.left - gutter;
    } else if (linkBounds.right > rowBounds.right - gutter) {
      destination += linkBounds.right - rowBounds.right + gutter;
    }
    row.scrollLeft = Math.max(0, Math.min(maximum, destination));
    updateOverflowHint();
  }

  function updateCaseNavigation() {
    scheduled = false;
    const siteBottom = siteNavigation.getBoundingClientRect().bottom;
    const readingLine = siteBottom + caseNavigation.offsetHeight + readingOffset;
    const markerTop = marker.getBoundingClientRect().top;
    const started = markerTop <= siteBottom + 1;
    const caseBottom = caseContent.getBoundingClientRect().bottom;
    // The footer may be shorter than the available scroll distance.
    const atPageEnd = document.documentElement.scrollHeight - window.innerHeight - window.scrollY <= 2;
    const released = started && atPageEnd;

    caseNavigation.classList.toggle('is-near-site-nav', markerTop < siteBottom + 24);
    caseNavigation.classList.toggle('is-released', released);
    caseNavigation.classList.toggle('is-stuck', started && !released && caseBottom > siteBottom);

    // The last section start above the reading line wins in either scroll direction.
    let current;
    if (markerTop <= readingLine && caseBottom > siteBottom) {
      current = destinations[0].link;
      for (const {link, section} of destinations) {
        if (section.getBoundingClientRect().top > readingLine) break;
        current = link;
      }
    }
    if (current !== activeLink) {
      activeLink?.removeAttribute('aria-current');
      activeLink = current;
      if (activeLink) {
        activeLink.setAttribute('aria-current', 'location');
        revealLink(activeLink);
      }
    }
    updateOverflowHint();
  }

  function scheduleCaseNavigation() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateCaseNavigation);
  }

  function handleResize() {
    if (activeLink) revealLink(activeLink);
    scheduleCaseNavigation();
  }

  row.addEventListener('scroll', updateOverflowHint, {passive: true});
  window.addEventListener('scroll', scheduleCaseNavigation, {passive: true});
  window.addEventListener('resize', handleResize);
  window.visualViewport?.addEventListener('resize', handleResize);
  if ('ResizeObserver' in window) new ResizeObserver(handleResize).observe(row);
  window.addEventListener('hashchange', scheduleCaseNavigation);
  window.addEventListener('pageshow', scheduleCaseNavigation);
  scheduleCaseNavigation();
}

document.querySelectorAll('.portfolio-pilot .case-section-nav').forEach(initializeCaseNavigation);
