const copyButton = document.getElementById("copy-email");
const copyLabel = document.getElementById("copyLabel");
const address = document.querySelector(".email a span");
let resetCopy;

copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
    clearTimeout(resetCopy);
    try {
        await navigator.clipboard.writeText(address.textContent);
        copyButton.classList.add("copied");
        copyLabel.textContent = translations[document.documentElement.lang].copied;
    } catch {
        window.prompt(copyLabel.textContent, address.textContent);
    }
    resetCopy = setTimeout(() => {
        copyButton.classList.remove("copied");
        copyLabel.textContent = translations[document.documentElement.lang].copyLabel;
    }, 1800);
});
