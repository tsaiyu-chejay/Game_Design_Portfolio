
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click',e=>{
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

const hoopImagePreview = document.querySelector('#hoop-placement-tools .hoop-image-preview');
if (hoopImagePreview && typeof hoopImagePreview.showModal === 'function') {
  const previewImage = hoopImagePreview.querySelector('.hoop-preview-image');
  const closePreview = hoopImagePreview.querySelector('.hoop-preview-close');

  document.querySelectorAll('#hoop-placement-tools .hoop-image-link').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const thumbnail = link.querySelector('img');
      previewImage.alt = thumbnail.alt;
      previewImage.width = thumbnail.naturalWidth || Number(thumbnail.getAttribute('width'));
      previewImage.height = thumbnail.naturalHeight || Number(thumbnail.getAttribute('height'));
      previewImage.src = link.href;
      hoopImagePreview.showModal();
    });
  });

  closePreview.addEventListener('click', () => hoopImagePreview.close());
  hoopImagePreview.addEventListener('click', event => {
    if (event.target === hoopImagePreview) hoopImagePreview.close();
  });
}
