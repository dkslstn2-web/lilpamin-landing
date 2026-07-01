// JavaScript for Lilpamin Studio Landing Page

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Countdown Timer (Counts down to midnight of the current day)
  initCountdownTimer();

  // 2. Initialize Video Hover Playback & Modal Viewer
  initVideoControllers();

  // 3. Initialize FAQ Accordion Toggles
  initFaqAccordion();

  // 4. Initialize Floating Scroll Banner & Kakao FAB Adjuster
  initFloatingScrollBanner();
});

/**
 * Countdown Timer Logic (resets to midnight daily)
 */
function initCountdownTimer() {
  const timerValues = document.querySelectorAll('.timer-value');
  const floatingTimer = document.querySelector('.floating-timer');

  function updateTimer() {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    const diff = midnight - now; // Difference in milliseconds

    if (diff <= 0) {
      // Reset if it somehow reaches 0
      timerValues.forEach(el => el.textContent = '00');
      if (floatingTimer) floatingTimer.textContent = '종료 임두';
      return;
    }

    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    // Format with leading zeroes
    const formattedDays = '00';
    const formattedHours = String(hours).padStart(2, '0');
    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(seconds).padStart(2, '0');

    // Update hero timer blocks
    const dVal = document.getElementById('timer-d');
    const hVal = document.getElementById('timer-h');
    const mVal = document.getElementById('timer-m');
    const sVal = document.getElementById('timer-s');

    if (dVal) dVal.textContent = formattedDays;
    if (hVal) hVal.textContent = formattedHours;
    if (mVal) mVal.textContent = formattedMinutes;
    if (sVal) sVal.textContent = formattedSeconds;

    // Update bottom floating banner timer text
    if (floatingTimer) {
      floatingTimer.textContent = `종료까지 0일 ${formattedHours}:${formattedMinutes}:${formattedSeconds}`;
    }
  }

  // Initial call and run interval every second
  updateTimer();
  setInterval(updateTimer, 1000);
}

function initVideoControllers() {
  const videoCards = document.querySelectorAll('.video-card');
  const modal = document.getElementById('video-modal');
  const modalVideo = document.getElementById('modal-video');
  const modalClose = document.getElementById('modal-close');

  // Viewport-based automated playback & decoder release using IntersectionObserver
  // We use rootMargin to start preloading slightly before the card enters the screen for a seamless loop.
  const videoObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const video = entry.target;
      const dataSrc = video.getAttribute('data-src');

      if (entry.isIntersecting) {
        // Only load src when the video is near or in the viewport
        if (!video.src || video.src === '' || video.src === window.location.href) {
          video.src = dataSrc;
          video.load();
        }
        video.play().catch(err => {
          console.log("Viewport observer autoplay blocked:", err.message);
        });
      } else {
        // Pause and completely empty the src attribute when out of view.
        // Calling load() is required to force Safari to release the hardware decoder resources immediately.
        video.pause();
        if (video.src && video.src !== '' && video.src !== window.location.href) {
          video.src = '';
          try {
            video.load();
          } catch(e) {
            // Ignore error from empty src
          }
        }
      }
    });
  }, {
    root: null,
    rootMargin: '0px 150px 0px 150px', // Preload 150px before entering, unload 150px after leaving
    threshold: 0.01
  });

  // Initialize and observe marquee videos
  document.querySelectorAll('.video-card video').forEach(video => {
    videoObserver.observe(video);
    
    // Seek past the first frame to avoid starting with a black screen
    video.addEventListener('loadedmetadata', () => {
      if (video.currentTime === 0) {
        video.currentTime = 0.5;
      }
    });

    video.addEventListener('suspend', () => {
      if (video.currentTime === 0) {
        video.currentTime = 0.5;
      }
    });
  });

  // Fallback: Force play on document touch to bypass any Safari autoplay blocks
  const forcePlay = () => {
    document.querySelectorAll('.video-card video').forEach(video => {
      if (video.src && video.src !== '' && video.paused) {
        video.play().catch(() => {});
      }
    });
    document.removeEventListener('touchstart', forcePlay);
    document.removeEventListener('click', forcePlay);
  };
  document.addEventListener('touchstart', forcePlay);
  document.addEventListener('click', forcePlay);

  // Open Modal on click
  videoCards.forEach(card => {
    card.addEventListener('click', () => {
      const videoSrc = card.getAttribute('data-video');
      if (videoSrc && modal && modalVideo) {
        modalVideo.src = videoSrc;
        modalVideo.load();
        modalVideo.muted = false; // Allow sound in modal
        modal.classList.add('active');
        modalVideo.play().catch(err => {
          console.log("Modal video play failed:", err.message);
        });
      }
    });
  });

  // Close Modal triggers
  if (modalClose && modal && modalVideo) {
    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });
  }

  function closeModal() {
    if (modal && modalVideo) {
      modalVideo.pause();
      modalVideo.src = '';
      modal.classList.remove('active');
    }
  }
}

/**
 * Toggles Accordion collapse/expand states for FAQ
 */
function initFaqAccordion() {
  const faqQuestions = document.querySelectorAll('.faq-question');

  faqQuestions.forEach(question => {
    question.addEventListener('click', () => {
      const item = question.parentElement;
      const answer = item.querySelector('.faq-answer');
      const isActive = item.classList.contains('active');

      // Close all other FAQ items first for accordion effect
      document.querySelectorAll('.faq-item').forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
          otherItem.querySelector('.faq-answer').style.maxHeight = null;
        }
      });

      // Toggle active class on current item
      if (!isActive) {
        item.classList.add('active');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      } else {
        item.classList.remove('active');
        answer.style.maxHeight = null;
      }
    });
  });
}

/**
 * Handles Scroll event to reveal floating bottom CTA banner and adjust Kakao FAB height
 */
function initFloatingScrollBanner() {
  const floatingBanner = document.getElementById('floating-banner');
  const kakaoFab = document.getElementById('kakao-fab');

  window.addEventListener('scroll', () => {
    // Show banner after scrolling past 500px
    if (window.scrollY > 500) {
      if (floatingBanner && floatingBanner.style.display !== 'block') {
        floatingBanner.style.display = 'block';
        // Adjust FAB height so it sits nicely above the floating banner
        if (kakaoFab) {
          kakaoFab.style.bottom = '96px';
        }
      }
    } else {
      if (floatingBanner && floatingBanner.style.display !== 'none') {
        floatingBanner.style.display = 'none';
        // Reset FAB height when banner is hidden
        if (kakaoFab) {
          kakaoFab.style.bottom = '24px';
        }
      }
    }
  });
}
