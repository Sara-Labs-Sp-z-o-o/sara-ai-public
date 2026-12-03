const sectionLinks = [...document.querySelectorAll(".article-nav a[href^='#']")];
const sections = sectionLinks.map(link => document.getElementById(link.hash.slice(1))).filter(Boolean);

function markSection(id) {
  for (const link of sectionLinks) {
    if (link.hash === `#${id}`) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

if ("IntersectionObserver" in window && sections.length) {
  const observer = new IntersectionObserver(entries => {
    const current = entries.find(entry => entry.isIntersecting);
    if (current) markSection(current.target.id);
  }, { rootMargin: "-15% 0px -70% 0px" });
  for (const section of sections) observer.observe(section);
}

window.addEventListener("hashchange", () => markSection(location.hash.slice(1)));
if (location.hash) markSection(location.hash.slice(1));
