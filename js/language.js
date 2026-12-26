
const translations = {
    en: {
        copyLabel: "Copy email address",
        copied: "Copied!",
        name: "Ilia Evdokimov",
        profession: "PostgreSQL Contributor · Database Internals",
        heading: "About me",
        articles: "Articles",
        feedback: "Spotted an error on the site? Email me at",
        places: "Places I’ve been",
        overview: "World map",
        posts: "Posts",
        empty: "No publications yet.",
        back: "← Home",
        description: "I contribute to PostgreSQL, focusing on database internals, query optimization, and performance."
    },
    ru: {
        copyLabel: "Скопировать почту",
        copied: "Скопировано!",
        name: "Илья Евдокимов",
        profession: "Контрибьютор PostgreSQL · Разработка СУБД",
        heading: "Обо мне",
        articles: "Статьи",
        feedback: "Заметили ошибку или неточность на сайте? Напишите мне на",
        places: "Где я был",
        overview: "Вся карта",
        posts: "Посты",
        empty: "Публикаций пока нет.",
        back: "← На главную",
        description: "Я участвую в разработке PostgreSQL, специализируюсь на внутреннем устройстве СУБД, оптимизации запросов и производительности."
    }
};

function setLanguage(language) {
    document.documentElement.lang = language;
    const { heading, name } = translations[language];

    for (const [id, value] of Object.entries(translations[language])) {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    }

    for (const link of document.querySelectorAll("a[data-en][data-ru]")) {
        link.href = link.dataset[language];
    }

    const title = document.querySelector("h1")?.innerText || heading;
    document.title = title === name ? name : `${title} · ${name}`;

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
