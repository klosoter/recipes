// On a wide screen the features are a list with one panel beside it (style.css, "wide"): exactly one
// feature is open, the first to begin with. On a phone every row opens and closes by itself.
// Without this script a wide screen starts with an empty panel until a row is chosen.
(() => {
  const topics = [...document.querySelectorAll(".topic")];
  const wide = matchMedia("(min-width: 60rem)");
  const only = (topic) => topics.forEach((t) => { t.open = t === topic; });
  const arrange = () => {
    if (wide.matches) only(topics.find((t) => t.open) ?? topics[0]);
    else topics.forEach((t) => { t.open = false; });
  };
  for (const t of topics) {
    t.querySelector("summary").addEventListener("click", (e) => {
      if (!wide.matches) return;
      e.preventDefault();
      only(t);
    });
  }
  wide.addEventListener("change", arrange);
  if (wide.matches) arrange();
})();
