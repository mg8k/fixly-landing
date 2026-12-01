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

const steps = Array.from(document.querySelectorAll(".how-step"));
const screen = document.querySelector(".how-screen");
const stage = document.querySelector(".how-stage");
const dots = Array.from(document.querySelectorAll(".how-dot"));
const activeTitle = document.querySelector(".how-active-title");
const activeText = document.querySelector(".how-active-text");
const swipeHint = document.querySelector(".how-swipe-hint");
let currentStep = 0;
let isSwapping = false;

const updateActiveCopy = (step) => {
  if (activeTitle) activeTitle.textContent = step.dataset.title || "";
  if (activeText) activeText.textContent = step.dataset.copy || "";
};

const updateDots = (index) => {
  dots.forEach((dot, i) => {
    dot.classList.toggle("is-active", i === index);
  });
};

const showStep = (step, options = {}) => {
  if (!screen || !step) return;
  const index = steps.indexOf(step);
  if (index < 0) return;
  if (!options.force && (step.classList.contains("is-active") || isSwapping)) return;

  currentStep = index;
  isSwapping = true;

  steps.forEach((item) => {
    item.classList.remove("is-active");
    item.setAttribute("aria-selected", "false");
  });
  step.classList.add("is-active");
  step.setAttribute("aria-selected", "true");
  updateDots(index);
  updateActiveCopy(step);

  if (options.scrollChip !== false && window.matchMedia("(max-width: 899px)").matches) {
    step.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }

  screen.classList.add("is-swapping");
  window.setTimeout(() => {
    screen.src = step.dataset.screen;
    screen.alt = step.dataset.alt;
    screen.classList.remove("is-swapping");
    isSwapping = false;
  }, 180);
};

const goToStep = (index) => {
  const next = (index + steps.length) % steps.length;
  showStep(steps[next], { force: true });
};

steps.forEach((step) => {
  step.addEventListener("click", () => showStep(step));
});

steps.forEach((step) => {
  const preload = new Image();
  preload.src = step.dataset.screen;
});

if (stage && steps.length) {
  let startX = 0;
  let startY = 0;
  let tracking = false;

  const onPointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    tracking = true;
    startX = event.clientX;
    startY = event.clientY;
  };

  const onPointerUp = (event) => {
    if (!tracking) return;
    tracking = false;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy)) return;
    if (swipeHint) swipeHint.hidden = true;
    if (dx < 0) goToStep(currentStep + 1);
    else goToStep(currentStep - 1);
  };

  stage.addEventListener("pointerdown", onPointerDown);
  stage.addEventListener("pointerup", onPointerUp);
  stage.addEventListener("pointercancel", () => {
    tracking = false;
  });

  stage.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goToStep(currentStep + 1);
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToStep(currentStep - 1);
    }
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
