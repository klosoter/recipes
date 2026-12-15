// The home page's film: plays by itself (muted, looped) once the page has loaded and the film is on
// screen, pauses when it scrolls away, and marks the chapter on screen in the list under it. There is no
// button: a tap on the film, or Enter or space on it, pauses it and plays it again.
// Without this script the film keeps its own play controls and loads nothing until it is played.
// A phone set to reduce motion gets the same: nothing moves until the visitor presses play.
(() => {
  const film = document.querySelector(".film video");
  if (!film) return;
  const chapters = document.querySelectorAll(".chapters li");
  // Where each chapter starts in the film, in seconds (the cuts in the recording; they differ per language).
  const starts = film.closest(".film").dataset.starts.split(" ").map(Number);
  film.addEventListener("timeupdate", () => {
    let now = 0;
    starts.forEach((s, i) => { if (film.currentTime >= s) now = i; });
    chapters.forEach((li, i) => li.classList.toggle("now", i === now));
  });

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // A visitor who paused the film keeps it paused, also after scrolling away and back.
  let pausedByVisitor = false;
  const toggle = () => {
    // With the browser's own controls on, those do the work.
    if (film.controls) return;
    pausedByVisitor = !film.paused;
    if (film.paused) film.play(); else film.pause();
  };

  const start = () => {
    film.controls = false;
    film.tabIndex = 0;
    film.addEventListener("click", toggle);
    film.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      toggle();
    });
    new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting && !pausedByVisitor) {
          // A browser that refuses to play by itself (some power-saving modes) gets the controls back.
          // A play() cut short by a pause() (scrolled away at once) is not a refusal.
          film.play().catch((err) => {
            if (err.name === "NotAllowedError") film.controls = true;
          });
        } else if (!e.isIntersecting && !film.paused) {
          film.pause();
        }
      }
    }, { threshold: 0.4 }).observe(film);
  };
  if (document.readyState === "complete") start(); else addEventListener("load", start);
})();
