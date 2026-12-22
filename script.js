/* Демо-сайт конференции: все данные хранятся в памяти страницы (без сервера). */

// Демо-хранилище: сохраняет состояние между перезагрузками в localStorage.
// Для промышленной эксплуатации необходим сервер и СУБД; см. database/README.txt.
function loadStore(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch { return fallback; }
}
let messages = loadStore("conf_messages", []);
function saveStore() {
  try {
    localStorage.setItem("conf_participants", JSON.stringify(participants));
    localStorage.setItem("conf_theses", JSON.stringify(theses));
    localStorage.setItem("conf_mailings", JSON.stringify(mailings));
    localStorage.setItem("conf_messages", JSON.stringify(messages));
  } catch { toast("Не удалось сохранить данные браузера. Проверьте свободное место."); }
}
function addMessage(email, subject, body) {
  messages.unshift({ id: Date.now() + Math.random(), email, subject, body, date: new Date().toLocaleString("ru-RU") });
  saveStore();
}

// ---------- Данные ----------
const PROGRAM = [
  { day: "29 декабря, вторник", items: [
    { t: "10:00", h: "Открытие конференции", p: "Приветствие оргкомитета, обзор программы" },
    { t: "10:30", h: "Пленарный доклад: ИИ в учебном процессе", p: "И. Петрова, профессор" },
    { t: "12:00", h: "Секция 1. Онлайн-обучение", p: "Доклады участников, 6 выступлений" },
    { t: "15:00", h: "Секция 2. Образовательная аналитика", p: "Доклады участников, 5 выступлений" },
  ]},
  { day: "30 декабря, среда", items: [
    { t: "10:00", h: "Секция 3. Цифровая безопасность", p: "Доклады участников, 5 выступлений" },
    { t: "12:00", h: "Секция 4. Открытые образовательные ресурсы", p: "Доклады участников, 6 выступлений" },
    { t: "15:00", h: "Круглый стол «Что дальше?»", p: "Обсуждение с приглашёнными экспертами" },
    { t: "16:30", h: "Закрытие, подведение итогов", p: "Объявление лучших тезисов" },
  ]},
];

const DATES = [
  { d: "1 октября 2026", t: "Открытие регистрации и приёма тезисов" },
  { d: "26 декабря 2026", t: "Крайний срок подачи и редактирования тезисов", key: true },
  { d: "27 декабря 2026", t: "Решения по тезисам и рассылка приглашений" },
  { d: "29–30 декабря 2026", t: "Конференция", key: true },
  { d: "25 января 2027", t: "Выход электронного сборника материалов" },
];

const STATUS = { submitted: "Отправлено", accepted: "Принято", rejected: "Отклонено" };
const STATUS_CLASS = { submitted: "warn", accepted: "ok", rejected: "bad" };
const TYPE = { listener: "Слушатель", speaker: "Докладчик" };
const MAX_FILE = 5 * 1024 * 1024;

let participants = loadStore("conf_participants", [
  { id: 1, name: "Бутко Дарина Кахрамоновна", org: "ВГТУ", email: "daramur8@gmail.com", type: "speaker", confirmed: true },
  { id: 2, name: "Максим Козлов", org: "НИУ ВШЭ", email: "kozlov@example.com", type: "speaker", confirmed: false },
  { id: 3, name: "Дарья Лебедева", org: "СПбГУ", email: "lebedeva@example.com", type: "listener", confirmed: true },
  { id: 4, name: "Егор Волков", org: "КФУ", email: "volkov@example.com", type: "speaker", confirmed: true },
  { id: 5, name: "Ольга Новикова", org: "ТГУ", email: "novikova@example.com", type: "listener", confirmed: false },
]);

let theses = loadStore("conf_theses", [
  { id: 1, owner: "smirnova@example.com", title: "Адаптивные курсы на основе аналитики обучения", authors: "Бутко Д. К.", abstract: "Рассматривается подход к построению курсов, которые подстраиваются под темп студента.", keywords: "аналитика, адаптивность, курсы", file: "butko_tezisy.pdf", status: "accepted" },
  { id: 2, owner: "kozlov@example.com", title: "Языковые модели как помощник преподавателя", authors: "Козлов М. А., Орлов П. Д.", abstract: "Анализ сценариев применения языковых моделей при подготовке учебных материалов.", keywords: "ИИ, преподавание", file: "kozlov_tezisy.docx", status: "submitted" },
  { id: 3, owner: "volkov@example.com", title: "Защита персональных данных в LMS", authors: "Волков Е. С.", abstract: "Обзор типовых уязвимостей систем дистанционного обучения и способов защиты.", keywords: "безопасность, LMS, данные", file: "volkov_tezisy.pdf", status: "rejected" },
]);

let mailings = loadStore("conf_mailings", [
  { date: "01.11.2026 10:15", subject: "Добро пожаловать на конференцию", audience: "Все участники", count: 5 },
  { date: "10.11.2026 14:40", subject: "Напоминание о сроке подачи тезисов", audience: "Докладчики", count: 3 },
]);

// Обновление демо-профиля при переходе со старой версии сайта.
participants = participants.map(p =>
  p.id === 1 || (p.name === "Анна Смирнова" && p.email === "smirnova@example.com")
    ? { ...p, name: "Бутко Дарина Кахрамоновна", org: "ВГТУ", email: "daramur8@gmail.com" }
    : p
);
theses = theses.map(t =>
  t.id === 1 || t.owner === "smirnova@example.com" ||
  (t.title === "Адаптивные курсы на основе аналитики обучения" &&
   (t.owner === "daramur8@gmail.com" || t.authors === "Смирнова А. И." || t.file === "smirnova_tezisy.pdf"))
    ? { ...t, owner: "daramur8@gmail.com", authors: "Бутко Д. К.", file: "butko_tezisy.pdf" }
    : t
);
messages = messages.map(m => m.email === "smirnova@example.com" ? { ...m, email: "daramur8@gmail.com" } : m);

participants = participants.map(p => ({ ...p, name: surnameFirst(p.name) }));

const state = { role: "guest", user: null, adminTab: "participants", editingThesis: null };
const DEMO_USER = { name: "Бутко Дарина Кахрамоновна", email: "daramur8@gmail.com" };

// ---------- Маршруты и доступ ----------
const ROUTES = {
  home: {}, program: {}, dates: {}, requirements: {}, contacts: {}, login: {}, register: {},
  theses: { roles: ["participant"] },
  cabinet: { roles: ["participant"] },
  join: { roles: ["participant", "admin"] },
  admin: { roles: ["admin"] },
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Экранирование: всё, что вводит пользователь, вставляем в HTML только так (защита от XSS)
function esc(v) {
  return String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("is-show");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove("is-show"), 3000);
}

function badge(status) {
  return `<span class="badge badge--${STATUS_CLASS[status]}">${STATUS[status]}</span>`;
}

// ---------- Навигация ----------
function renderNav(current) {
  const links = [
    ["home", "Главная"], ["program", "Программа"], ["dates", "Важные даты"],
    ["requirements", "Требования"], ["contacts", "Контакты"],
  ];
  if (state.role === "guest") links.push(["login", "Войти"], ["register", "Регистрация", true]);
  if (state.role === "participant") links.push(["theses", "Тезисы"], ["cabinet", "Личный кабинет"], ["join", "Подключиться"]);
  if (state.role === "admin") links.push(["admin", "Админка"], ["join", "Подключиться"]);
  $("#nav").innerHTML = links.map(([r, label, cta]) =>
    `<a href="#${r}" class="${cta ? "nav__cta " : ""}${r === current ? "active" : ""}">${label}</a>`).join("");
  if (state.user) {
    $("#nav").insertAdjacentHTML("beforeend", `<a href="#home" id="logoutLink">Выйти</a>`);
    $("#logoutLink").addEventListener("click", () => setRole("guest"));
  }
}

function show() {
  let route = location.hash.slice(1) || "home";
  if (!ROUTES[route]) route = "home";
  const need = ROUTES[route].roles;
  if (need && !need.includes(state.role)) {
    if (state.role === "guest") {
      toast("Для этой страницы нужно войти.");
      route = "login";
    } else {
      toast("Эта страница недоступна для вашей роли.");
      route = "home";
    }
    history.replaceState(null, "", "#" + route);
  }
  $$(".view").forEach(v => v.classList.toggle("is-active", v.id === "view-" + route));
  renderNav(route);
  $("#nav").classList.remove("is-open");
  $("#burger").setAttribute("aria-expanded", "false");

  if (route === "cabinet") renderCabinet();
  if (route === "join") renderJoin();
  if (route === "admin") renderAdmin();
  if (route === "theses") prepareThesisForm();
  window.scrollTo(0, 0);
}

function setRole(role, user) {
  state.role = role;
  state.user = role === "guest" ? null : (user || DEMO_USER);
  $("#roleSelect").value = role;
  if (role === "admin") state.user = { name: "Администратор", email: "admin@example.com" };
  show();
}

// ---------- Статичные списки ----------
function renderStatic() {
  $("#programList").innerHTML = PROGRAM.map((d, index) => `
    <div class="card day schedule-day">
      <div class="schedule-day__head"><div><span class="eyebrow">ДЕНЬ ${index + 1}</span><h2>${d.day}</h2></div><span class="schedule-count">${d.items.length} события</span></div>
      ${d.items.map((i, n) => `<div class="slot"><time>${i.t}</time><div><h3>${i.h}</h3><p>${i.p}</p><span class="slot-meta">${n === 0 ? "Общее мероприятие" : "Онлайн · подключение по ссылке"}</span></div></div>`).join("")}
    </div>`).join("") + `
    <div class="program-note card"><img src="assets/online.svg" alt=""><div><h3>Как участвовать онлайн</h3><p>За 10 минут до выбранного мероприятия откройте раздел «Подключиться». Рекомендуем заранее проверить интернет-соединение, микрофон и наушники.</p><a class="text-link" href="#join">Перейти к подключению →</a></div></div>`;
  $("#datesList").innerHTML = DATES.map((d, i) =>
    `<li class="${d.key ? "is-key" : ""}"><time>${d.d}</time><span>${d.t}</span><small>${i === 0 ? "Старт" : i === DATES.length - 1 ? "Публикация материалов" : d.key ? "Важный срок" : "Этап подготовки"}</small></li>`).join("");
}

// ---------- Валидация форм ----------
function setError(input, msg) {
  const field = input.closest(".field");
  field.classList.toggle("invalid", Boolean(msg));
  const box = $(".error", field);
  if (box) box.textContent = msg || "";
  return !msg;
}

const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

function checkRequired(input, label) {
  return setError(input, input.value.trim() ? "" : `Заполните поле «${label}».`);
}

function checkFile(input, required) {
  const f = input.files[0];
  if (!f) return setError(input, required ? "Выберите файл PDF или DOCX." : "");
  const ext = f.name.split(".").pop().toLowerCase();
  if (!["pdf", "docx"].includes(ext)) return setError(input, "Допустимы только файлы PDF или DOCX.");
  if (f.size > MAX_FILE) return setError(input, "Файл больше 5 МБ.");
  return setError(input, "");
}

// ---------- Вход ----------
$("#loginForm").addEventListener("submit", e => {
  e.preventDefault();
  const email = $("#loginEmail"), pass = $("#loginPass");
  const ok = [
    setError(email, isEmail(email.value.trim()) ? "" : "Введите корректный email."),
    setError(pass, pass.value ? "" : "Введите пароль."),
  ].every(Boolean);
  if (!ok) return;
  const isAdmin = email.value.toLowerCase().includes("admin");
  setRole(isAdmin ? "admin" : "participant", { name: DEMO_USER.name, email: email.value.trim() });
  toast("Вы вошли в систему.");
  location.hash = isAdmin ? "admin" : "cabinet";
});

// ---------- Регистрация ----------
$("#registerForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = $("#regName"), org = $("#regOrg"), email = $("#regEmail"), pass = $("#regPass"), consent = $("#regConsent");
  const ok = [
    checkRequired(name, "ФИО"),
    checkRequired(org, "Организация"),
    setError(email, isEmail(email.value.trim()) ? "" : "Введите корректный email."),
    setError(pass, pass.value.length >= 8 ? "" : "Пароль должен быть не короче 8 символов."),
    setError(consent, consent.checked ? "" : "Нужно согласие на обработку данных."),
  ].every(Boolean);
  if (!ok) return;
  const type = $("input[name=regType]:checked").value;
  if (participants.some(p => p.email.toLowerCase() === email.value.trim().toLowerCase())) return setError(email, "Пользователь с таким email уже зарегистрирован.");
  participants.push({ id: Math.max(0, ...participants.map(p => p.id)) + 1, name: name.value.trim(), org: org.value.trim(), email: email.value.trim(), type, confirmed: false });
  saveStore();
  setRole("participant", { name: name.value.trim(), email: email.value.trim() });
  e.target.reset();
  toast("Заявка отправлена. Письмо с подтверждением придёт на email.");
  location.hash = "cabinet";
});

// ---------- Тезисы ----------
function prepareThesisForm() {
  const t = theses.find(x => x.id === state.editingThesis);
  $("#thesesTitle").textContent = t ? "Редактирование тезисов" : "Подача тезисов";
  $("#thSubmit").textContent = t ? "Сохранить изменения" : "Отправить тезисы";
  $("#thTitle").value = t ? t.title : "";
  $("#thAuthors").value = t ? t.authors : "";
  $("#thAbstract").value = t ? t.abstract : "";
  $("#thKeywords").value = t ? t.keywords : "";
  $("#thFile").value = "";
  $$("#thesisForm .field").forEach(f => { f.classList.remove("invalid"); $(".error", f).textContent = ""; });
}

$("#thesisForm").addEventListener("submit", e => {
  e.preventDefault();
  const title = $("#thTitle"), authors = $("#thAuthors"), abs = $("#thAbstract"), kw = $("#thKeywords"), file = $("#thFile");
  const editing = theses.find(x => x.id === state.editingThesis);
  const ok = [
    checkRequired(title, "Название"),
    checkRequired(authors, "Авторы"),
    setError(abs, abs.value.trim().split(/\s+/).filter(Boolean).length >= 10 ? "" : "Аннотация должна содержать не менее 10 слов."),
    checkRequired(kw, "Ключевые слова"),
    checkFile(file, !editing),
  ].every(Boolean);
  if (!ok) return;
  const fname = file.files[0] ? file.files[0].name : (editing ? editing.file : "");
  if (editing) {
    Object.assign(editing, { title: title.value.trim(), authors: authors.value.trim(), abstract: abs.value.trim(), keywords: kw.value.trim(), file: fname, status: "submitted" });
    toast("Изменения сохранены.");
  } else {
    theses.push({ id: theses.length + 1, owner: state.user.email, title: title.value.trim(), authors: authors.value.trim(), abstract: abs.value.trim(), keywords: kw.value.trim(), file: fname, status: "submitted" });
    toast("Тезисы отправлены.");
  }
  state.editingThesis = null;
  saveStore();
  location.hash = "cabinet";
});

// ---------- Личный кабинет ----------
function renderCabinet() {
  const me = participants.find(p => p.email === state.user.email) || {
    name: state.user.name, org: "Учебный университет", email: state.user.email, type: "speaker", confirmed: true,
  };
  const mine = theses.filter(t => t.owner === state.user.email);
  $("#cabinetBody").innerHTML = `
    <div class="cabinet-welcome"><div><span class="eyebrow">ПЕРСОНАЛЬНЫЙ РАЗДЕЛ</span><h2>Здравствуйте, ${state.user.email === "daramur8@gmail.com" ? "Дарина" : esc(me.name.split(" ")[0])}!</h2><p>Здесь собраны ваша заявка, тезисы и сообщения оргкомитета.</p></div><img src="assets/education.svg" alt=""></div>
    <div class="cabinet-summary"><div><strong>${mine.length}</strong><span>Мои тезисы</span></div><div><strong>${messages.filter(m => m.email === state.user.email).length}</strong><span>Сообщения</span></div><div><strong>${me.confirmed ? "Да" : "Ожидает"}</strong><span>Подтверждение</span></div></div>
    <div class="stack">
      <div class="card">
        <h3>Моя заявка</h3>
        <dl class="kv">
          <dt>ФИО</dt><dd>${esc(me.name)}</dd>
          <dt>Организация</dt><dd>${esc(me.org)}</dd>
          <dt>Email</dt><dd>${esc(me.email)}</dd>
          <dt>Форма участия</dt><dd>${TYPE[me.type]}</dd>
          <dt>Статус</dt><dd>${me.confirmed ? '<span class="badge badge--ok">Подтверждена</span>' : '<span class="badge badge--warn">На рассмотрении</span>'}</dd>
        </dl>
      </div>
      <div class="card">
        <h3>Сообщения оргкомитета</h3>
        ${messages.filter(m => m.email === state.user.email).length ? messages.filter(m => m.email === state.user.email).map(m => `<article class="message-item"><div><strong>${esc(m.subject)}</strong><small>${esc(m.date)}</small></div><p>${esc(m.body)}</p></article>`).join("") : '<p class="empty">Новых сообщений пока нет.</p>'}
      </div>
      <div class="card">
        <div class="toolbar"><h3>Мои тезисы</h3><a class="btn btn--primary btn--small" href="#theses" data-new-thesis>Подать тезисы</a></div>
        ${mine.length ? mine.map(t => `
          <div class="thesis-item" style="padding:12px 0;border-top:1px solid var(--line)">
            <div><strong>${esc(t.title)}</strong><p>${esc(t.authors)} · файл ${esc(t.file)}</p></div>
            <div>${badge(t.status)} <button class="btn btn--ghost btn--small" data-edit="${t.id}">Редактировать</button></div>
          </div>`).join("") : '<p class="empty">Вы пока не подавали тезисы.</p>'}
        <p class="hint">Редактирование доступно до 26 декабря 2026.</p>
      </div>
    </div>`;
  $$("[data-edit]").forEach(b => b.addEventListener("click", () => { state.editingThesis = Number(b.dataset.edit); location.hash = "theses"; show(); }));
  $("[data-new-thesis]").addEventListener("click", () => { state.editingThesis = null; });
}

// ---------- Подключиться ----------
function renderJoin() {
  const me = participants.find(p => p.email === state.user.email);
  const allowed = state.role === "admin" || !me || me.confirmed;
  $("#joinBody").innerHTML = allowed
    ? `<div class="join-layout"><div class="card join"><span class="eyebrow">ОНЛАЙН-ПЛОЩАДКА</span><h2>До встречи в эфире!</h2><p style="margin-inline:auto">Трансляция конференции запланирована на 29 декабря в 10:00 (МСК). Заходите за 10 минут до начала.</p><a class="btn btn--primary" href="https://meet.jit.si/CifrovayaSreda2026" target="_blank" rel="noopener">Открыть видеовстречу</a><small>Демо-ссылка на Jitsi Meet. Для реального мероприятия организатор должен предоставить рабочую комнату.</small></div><aside class="card join-check"><img src="assets/conference-hall.svg" alt=""><h3>Проверьте перед входом</h3><ul><li>Стабильное интернет-соединение</li><li>Работу микрофона и наушников</li><li>Имя и фамилию в профиле</li><li>Отключённый лишний фоновый шум</li></ul></aside></div>`
    : `<div class="card join join--locked"><h3>Ссылка пока недоступна</h3>
         <p style="margin-inline:auto">Организаторы ещё не подтвердили вашу заявку. Мы напишем на email, когда это произойдёт.</p></div>`;
}

// ---------- Админка ----------
function renderAdmin() {
  const tabs = [["participants", "Участники"], ["theses", "Тезисы"], ["mailings", "Рассылки"]];
  $("#adminTabs").innerHTML = tabs.map(([k, l]) =>
    `<button class="tab ${state.adminTab === k ? "is-active" : ""}" data-tab="${k}" role="tab">${l}</button>`).join("");
  document.querySelectorAll(".admin-welcome").forEach(el => el.remove());
  $("#adminTabs").insertAdjacentHTML("beforebegin", `<div class="admin-welcome"><div><span class="eyebrow">ПАНЕЛЬ ОРГКОМИТЕТА</span><h2>Управление конференцией</h2><p>Контролируйте заявки, научные материалы и информационные сообщения участникам.</p></div><img src="assets/network.svg" alt=""></div>`);
  $$("[data-tab]").forEach(b => b.addEventListener("click", () => { state.adminTab = b.dataset.tab; renderAdmin(); }));
  ({ participants: adminParticipants, theses: adminTheses, mailings: adminMailings })[state.adminTab]();
}

function surnameFirst(name) {
  const order = {
    "Бутко Дарина": "Бутко Дарина",
    "Максим Козлов": "Козлов Максим",
    "Козлов Максим": "Козлов Максим",
    "Дарья Лебедева": "Лебедева Дарья",
    "Лебедева Дарья": "Лебедева Дарья",
    "Егор Волков": "Волков Егор",
    "Волков Егор": "Волков Егор",
    "Ольга Новикова": "Новикова Ольга",
    "Новикова Ольга": "Новикова Ольга"
  };
  return order[String(name || "").trim()] || String(name || "").trim();
}
function adminParticipants() {
  const confirmedCount = participants.filter(p => p.confirmed).length;
  const speakerCount = participants.filter(p => p.type === "speaker").length;
  const pendingCount = participants.length - confirmedCount;
  $("#adminBody").innerHTML = `
    <div class="admin-metrics"><div><strong>${participants.length}</strong><span>Заявки</span></div><div><strong>${confirmedCount}</strong><span>Подтверждены</span></div><div><strong>${pendingCount}</strong><span>Ожидают решения</span></div><div><strong>${speakerCount}</strong><span>Докладчики</span></div></div>
    <div class="toolbar"><p>Список заявок участников</p><button class="btn btn--ghost btn--small" id="exportP">Экспорт в CSV</button></div>
    <div class="tablewrap"><table>
      <thead><tr><th>ФИ</th><th>Организация</th><th>Email</th><th>Форма</th><th>Статус</th><th></th></tr></thead>
      <tbody>${participants.map(p => `<tr>
        <td>${esc(surnameFirst(p.id === 1 ? "Бутко Дарина" : p.name))}</td><td>${esc(p.org)}</td><td>${esc(p.email)}</td><td>${TYPE[p.type]}</td>
        <td>${p.confirmed ? '<span class="badge badge--ok">Подтверждена</span>' : '<span class="badge badge--warn">Ожидает</span>'}</td>
        <td><button class="btn btn--ghost btn--small" data-toggle="${p.id}">${p.confirmed ? "Снять" : "Подтвердить"}</button></td>
      </tr>`).join("")}</tbody></table></div>`;
  $$("[data-toggle]").forEach(b => b.addEventListener("click", () => {
    const p = participants.find(x => x.id === Number(b.dataset.toggle));
    p.confirmed = !p.confirmed;
    addMessage(p.email, p.confirmed ? "Заявка подтверждена" : "Изменён статус заявки", p.confirmed ? "Оргкомитет подтвердил вашу заявку. Информация о подключении доступна в личном кабинете." : "Подтверждение заявки временно снято. Свяжитесь с оргкомитетом при возникновении вопросов.");
    toast(p.confirmed ? "Заявка подтверждена, уведомление добавлено в личный кабинет." : "Подтверждение снято.");
    renderAdmin();
  }));
  $("#exportP").addEventListener("click", () => downloadCSV("participants.csv",
    [["ФИО", "Организация", "Email", "Форма участия", "Подтверждена"],
     ...participants.map(p => [p.name, p.org, p.email, TYPE[p.type], p.confirmed ? "да" : "нет"])]));
}

function adminTheses() {
  $("#adminBody").innerHTML = `
    <div class="toolbar"><p>Всего тезисов: ${theses.length}</p><button class="btn btn--ghost btn--small" id="exportT">Экспорт в CSV</button></div>
    <div class="tablewrap"><table>
      <thead><tr><th>Название</th><th>Авторы</th><th>Файл</th><th>Статус</th></tr></thead>
      <tbody>${theses.map(t => `<tr>
        <td>${esc(t.title)}</td><td>${esc(t.authors)}</td><td>${esc(t.file)}</td>
        <td>${badge(t.status)}<br>
          <select data-status="${t.id}" aria-label="Статус тезисов">
            ${Object.entries(STATUS).map(([k, l]) => `<option value="${k}" ${k === t.status ? "selected" : ""}>${l}</option>`).join("")}
          </select></td>
      </tr>`).join("")}</tbody></table></div>`;
  $$("[data-status]").forEach(s => s.addEventListener("change", () => {
    const changed = theses.find(x => x.id === Number(s.dataset.status));
    changed.status = s.value;
    addMessage(changed.owner, "Изменён статус тезисов", `Статус работы «${changed.title}»: ${STATUS[s.value]}.`);
    toast("Статус изменён. Уведомление добавлено в личный кабинет автора.");
    renderAdmin();
  }));
  $("#exportT").addEventListener("click", () => downloadCSV("theses.csv",
    [["Название", "Авторы", "Аннотация", "Ключевые слова", "Файл", "Статус"],
     ...theses.map(t => [t.title, t.authors, t.abstract, t.keywords, t.file, STATUS[t.status]])]));
}

function audienceList(kind) {
  if (kind === "all") return participants;
  if (kind === "speakers") return participants.filter(p => p.type === "speaker");
  if (kind === "confirmed") return participants.filter(p => p.confirmed);
  // по статусу тезисов
  return participants.filter(p => theses.some(t => t.owner === p.email && t.status === kind));
}
const AUD_LABEL = { all: "Все участники", confirmed: "Подтверждённые участники", speakers: "Докладчики", submitted: "Тезисы: отправлено", accepted: "Тезисы: приняты", rejected: "Тезисы: отклонены" };

function adminMailings() {
  $("#adminBody").innerHTML = `
    <div class="mail">
      <div class="card">
        <h3>Новая рассылка</h3>
        <form id="mailForm" novalidate>
          <div class="field"><label for="mSubject">Тема</label><input id="mSubject" type="text"><div class="error"></div></div>
          <div class="field"><label for="mBody">Текст</label><textarea id="mBody" rows="6">Здравствуйте, {{name}}!\n\n</textarea><div class="hint" style="margin:4px 0 0">Переменная {{name}} заменится на имя получателя.</div><div class="error"></div></div>
          <div class="field"><label for="mAud">Получатели</label>
            <select id="mAud" class="input">${Object.entries(AUD_LABEL).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></div>
          <div class="btnrow"><button type="button" class="btn btn--ghost" id="mPreview">Предпросмотр</button><button class="btn btn--primary">Отправить</button></div>
          <div class="preview" id="mPrev" hidden></div>
        </form>
      </div>
      <div class="card">
        <h3>История рассылок</h3>
        <div class="tablewrap" style="border:0"><table>
          <thead><tr><th>Дата</th><th>Тема</th><th>Кому</th></tr></thead>
          <tbody id="mailHistory">${mailings.map(historyRow).join("")}</tbody></table></div>
      </div>
    </div>`;
  const subject = $("#mSubject"), body = $("#mBody"), aud = $("#mAud"), prev = $("#mPrev");
  const fill = p => body.value.replaceAll("{{name}}", p ? p.name.split(" ")[0] : "Имя");

  $("#mPreview").addEventListener("click", () => {
    const first = audienceList(aud.value)[0];
    prev.hidden = false;
    prev.textContent = `Тема: ${subject.value || "(без темы)"}\n\n${fill(first)}`;
  });
  $("#mailForm").addEventListener("submit", e => {
    e.preventDefault();
    const ok = [checkRequired(subject, "Тема"), checkRequired(body, "Текст")].every(Boolean);
    if (!ok) return;
    const list = audienceList(aud.value);
    if (!list.length) return toast("Нет получателей для выбранной группы.");
    const now = new Date();
    const date = now.toLocaleDateString("ru-RU") + " " + now.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
    mailings.unshift({ date, subject: subject.value.trim(), audience: AUD_LABEL[aud.value], count: list.length });
    list.forEach(person => addMessage(person.email, subject.value.trim(), fill(person)));
    saveStore();
    toast(`Сообщение добавлено в личные кабинеты ${list.length} получателей. Реальная email-рассылка требует почтового сервера.`);
    renderAdmin();
  });
}

function historyRow(m) {
  return `<tr><td>${esc(m.date)}</td><td>${esc(m.subject)}</td><td>${esc(m.audience)} (${m.count})</td></tr>`;
}

// ---------- CSV ----------
function downloadCSV(name, rows) {
  const cell = v => `"${String(v).replaceAll('"', '""')}"`;
  const csv = "\ufeff" + rows.map(r => r.map(cell).join(";")).join("\r\n"); // BOM, чтобы Excel понял кириллицу
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Файл " + name + " скачан.");
}


// ---------- Дополнительные сервисы по методическим указаниям ----------
function initExtraServices() {
  // 1. Приветствие с учётом времени суток и 2. цифровые часы
  const greeting = () => {
    const hour = new Date().getHours();
    const text = hour >= 5 && hour < 12 ? "Доброе утро!" : hour >= 12 && hour < 18 ? "Добрый день!" : hour >= 18 && hour < 23 ? "Добрый вечер!" : "Доброй ночи!";
    const el = $("#timeGreeting"); if (el) el.textContent = text;
  };
  const clock = () => {
    const now = new Date();
    const time = $("#liveClock"), date = $("#liveDate");
    if (time) time.textContent = now.toLocaleTimeString("ru-RU");
    if (date) date.textContent = now.toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    greeting();
  };
  clock(); setInterval(clock, 1000);

  // 3. Информационные баннеры с автоматической сменой и ручным управлением
  const banners = [
    { title: "Регистрация открыта", text: "Присоединяйтесь к онлайн-конференции и расскажите о своих исследованиях." },
    { title: "Приём тезисов", text: "Подготовьте тезисы по требованиям и отправьте их через личный кабинет." },
    { title: "Участие из любой точки мира", text: "Ссылка на онлайн-подключение будет доступна подтверждённым участникам." }
  ];
  let bannerIndex = 0;
  const renderBanner = () => {
    const item = banners[bannerIndex];
    if ($("#bannerTitle")) $("#bannerTitle").textContent = item.title;
    if ($("#bannerText")) $("#bannerText").textContent = item.text;
    if ($("#bannerCounter")) $("#bannerCounter").textContent = `${bannerIndex + 1} / ${banners.length}`;
  };
  const moveBanner = step => { bannerIndex = (bannerIndex + step + banners.length) % banners.length; renderBanner(); };
  $("#bannerPrev")?.addEventListener("click", () => moveBanner(-1));
  $("#bannerNext")?.addEventListener("click", () => moveBanner(1));
  renderBanner(); setInterval(() => moveBanner(1), 7000);

  // 4. Календарь: выделение дат конференции и сроков подачи материалов
  const calendar = $("#conferenceCalendar");
  if (calendar) {
    const year = 2026, month = 11; // декабрь, индекс месяцев начинается с нуля
    const firstDay = new Date(year, month, 1).getDay();
    const offset = (firstDay + 6) % 7;
    const days = new Date(year, month + 1, 0).getDate();
    const labels = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
    const events = { 29: "Первый день онлайн-конференции", 30: "Второй день онлайн-конференции" };
    calendar.innerHTML = labels.map(x => `<span class="calendar-weekday">${x}</span>`).join("");
    for (let i = 0; i < offset; i++) calendar.insertAdjacentHTML("beforeend", '<span class="calendar-empty"></span>');
    for (let day = 1; day <= days; day++) {
      const event = events[day];
      const title = event || (day === 26 ? "Крайний срок подачи тезисов" : day === 27 ? "Решения по тезисам и рассылка приглашений" : "");
      calendar.insertAdjacentHTML("beforeend", `<button type="button" class="calendar-day ${event ? "is-event" : ""} ${day === 26 ? "is-deadline" : ""}" ${title ? `title="${title}" aria-label="${day} декабря: ${title}"` : `aria-label="${day} декабря"`}>${day}</button>`);
    }
    calendar.querySelectorAll(".calendar-day").forEach(btn => btn.addEventListener("click", () => {
      const day = Number(btn.textContent);
      const description = events[day] || (day === 26 ? "Крайний срок подачи тезисов" : day === 27 ? "Решения по тезисам и рассылка приглашений" : `На ${day} декабря специальных событий не запланировано.`);
      toast(`${day} декабря: ${description}`);
    }));
  }

  // 5. Контекстное меню JavaScript по правому щелчку
  const menu = $("#customContext");
  if (menu) {
    document.addEventListener("contextmenu", event => {
      event.preventDefault();
      const x = Math.min(event.clientX, window.innerWidth - 220);
      const y = Math.min(event.clientY, window.innerHeight - 190);
      menu.style.left = `${Math.max(8, x)}px`; menu.style.top = `${Math.max(8, y)}px`;
      menu.classList.add("is-visible");
    });
    document.addEventListener("click", () => menu.classList.remove("is-visible"));
    document.addEventListener("keydown", event => { if (event.key === "Escape") menu.classList.remove("is-visible"); });
    menu.querySelectorAll("[data-go]").forEach(button => button.addEventListener("click", () => {
      const route = button.dataset.go;
      if (route === "theses" && state.role === "guest") { toast("Для подачи тезисов сначала войдите в личный кабинет."); location.hash = "login"; }
      else location.hash = route;
      menu.classList.remove("is-visible");
    }));
  }
}

// ---------- Запуск ----------
$("#roleSelect").addEventListener("change", e => {
  setRole(e.target.value);
  const home = { guest: "home", participant: "cabinet", admin: "admin" }[e.target.value];
  location.hash = home;
});
$("#burger").addEventListener("click", () => {
  const open = $("#nav").classList.toggle("is-open");
  $("#burger").setAttribute("aria-expanded", String(open));
});
window.addEventListener("hashchange", show);

renderStatic();
initExtraServices();
saveStore();
show();
