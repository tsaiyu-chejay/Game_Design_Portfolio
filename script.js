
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

const imagePreviewLinks = document.querySelectorAll('.image-preview-link');
const imagePreview = document.createElement('dialog');
if (imagePreviewLinks.length && typeof imagePreview.showModal === 'function') {
  imagePreview.className = 'image-preview-dialog';
  imagePreview.setAttribute('aria-label', 'Image preview');
  imagePreview.innerHTML = `
    <button type="button" class="image-preview-close" aria-label="Close image preview" autofocus>×</button>
    <img class="image-preview-image" alt="">
  `;
  document.body.append(imagePreview);

  const previewImage = imagePreview.querySelector('.image-preview-image');
  const closePreview = imagePreview.querySelector('.image-preview-close');

  imagePreviewLinks.forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const thumbnail = link.querySelector('img');
      previewImage.alt = thumbnail.alt;
      previewImage.src = link.href;
      imagePreview.showModal();
    });
  });

  closePreview.addEventListener('click', () => imagePreview.close());
  imagePreview.addEventListener('click', event => {
    if (event.target === imagePreview) imagePreview.close();
  });
}
