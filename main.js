const header = document.querySelector(".site-header");
const year = document.getElementById("year");

if (year) {
  year.textContent = String(new Date().getFullYear());
}

const onScroll = () => {
  if (!header) return;
  header.classList.toggle("is-scrolled", window.scrollY > 24);
};

onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

const rail = document.getElementById("how-rail");
const slides = Array.from(document.querySelectorAll(".how-slide"));
const steps = Array.from(document.querySelectorAll(".how-step"));
const dots = Array.from(document.querySelectorAll(".how-dot"));
const activeTitle = document.querySelector(".how-active-title");
const activeText = document.querySelector(".how-active-text");
let currentIndex = 0;
let syncing = false;

const stepCopy = steps.map((step) => {
  const strong = step.querySelector("strong");
  const span = step.querySelector(".how-text span");
  return {
    title: strong ? strong.textContent.trim() : "",
    copy: span ? span.textContent.trim() : "",
  };
});

const setActive = (index, options = {}) => {
  if (index < 0 || index >= slides.length) return;
  currentIndex = index;

  steps.forEach((step, i) => {
    step.classList.toggle("is-active", i === index);
  });
  dots.forEach((dot, i) => {
    dot.classList.toggle("is-active", i === index);
  });
  slides.forEach((slide, i) => {
    slide.classList.toggle("is-active", i === index);
  });

  if (activeTitle) activeTitle.textContent = stepCopy[index].title;
  if (activeText) activeText.textContent = stepCopy[index].copy;

  if (options.scrollChip && steps[index]) {
    steps[index].scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }
};

const goTo = (index) => {
  if (!rail || !slides[index]) return;
  syncing = true;
  setActive(index, { scrollChip: true });
  const left = slides[index].offsetLeft;
  rail.scrollTo({ left, behavior: "smooth" });
  window.setTimeout(() => {
    syncing = false;
  }, 450);
};

const nearestIndex = () => {
  if (!rail) return 0;
  const mid = rail.scrollLeft + rail.clientWidth / 2;
  let best = 0;
  let bestDist = Infinity;
  slides.forEach((slide, i) => {
    const center = slide.offsetLeft + slide.offsetWidth / 2;
    const dist = Math.abs(center - mid);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  });
  return best;
};

if (rail && slides.length) {
  let scrollTick = 0;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchLocked = "";

  const unlockRail = () => {
    touchLocked = "";
    rail.style.overflowX = "";
    rail.style.touchAction = "";
  };

  rail.addEventListener(
    "touchstart",
    (event) => {
      const touch = event.touches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
      unlockRail();
    },
    { passive: true }
  );

  rail.addEventListener(
    "touchmove",
    (event) => {
      if (!event.touches[0] || touchLocked) return;
      const dx = Math.abs(event.touches[0].clientX - touchStartX);
      const dy = Math.abs(event.touches[0].clientY - touchStartY);
      if (dx < 10 && dy < 10) return;
      if (dy > dx) {
        touchLocked = "y";
        rail.style.overflowX = "hidden";
        rail.style.touchAction = "pan-y";
      } else {
        touchLocked = "x";
        rail.style.overflowX = "auto";
        rail.style.touchAction = "pan-x";
      }
    },
    { passive: true }
  );

  rail.addEventListener("touchend", unlockRail, { passive: true });
  rail.addEventListener("touchcancel", unlockRail, { passive: true });

  rail.addEventListener(
    "scroll",
    () => {
      if (syncing) return;
      window.cancelAnimationFrame(scrollTick);
      scrollTick = window.requestAnimationFrame(() => {
        const index = nearestIndex();
        if (index !== currentIndex) {
          setActive(index, { scrollChip: true });
        }
      });
    },
    { passive: true }
  );

  steps.forEach((step) => {
    step.addEventListener("click", () => {
      goTo(Number(step.dataset.index));
    });
  });

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      goTo(Number(dot.dataset.index));
    });
  });

  window.addEventListener("resize", () => {
    if (!slides[currentIndex]) return;
    rail.scrollLeft = slides[currentIndex].offsetLeft;
  });
}

const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
  );
  reveals.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    observer.observe(el);
  });
} else {
  reveals.forEach((el) => el.classList.add("is-visible"));
}
