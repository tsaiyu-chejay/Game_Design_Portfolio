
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
