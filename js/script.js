/* ==========================================================================
   Interações do presente digital
   Tailwind-only: todos os estados visuais são alternados por classes utilitárias.
   ========================================================================== */

const giftScreen = document.querySelector("#giftScreen");
const openGiftButton = document.querySelector("#openGiftButton");
const siteContent = document.querySelector("#siteContent");
const musicPlayer = document.querySelector("#musicPlayer");
const collapsePlayerButton = document.querySelector("#collapsePlayerButton");
const expandPlayerButton = document.querySelector("#expandPlayerButton");
const openSecretGalleryButton = document.querySelector("#openSecretGalleryButton");
const closeSecretGalleryButton = document.querySelector("#closeSecretGalleryButton");
const secretGallery = document.querySelector("#secretGallery");
const loveSong = document.querySelector("#loveSong");
const playPauseButton = document.querySelector("#playPauseButton");
const playPauseIcon = document.querySelector("#playPauseIcon");
const rewindButton = document.querySelector("#rewindButton");
const forwardButton = document.querySelector("#forwardButton");
const playerSeek = document.querySelector("#playerSeek");
const progressFill = document.querySelector("#progressFill");
const currentTimeLabel = document.querySelector("#currentTime");
const durationTimeLabel = document.querySelector("#durationTime");
const heartsLayer = document.querySelector("#heartsLayer");

const carouselTrack = document.querySelector(".memory-card")?.parentElement;
const slides = Array.from(document.querySelectorAll(".memory-card"));
const prevSlideButton = document.querySelector("#prevSlide");
const nextSlideButton = document.querySelector("#nextSlide");
const carouselDots = document.querySelector("#carouselDots");

const slideActiveClasses = ["opacity-100", "translate-x-0", "scale-100", "pointer-events-auto"];
const slideInactiveClasses = ["opacity-0", "translate-x-6", "scale-95", "pointer-events-none"];
const revealHiddenClasses = ["opacity-0", "translate-y-6"];
const revealVisibleClasses = ["opacity-100", "translate-y-0"];
const playerVisibleClasses = ["opacity-100", "translate-y-0", "scale-100", "pointer-events-auto"];
const playerHiddenClasses = ["opacity-0", "-translate-y-3", "scale-95", "pointer-events-none"];
const compactPlayerVisibleClasses = ["opacity-100", "scale-100", "pointer-events-auto"];
const compactPlayerHiddenClasses = ["opacity-0", "scale-75", "pointer-events-none"];
const secretGalleryVisibleClasses = ["opacity-100", "pointer-events-auto"];
const secretGalleryHiddenClasses = ["opacity-0", "pointer-events-none"];
const playIconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" role="img"><path d="M8 5.14v13.72c0 .78.86 1.26 1.53.84l10.66-6.86a1 1 0 0 0 0-1.68L9.53 4.3C8.86 3.88 8 4.36 8 5.14Z"></path></svg>';
const pauseIconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" role="img"><rect x="6" y="5" width="4" height="14" rx="1"></rect><rect x="14" y="5" width="4" height="14" rx="1"></rect></svg>';
const dotBaseClasses = [
  "h-2.5",
  "rounded-full",
  "border",
  "border-primary/10",
  "transition-all",
  "duration-300",
  "focus-visible:outline-none",
  "focus-visible:ring-2",
  "focus-visible:ring-ring",
  "focus-visible:ring-offset-2",
  "focus-visible:ring-offset-background"
];
const dotActiveClasses = ["w-8", "bg-primary"];
const dotInactiveClasses = ["w-2.5", "bg-rose-300/50"];

let currentSlide = 0;
let heartIntervalId = null;
let touchStartX = 0;
let touchEndX = 0;

async function playMusic() {
  if (!loveSong) return;

  try {
    await loveSong.play();
    updatePlayerState();
  } catch (error) {
    updatePlayerState();
    console.info("A música não iniciou automaticamente. Use o player no topo para dar play.", error);
  }
}

function toggleMusic() {
  if (!loveSong) return;

  if (loveSong.paused) {
    playMusic();
  } else {
    loveSong.pause();
    updatePlayerState();
  }
}

function updatePlayerState() {
  if (!loveSong || !playPauseButton || !playPauseIcon) return;

  const isPlaying = !loveSong.paused;

  playPauseButton.setAttribute("aria-label", isPlaying ? "Pausar música" : "Tocar música");
  playPauseIcon.innerHTML = isPlaying ? pauseIconSvg : playIconSvg;
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, "0");

  return `${minutes}:${remainingSeconds}`;
}

function updatePlayerProgress() {
  if (!loveSong || !playerSeek || !progressFill || !currentTimeLabel || !durationTimeLabel) return;

  const duration = loveSong.duration || 0;
  const progress = duration ? (loveSong.currentTime / duration) * 100 : 0;

  playerSeek.value = String(progress);
  progressFill.style.width = `${progress}%`;
  currentTimeLabel.textContent = formatTime(loveSong.currentTime);
  durationTimeLabel.textContent = formatTime(duration);
}

function seekMusic() {
  if (!loveSong || !playerSeek || !loveSong.duration) return;

  loveSong.currentTime = (Number(playerSeek.value) / 100) * loveSong.duration;
  updatePlayerProgress();
}

function skipMusic(seconds) {
  if (!loveSong) return;

  loveSong.currentTime = Math.min(
    Math.max(loveSong.currentTime + seconds, 0),
    loveSong.duration || loveSong.currentTime
  );
}

function collapsePlayer() {
  musicPlayer?.classList.remove(...playerVisibleClasses);
  musicPlayer?.classList.add(...playerHiddenClasses);

  expandPlayerButton?.classList.remove(...compactPlayerHiddenClasses);
  expandPlayerButton?.classList.add(...compactPlayerVisibleClasses);

  collapsePlayerButton?.setAttribute("aria-expanded", "false");
  expandPlayerButton?.setAttribute("aria-expanded", "false");
}

function expandPlayer() {
  musicPlayer?.classList.remove(...playerHiddenClasses);
  musicPlayer?.classList.add(...playerVisibleClasses);

  expandPlayerButton?.classList.remove(...compactPlayerVisibleClasses);
  expandPlayerButton?.classList.add(...compactPlayerHiddenClasses);

  collapsePlayerButton?.setAttribute("aria-expanded", "true");
  expandPlayerButton?.setAttribute("aria-expanded", "true");
}

function openSecretGallery() {
  secretGallery?.classList.remove(...secretGalleryHiddenClasses);
  secretGallery?.classList.add(...secretGalleryVisibleClasses);
  document.body.classList.add("overflow-hidden");
}

function closeSecretGallery() {
  secretGallery?.classList.remove(...secretGalleryVisibleClasses);
  secretGallery?.classList.add(...secretGalleryHiddenClasses);
  document.body.classList.remove("overflow-hidden");
}

function setupSmoothAnchors() {
  const anchorLinks = Array.from(document.querySelectorAll('a[href^="#"]'));

  anchorLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      const targetElement = targetId ? document.querySelector(targetId) : null;

      if (!targetElement) return;

      event.preventDefault();

      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const fixedTopOffset = 104;
      const targetTop = targetElement.getBoundingClientRect().top + window.scrollY - fixedTopOffset;

      window.scrollTo({
        top: Math.max(targetTop, 0),
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
    });
  });
}

function openGift() {
  siteContent?.classList.remove("hidden");
  giftScreen?.classList.add("opacity-0", "invisible");

  playMusic();
  startHearts();

  window.setTimeout(() => {
    giftScreen?.remove();
    revealVisibleSections();
  }, 700);
}

function createCarouselDots() {
  if (!carouselDots || slides.length === 0) return;

  slides.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Mostrar foto ${index + 1}`);
    dot.classList.add(...dotBaseClasses, ...dotInactiveClasses);

    dot.addEventListener("click", () => {
      goToSlide(index);
    });

    carouselDots.appendChild(dot);
  });
}

function goToSlide(index) {
  if (slides.length === 0) return;

  currentSlide = (index + slides.length) % slides.length;

  slides.forEach((slide, slideIndex) => {
    const isActive = slideIndex === currentSlide;

    slide.classList.toggle("is-active", isActive);
    slide.classList.remove(...(isActive ? slideInactiveClasses : slideActiveClasses));
    slide.classList.add(...(isActive ? slideActiveClasses : slideInactiveClasses));
  });

  const dots = Array.from(carouselDots?.children ?? []);

  dots.forEach((dot, dotIndex) => {
    const isActive = dotIndex === currentSlide;

    dot.classList.remove(...(isActive ? dotInactiveClasses : dotActiveClasses));
    dot.classList.add(...(isActive ? dotActiveClasses : dotInactiveClasses));
  });
}

function nextSlide() {
  goToSlide(currentSlide + 1);
}

function prevSlide() {
  goToSlide(currentSlide - 1);
}

function setupSwipe() {
  if (!carouselTrack) return;

  carouselTrack.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0].screenX;
  }, { passive: true });

  carouselTrack.addEventListener("touchend", (event) => {
    touchEndX = event.changedTouches[0].screenX;
    handleSwipe();
  }, { passive: true });
}

function handleSwipe() {
  const swipeDistance = touchEndX - touchStartX;
  const minDistance = 45;

  if (Math.abs(swipeDistance) < minDistance) return;

  if (swipeDistance < 0) {
    nextSlide();
  } else {
    prevSlide();
  }
}

function setupImageFallbacks() {
  slides.forEach((slide) => {
    const image = slide.querySelector("img");
    const placeholder = slide.querySelector(".image-placeholder");

    if (!image || !placeholder) return;

    const showPlaceholder = () => {
      image.classList.add("hidden");
      placeholder.classList.remove("hidden");
      placeholder.classList.add("grid");
    };

    image.addEventListener("error", showPlaceholder);

    if (image.complete && image.naturalWidth === 0) {
      showPlaceholder();
    }
  });
}

function setupSecretImageFallbacks() {
  const secretPhotos = Array.from(document.querySelectorAll(".secret-photo"));

  secretPhotos.forEach((image) => {
    const card = image.closest("article");
    const placeholder = card?.querySelector(".secret-photo-placeholder");

    if (!placeholder) return;

    const showPlaceholder = () => {
      image.classList.add("hidden");
      placeholder.classList.remove("hidden");
      placeholder.classList.add("grid");
    };

    image.addEventListener("error", showPlaceholder);

    if (image.complete && image.naturalWidth === 0) {
      showPlaceholder();
    }
  });
}

function setupScrollReveal() {
  const revealElements = Array.from(document.querySelectorAll(".reveal"));

  if (!("IntersectionObserver" in window)) {
    revealElements.forEach(showRevealElement);
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      showRevealElement(entry.target);
      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.16,
    rootMargin: "0px 0px -60px 0px"
  });

  revealElements.forEach((element) => observer.observe(element));
}

function showRevealElement(element) {
  element.classList.remove(...revealHiddenClasses);
  element.classList.add(...revealVisibleClasses);
}

function revealVisibleSections() {
  document.querySelectorAll(".reveal").forEach((element) => {
    const rect = element.getBoundingClientRect();

    if (rect.top < window.innerHeight) {
      showRevealElement(element);
    }
  });
}

function createHeart() {
  if (!heartsLayer) return;

  const heart = document.createElement("span");
  const positions = ["left-[6%]", "left-[14%]", "left-[22%]", "left-[33%]", "left-[48%]", "left-[62%]", "left-[74%]", "left-[88%]"];
  const sizes = ["text-lg", "text-xl", "text-2xl"];
  const animations = [
    "animate-[heart-fall-left_8s_linear_forwards]",
    "animate-[heart-fall-right_9s_linear_forwards]",
    "animate-[heart-fall-soft_10s_linear_forwards]"
  ];

  heart.textContent = Math.random() > 0.45 ? "♡" : "♥";
  heart.classList.add(
    "pointer-events-none",
    "absolute",
    "-top-12",
    "select-none",
    "text-primary/25",
    positions[Math.floor(Math.random() * positions.length)],
    sizes[Math.floor(Math.random() * sizes.length)],
    animations[Math.floor(Math.random() * animations.length)]
  );

  heartsLayer.appendChild(heart);

  window.setTimeout(() => {
    heart.remove();
  }, 10000);
}

function startHearts() {
  if (heartIntervalId || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  createHeart();
  heartIntervalId = window.setInterval(createHeart, 950);
}

function setupCarousel() {
  createCarouselDots();
  goToSlide(0);

  prevSlideButton?.addEventListener("click", prevSlide);
  nextSlideButton?.addEventListener("click", nextSlide);

  document.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") prevSlide();
    if (event.key === "ArrowRight") nextSlide();
  });

  setupSwipe();
}

function setupCustomPlayer() {
  if (!loveSong) return;

  playPauseButton?.addEventListener("click", toggleMusic);
  collapsePlayerButton?.addEventListener("click", collapsePlayer);
  expandPlayerButton?.addEventListener("click", expandPlayer);
  rewindButton?.addEventListener("click", () => skipMusic(-10));
  forwardButton?.addEventListener("click", () => skipMusic(10));
  playerSeek?.addEventListener("input", seekMusic);

  loveSong.addEventListener("play", updatePlayerState);
  loveSong.addEventListener("pause", updatePlayerState);
  loveSong.addEventListener("loadedmetadata", updatePlayerProgress);
  loveSong.addEventListener("timeupdate", updatePlayerProgress);
  loveSong.addEventListener("ended", updatePlayerState);

  updatePlayerState();
  updatePlayerProgress();
}

function setupSecretGallery() {
  openSecretGalleryButton?.addEventListener("click", openSecretGallery);
  closeSecretGalleryButton?.addEventListener("click", closeSecretGallery);

  secretGallery?.addEventListener("click", (event) => {
    if (event.target === secretGallery) {
      closeSecretGallery();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeSecretGallery();
    }
  });
}

function init() {
  setupCarousel();
  setupImageFallbacks();
  setupSecretImageFallbacks();
  setupScrollReveal();
  setupCustomPlayer();
  setupSecretGallery();
  setupSmoothAnchors();

  openGiftButton?.addEventListener("click", openGift);
}

document.addEventListener("DOMContentLoaded", init);
