
const translations = {
    en: {
        status: "● WORK IN PROGRESS",
        name: "Ilia Evdokimov",
        profession: "PostgreSQL Contributor · Database Internals",
        heading: "Coming soon.",
        description: "My personal website is currently under development."
    },
    ru: {
        status: "● В ПРОЦЕССЕ РАЗРАБОТКИ",
        name: "Илья Евдокимов",
        profession: "Контрибьютор PostgreSQL · Разработка СУБД",
        heading: "Скоро открытие.",
        description: "Мой персональный сайт находится в разработке."
    }
};

function setLanguage(language) {
    document.documentElement.lang = language;

    for (const [id, value] of Object.entries(translations[language])) {
        document.getElementById(id).textContent = value;
    }

    document.getElementById("en").classList.toggle("active", language === "en");
    document.getElementById("ru").classList.toggle("active", language === "ru");

    localStorage.setItem("language", language);
}

const savedLanguage = localStorage.getItem("language");

const defaultLanguage =
    navigator.language.toLowerCase().startsWith("ru") ? "ru" : "en";

setLanguage(savedLanguage === "ru" || savedLanguage === "en"
    ? savedLanguage
    : defaultLanguage);

document.getElementById("en").addEventListener("click", () => setLanguage("en"));
document.getElementById("ru").addEventListener("click", () => setLanguage("ru"));
