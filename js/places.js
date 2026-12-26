const cities = [
    { region: "RU", en: "Moscow", ru: "Москва", lat: 55.7558, lon: 37.6173 },
    { region: "RU", en: "Tambov", ru: "Тамбов", lat: 52.7212, lon: 41.4523 },
    { region: "RU", en: "Ryazan", ru: "Рязань", lat: 54.6292, lon: 39.7364 },
    { region: "RU", en: "Volgograd", ru: "Волгоград", lat: 48.7080, lon: 44.5133 },
    { region: "RU", en: "Sochi", ru: "Сочи", lat: 43.5855, lon: 39.7231 },
    { region: "RU", en: "Pskov", ru: "Псков", lat: 57.8194, lon: 28.3318 },
    { region: "RU", en: "Nizhny Novgorod", ru: "Нижний Новгород", lat: 56.3269, lon: 44.0059 },
    { region: "RU", en: "Saint Petersburg", ru: "Санкт-Петербург", lat: 59.9343, lon: 30.3351 },
    { region: "RU", en: "Kazan", ru: "Казань", lat: 55.7961, lon: 49.1064 },
    { region: "RU", en: "Yekaterinburg", ru: "Екатеринбург", lat: 56.8389, lon: 60.6057 },
    { region: "KG", en: "Bishkek", ru: "Бишкек", lat: 42.8746, lon: 74.5698 },
    { region: "SK", en: "Snina", ru: "Снина", lat: 48.9886, lon: 22.1500 },
    { region: "SK", en: "Bratislava", ru: "Братислава", lat: 48.1486, lon: 17.1077 },
    { region: "KZ", en: "Almaty", ru: "Алматы", lat: 43.2389, lon: 76.8897 },
    { region: "AE", en: "Dubai", ru: "Дубай", lat: 25.2048, lon: 55.2708 },
    { region: "AE", en: "Abu Dhabi", ru: "Абу-Даби", lat: 24.4539, lon: 54.3773 },
    { region: "IL", en: "Tel Aviv", ru: "Тель-Авив", lat: 32.0853, lon: 34.7818 },
    { region: "IL", en: "Jerusalem", ru: "Иерусалим", lat: 31.7683, lon: 35.2137 },
    { region: "TH", en: "Bangkok", ru: "Бангкок", lat: 13.7563, lon: 100.5018 },
    { region: "CZ", en: "Prague", ru: "Прага", lat: 50.0755, lon: 14.4378 },
    { region: "CZ", en: "Karlovy Vary", ru: "Карловы Вары", lat: 50.2319, lon: 12.8719 },
    { region: "BY", en: "Minsk", ru: "Минск", lat: 53.9006, lon: 27.5590 },
    { region: "DE", en: "Dresden", ru: "Дрезден", lat: 51.0504, lon: 13.7373 },
    { region: "DE", en: "Berlin", ru: "Берлин", lat: 52.5200, lon: 13.4050 },
    { region: "TR", en: "Antalya", ru: "Анталия", lat: 36.8969, lon: 30.7133 },
    { region: "UA", en: "Kyiv", ru: "Киев", lat: 50.4501, lon: 30.5234 },
    { region: "UA", en: "Uzhhorod", ru: "Ужгород", lat: 48.6208, lon: 22.2879 },
    { region: "AZ", en: "Baku", ru: "Баку", lat: 40.4093, lon: 49.8671 },
    { region: "RS", en: "Belgrade", ru: "Белград", lat: 44.8176, lon: 20.4633 },
    { region: "AT", en: "Vienna", ru: "Вена", lat: 48.2082, lon: 16.3738 },
    { region: "AT", en: "Salzburg", ru: "Зальцбург", lat: 47.8095, lon: 13.0550 },
    { region: "VN", en: "Hanoi", ru: "Ханой", lat: 21.0285, lon: 105.8542 },
    { region: "VN", en: "Nha Trang", ru: "Нячанг", lat: 12.2388, lon: 109.1967 },
    { region: "GE", en: "Tbilisi", ru: "Тбилиси", lat: 41.7151, lon: 44.8271 },
    { region: "IT", en: "Rome", ru: "Рим", lat: 41.9028, lon: 12.4964 },
    { region: "IT", en: "Florence", ru: "Флоренция", lat: 43.7696, lon: 11.2558 },
    { region: "IT", en: "Venice", ru: "Венеция", lat: 45.4408, lon: 12.3155 },
    { region: "ES", en: "Barcelona", ru: "Барселона", lat: 41.3874, lon: 2.1686 },
    { region: "HK", en: "Hong Kong", ru: "Гонконг", lat: 22.3193, lon: 114.1694 },
    { region: "QA", en: "Doha", ru: "Доха", lat: 25.2854, lon: 51.5310 },
    { region: "AM", en: "Yerevan", ru: "Ереван", lat: 40.1792, lon: 44.4991 },
    { region: "CY", en: "Ayia Napa", ru: "Айя-Напа", lat: 34.9890, lon: 34.0000 },
];

const atlas = document.querySelector(".atlas");
const land = atlas.querySelector(".land");
const list = document.querySelector(".cities");
const overview = document.getElementById("overview");
let selected = null;

const groups = new Map();

function cityGroup(code) {
    if (!groups.has(code)) {
        const row = document.createElement("div");
        row.className = "region";
        const heading = document.createElement("h2");
        const flag = document.createElement("span");
        flag.setAttribute("aria-hidden", "true");
        flag.textContent = Array.from(code, letter =>
            String.fromCodePoint(0x1F1E6 + letter.charCodeAt(0) - 65)
        ).join("");
        const name = document.createElement("span");
        heading.append(flag, name);
        const buttons = document.createElement("div");
        row.append(heading, buttons);
        list.append(row);
        groups.set(code, { name, buttons });
    }
    return groups.get(code).buttons;
}

function translateRegions() {
    const lang = document.documentElement.lang;
    const names = new Intl.DisplayNames(lang, { type: "region" });
    for (const [code, group] of groups) {
        group.name.textContent = code === "HK"
            ? (lang === "ru" ? "Гонконг" : "Hong Kong")
            : names.of(code);
    }
}

const markers = cities.map(city => {
    const pin = document.createElement("button");
    pin.className = "pin";
    const label = document.createElement("button");
    atlas.append(pin);
    cityGroup(city.region).append(label);
    pin.onclick = () => focusCity(city);
    label.onclick = () => {
        focusCity(city);
        atlas.scrollIntoView({ block: "nearest" });
    };
    return { city, pin, label, x: (city.lon + 180) / 360, y: (90 - city.lat) / 180 };
});

function focusCity(city) {
    selected = city;
    const center = markers.find(marker => marker.city === city);
    const scale = center ? 3 : 1;
    const offset = value => Math.min(0, Math.max(1 - scale, 0.5 - value * scale));
    const dx = offset(center?.x ?? 0.5);
    const dy = offset(center?.y ?? 0.5);
    land.style.transform = `translate(${dx * 100}%, ${dy * 100}%) scale(${scale})`;
    overview.classList.toggle("active", !city);
    atlas.classList.toggle("overview", !city);
    for (const marker of markers) {
        const { pin, label, x, y } = marker;
        const name = marker.city[document.documentElement.lang];
        label.textContent = pin.title = name;
        pin.setAttribute("aria-label", name);
        label.setAttribute("aria-pressed", marker.city === city);
        pin.style.left = (x * scale + dx) * 100 + "%";
        pin.style.top = (y * scale + dy) * 100 + "%";
        pin.hidden = !!city && marker.city !== city;
    }
}

overview.onclick = () => focusCity(null);
translateRegions();
new MutationObserver(() => {
    translateRegions();
    focusCity(selected);
}).observe(document.documentElement, {
    attributes: true, attributeFilter: ["lang"]
});
focusCity(null);
