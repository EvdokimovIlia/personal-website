const links = document.querySelectorAll(".contents a");
const entries = Array.from(links, link => document.getElementById(link.hash.slice(1)));

function revealEntry() {
    const target = document.getElementById(location.hash.slice(1));
    const entry = target?.closest(".history > li");
    if (!entry) return;

    entry.querySelector("details")?.setAttribute("open", "");
    if (target.matches("li")) target.querySelector("details")?.setAttribute("open", "");
    target.scrollIntoView();
    highlightEntry();
}

function highlightEntry() {
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    let current = 0;
    entries.forEach((entry, index) => {
        if (entry.getBoundingClientRect().top <= 48) current = index;
    });
    if (atEnd) {
        const target = entries.findIndex(entry =>
            "#" + entry.id === location.hash && entry.getBoundingClientRect().top >= 0
        );
        current = target >= 0 ? target : entries.length - 1;
    }
    links.forEach((link, index) => {
        if (index === current) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
    });
}

links.forEach((link, index) => {
    link.addEventListener("click", () => {
        entries[index].querySelector("details")?.setAttribute("open", "");
    });
});
window.addEventListener("hashchange", revealEntry);
window.addEventListener("scroll", highlightEntry, { passive: true });
window.addEventListener("resize", highlightEntry);
document.querySelector(".history").addEventListener("toggle", highlightEntry, true);
revealEntry();
highlightEntry();
