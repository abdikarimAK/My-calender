const NORWEGIAN_MONTHS = ['Januar', 'Februar', 'Mars', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Desember'];
const NORWEGIAN_DAY_NAMES = ['Søndag', 'Mandag', 'Tirsdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lørdag'];
const NORWEGIAN_MONTH_NAMES = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];

// State
let currentDate = new Date();
let weekOffset = 0;

function getFirstDayOfMonth(date) {
    const day = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    return (day + 6) % 7; // Convert Sunday=0 to Monday=0
}

function getPreviousMonth(date) {
    return new Date(date.getFullYear(), date.getMonth() - 1, 1);
}

function getNextMonth(date) {
    return new Date(date.getFullYear(), date.getMonth() + 1, 1);
}

function isToday(date) {
    const today = new Date();
    return date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear();
}

function getWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

function getWeekStart(date, offset = 0) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff + offset * 7);
    return d;
}


function renderMonthGrid() {
    updateHeader();
    const grid = document.getElementById('daysGrid');
    grid.replaceChildren();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const firstDay = getFirstDayOfMonth(currentDate);
    // Include adjacent dates to keep the six-week layout stable.
    for (let i = 0; i < 42; i++) {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1 + i - firstDay);
        const inMonth = date.getMonth() === currentDate.getMonth();
        const cell = document.createElement('div');
        cell.className = `p-2 sm-p-3 day-cell bg-white border border-gray-200 ${inMonth ? 'current-month' : 'other-month'}`;
        if (inMonth && date < today) cell.classList.add('past-day');
        const label = document.createElement('span');
        label.className = `text-sm sm-text-base font-semibold w-7 h-7 sm-w-8 sm-h-8 flex items-center justify-center rounded-full ${isToday(date) ? 'bg-blue-600 text-white ring-2 ring-blue-200' : 'text-gray-800'}`;
        label.textContent = date.getDate();
        cell.append(label);
        grid.append(cell);
    }
}

function renderDayRow(date) {
    const isCurrentDay = isToday(date);
    const isPastDay = !isCurrentDay && date < new Date();
    const dayName = NORWEGIAN_DAY_NAMES[date.getDay()];
    const dayNumber = date.getDate();
    const monthName = NORWEGIAN_MONTH_NAMES[date.getMonth()];
    const row = document.createElement('div');
    row.className = `relative p-4 border rounded-2xl border-gray-200 ${isPastDay ? 'opacity-60 bg-gray-100' : 'bg-white'} ${isCurrentDay ? 'ring-2 ring-blue-500 ring-offset-2 shadow-md' : 'shadow-sm'}`;
    row.innerHTML = `
        <div class="flex items-start justify-between gap-3">
            <div class="flex-shrink-0">
                <div class="flex items-baseline gap-2-5">
                    <span class="text-3xl font-bold transition-all duration-300 ${isCurrentDay ? 'text-blue-600' : 'text-gray-900'}">
                        ${dayNumber}
                    </span>
                    <div class="flex flex-col">
                        <span class="text-sm font-semibold text-gray-900">${dayName}</span>
                        <span class="text-xs text-gray-500 capitalize">${monthName}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
    return row;
}

function renderWeekView() {
    const weekDaysList = document.getElementById('weekDaysList');
    weekDaysList.innerHTML = '';

    const weekStart = getWeekStart(currentDate, weekOffset);
    const weekNum = getWeekNumber(weekStart);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    // Determine which month to show in header (use the month of most days in the week)
    const weekMiddle = new Date(weekStart);
    weekMiddle.setDate(weekMiddle.getDate() + 3); // Middle of the week (Thursday)
    const headerMonth = NORWEGIAN_MONTHS[weekMiddle.getMonth()];

    // Update the mobile header month
    document.getElementById('mobileMonthName').textContent = headerMonth;

    document.getElementById('weekNumber').textContent = `Uke ${weekNum}`;
    const sameMonth = weekStart.getMonth() === weekEnd.getMonth();
    const startMonth = sameMonth ? '' : ' ' + NORWEGIAN_MONTH_NAMES[weekStart.getMonth()];
    document.getElementById('weekRange').textContent = `${weekStart.getDate()}.${startMonth} – ${weekEnd.getDate()}. ${NORWEGIAN_MONTH_NAMES[weekEnd.getMonth()]} ${weekEnd.getFullYear()}`;

    for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + i);
        weekDaysList.appendChild(renderDayRow(date));
    }
}

function updateHeader() {
    const monthName = NORWEGIAN_MONTHS[currentDate.getMonth()];
    const year = currentDate.getFullYear();
    document.getElementById('monthName').textContent = monthName;
    document.getElementById('yearName').textContent = year;
}


document.getElementById('prevMonthBtn').onclick = () => {
    currentDate = getPreviousMonth(currentDate);
    renderMonthGrid();
};
document.getElementById('nextMonthBtn').onclick = () => {
    currentDate = getNextMonth(currentDate);
    renderMonthGrid();
};
document.getElementById('prevWeekBtn').onclick = () => {
    weekOffset--;
    renderWeekView();
};
document.getElementById('nextWeekBtn').onclick = () => {
    weekOffset++;
    renderWeekView();
};

const notice = document.getElementById('siteNotice');
const toggles = document.querySelectorAll('.notice-toggle');
function setNoticeVisible(visible) {
    if (!visible && notice.contains(document.activeElement)) {
        for (const toggle of toggles) {
            if (toggle.offsetWidth) toggle.focus({preventScroll: true});
        }
    }
    notice.hidden = !visible;
    toggles.forEach(toggle => toggle.setAttribute('aria-expanded', String(visible)));
}
toggles.forEach(toggle => toggle.onclick = () => setNoticeVisible(notice.hidden));
document.getElementById('closeNotice').onclick = () => setNoticeVisible(false);
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') setNoticeVisible(false);
});

const themeSwitches = document.querySelectorAll('.toggle-switch input');
function setTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    themeSwitches.forEach(input => input.checked = dark);
}
try {
    setTheme(localStorage.getItem('theme') === 'dark');
} catch {
    setTheme(false);
}
themeSwitches.forEach(input => input.onchange = () => {
    setTheme(input.checked);
    try {
        localStorage.setItem('theme', input.checked ? 'dark' : 'light');
    } catch {
        // The switch still works when the browser blocks local storage.
    }
});

renderMonthGrid();
renderWeekView();
