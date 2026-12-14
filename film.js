// The home page's film: plays by itself (muted, looped) once the page has loaded and the film is on
// screen, pauses when it scrolls away, and marks the chapter on screen in the list beside it.
// Without this script the film keeps its own play controls and loads nothing until it is played.
// A phone set to reduce motion gets the same: nothing moves until the visitor presses play.
(() => {
  const film = document.querySelector(".film video");
  if (!film) return;
  const chapters = document.querySelectorAll(".chapters li");
  // Where each chapter starts in the film, in seconds (the cuts in the recording).
  const starts = [0, 8.26, 11.46];
  film.addEventListener("timeupdate", () => {
    let now = 0;
    starts.forEach((s, i) => { if (film.currentTime >= s) now = i; });
    chapters.forEach((li, i) => li.classList.toggle("now", i === now));
  });

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const toggle = document.querySelector(".film-toggle");
  const label = () => { toggle.textContent = film.paused ? toggle.dataset.play : toggle.dataset.pause; };
  // A visitor who paused the film keeps it paused, also after scrolling away and back.
  let pausedByVisitor = false;
  toggle.addEventListener("click", () => {
    pausedByVisitor = !film.paused;
    if (film.paused) film.play(); else film.pause();
  });
  film.addEventListener("play", label);
  film.addEventListener("pause", label);

  const start = () => {
    film.removeAttribute("controls");
    toggle.hidden = false;
    label();
    new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting && !pausedByVisitor) {
          // A browser that refuses to play by itself (some power-saving modes) gets the controls back.
          // A play() cut short by a pause() (scrolled away at once) is not a refusal.
          film.play().catch((err) => {
            if (err.name !== "NotAllowedError") return;
            film.setAttribute("controls", "");
            toggle.hidden = true;
          });
        } else if (!e.isIntersecting && !film.paused) {
          film.pause();
        }
      }
    }, { threshold: 0.4 }).observe(film);
  };
  if (document.readyState === "complete") start(); else addEventListener("load", start);
})();
