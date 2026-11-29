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

const steps = document.querySelectorAll(".how-step");
const screen = document.querySelector(".how-screen");

const showStep = (step) => {
  if (!screen || step.classList.contains("is-active")) return;

  steps.forEach((item) => {
    item.classList.remove("is-active");
    item.setAttribute("aria-selected", "false");
  });
  step.classList.add("is-active");
  step.setAttribute("aria-selected", "true");

  screen.classList.add("is-swapping");
  setTimeout(() => {
    screen.src = step.dataset.screen;
    screen.alt = step.dataset.alt;
    screen.classList.remove("is-swapping");
  }, 220);
};

steps.forEach((step) => {
  step.addEventListener("click", () => showStep(step));
});

steps.forEach((step) => {
  const preload = new Image();
  preload.src = step.dataset.screen;
});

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
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  reveals.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
    observer.observe(el);
  });
} else {
  reveals.forEach((el) => el.classList.add("is-visible"));
}
