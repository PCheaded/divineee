(function() {
  const monthYearEl = document.getElementById('monthYear');
  const daysGrid = document.getElementById('daysGrid');
  const prevMonthBtn = document.getElementById('prevMonth');
  const nextMonthBtn = document.getElementById('nextMonth');

  // Элементы левой панели
  const dayInfo = document.getElementById('dayInfo');
  const dayInfoDate = document.getElementById('dayInfoDate');
  const dayInfoHoliday = document.getElementById('dayInfoHoliday');
  const clockTime = document.getElementById('clockTime');
  const clockDate = document.getElementById('clockDate');

  let currentDate = new Date();
  let currentMonth = currentDate.getMonth();
  let currentYear = currentDate.getFullYear();

  // Выбранный день (по умолчанию — сегодня)
  let selectedDate = new Date();
  selectedDate.setHours(0, 0, 0, 0);

  const monthNames = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];

  const monthNamesGenitive = [
    'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
  ];

  // ============================================================
  // ХРИСТИАНСКИЕ ПРАЗДНИКИ
  // ============================================================
  const FIXED_HOLIDAYS = {
    '01-01': { name: 'Обрезание Господне', type: 'great' },
    '01-06': { name: 'Богоявление (Крещение)', type: 'great' },
    '01-07': { name: 'Собор Иоанна Предтечи', type: 'saint' },
    '01-25': { name: 'Татьянин день (мученица Татиана)', type: 'saint' },
    '02-02': { name: 'Сретение Господне', type: 'great' },
    '02-15': { name: 'Сретение (катол.)', type: 'great' },
    '03-25': { name: 'Благовещение Пресвятой Богородицы', type: 'great' },
    '04-23': { name: 'День святого Георгия', type: 'saint' },
    '04-25': { name: 'День святого Марка', type: 'apostle' },
    '05-08': { name: 'День апостола Иоанна Богослова', type: 'apostle' },
    '05-14': { name: 'День святого Матфия', type: 'apostle' },
    '05-21': { name: 'День апостола Иакова', type: 'apostle' },
    '06-24': { name: 'Рождество Иоанна Предтечи', type: 'great' },
    '06-29': { name: 'День апостолов Петра и Павла', type: 'apostle' },
    '06-30': { name: 'Собор двенадцати апостолов', type: 'apostle' },
    '07-15': { name: 'День святого Владимира', type: 'saint' },
    '07-20': { name: 'День пророка Илии', type: 'saint' },
    '07-22': { name: 'День Марии Магдалины', type: 'saint' },
    '08-06': { name: 'Преображение Господне', type: 'great' },
    '08-15': { name: 'Успение Пресвятой Богородицы', type: 'great' },
    '08-29': { name: 'Усекновение главы Иоанна Предтечи', type: 'great' },
    '09-08': { name: 'Рождество Пресвятой Богородицы', type: 'great' },
    '09-14': { name: 'Воздвижение Креста Господня', type: 'great' },
    '09-21': { name: 'День апостола Матфея', type: 'apostle' },
    '09-29': { name: 'День архангела Михаила', type: 'angel' },
    '09-30': { name: 'День ангелов-хранителей', type: 'angel' },
    '10-01': { name: 'Покров Пресвятой Богородицы', type: 'great' },
    '10-02': { name: 'Рождение Сошедшей', type: 'special' },
    '10-18': { name: 'День апостола и евангелиста Луки', type: 'apostle' },
    '10-28': { name: 'День апостола Симона', type: 'apostle' },
    '11-01': { name: 'Собор святых ангелов', type: 'angel' },
    '11-08': { name: 'Собор архангела Михаила', type: 'angel' },
    '11-21': { name: 'Введение во храм Пресвятой Богородицы', type: 'great' },
    '11-30': { name: 'День апостола Андрея Первозванного', type: 'apostle' },
    '12-06': { name: 'День святителя Николая', type: 'saint' },
    '12-13': { name: 'День апостола Андрея', type: 'apostle' },
    '12-25': { name: 'Рождество Христово', type: 'great' },
    '12-26': { name: 'Собор Пресвятой Богородицы', type: 'great' },
    '12-27': { name: 'День апостола Иоанна Богослова', type: 'apostle' }
  };

  function getMovableHolidays(year) {
    const result = {};
    const easter = computeOrthodoxEaster(year);
    if (!easter) return result;

    function add(offsetDays, name, type) {
      const d = new Date(easter);
      d.setDate(d.getDate() + offsetDays);
      const key = pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
      result[key] = { name, type };
    }

    add(-7, 'Вход Господень в Иерусалим (Вербное воскресенье)', 'great');
    add(0, 'Пасха (Воскресение Христово)', 'great');
    add(7, 'Антипасха (Фомино воскресенье)', 'great');
    add(39, 'Вознесение Господне', 'great');
    add(49, 'День Святой Троицы', 'great');
    add(50, 'День Святого Духа', 'great');

    return result;
  }

  function computeOrthodoxEaster(year) {
    const a = year % 4;
    const b = year % 7;
    const c = year % 19;
    const d = (19 * c + 15) % 30;
    const e = (2 * a + 4 * b - d + 34) % 7;
    const month = Math.floor((d + e + 114) / 31);
    const day = ((d + e + 114) % 31) + 1;

    const julianDate = new Date(year, month - 1, day);
    julianDate.setDate(julianDate.getDate() + 13);
    return julianDate;
  }

  function pad2(n) { return String(n).padStart(2, '0'); }

  function getHoliday(month, day, year) {
    const key = pad2(month + 1) + '-' + pad2(day);
    const fixed = FIXED_HOLIDAYS[key];
    const movable = getMovableHolidays(year)[key];
    return movable || fixed || null;
  }

  // ============================================================
  // ОБНОВЛЕНИЕ ИНФОРМАЦИИ О ДНЕ
  // ============================================================
  function updateDayInfo(date) {
    if (!dayInfo || !dayInfoDate || !dayInfoHoliday) return;

    const d = date || new Date();
    const holiday = getHoliday(d.getMonth(), d.getDate(), d.getFullYear());

    dayInfo.classList.remove('holiday', 'holiday-special', 'holiday-great', 'holiday-apostle', 'holiday-angel', 'holiday-saint');

    dayInfoDate.textContent = `${d.getDate()} ${monthNamesGenitive[d.getMonth()]} ${d.getFullYear()}`;

    if (holiday) {
      dayInfoHoliday.textContent = holiday.name;
      dayInfo.classList.add('holiday');
      if (holiday.type === 'special') {
        dayInfo.classList.add('holiday-special');
      } else {
        dayInfo.classList.add('holiday-' + holiday.type);
      }
    } else {
      dayInfoHoliday.textContent = 'Обычный день';
    }
  }

  // ============================================================
  // ОТРИСОВКА КАЛЕНДАРЯ
  // ============================================================
  function renderCalendar(month, year) {
    monthYearEl.textContent = `${monthNames[month]} ${year}`;

    const firstDayOfMonth = new Date(year, month, 1);
    let startDay = firstDayOfMonth.getDay();
    startDay = (startDay === 0) ? 6 : startDay - 1;

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const today = new Date();
    const todayDate = today.getDate();
    const todayMonth = today.getMonth();
    const todayYear = today.getFullYear();

    let cells = [];

    for (let i = startDay - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      cells.push({ day, type: 'other-month', month: month - 1, year });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const isToday = (d === todayDate && month === todayMonth && year === todayYear);
      cells.push({ day: d, type: isToday ? 'today' : 'current', month, year });
    }

    const totalCells = 42;
    const remaining = totalCells - cells.length;
    for (let i = 1; i <= remaining; i++) {
      cells.push({ day: i, type: 'other-month', month: month + 1, year });
    }

    daysGrid.innerHTML = '';
    cells.forEach(cell => {
      const dayDiv = document.createElement('div');
      dayDiv.classList.add('day-cell');
      if (cell.type === 'other-month') dayDiv.classList.add('other-month');
      if (cell.type === 'today') dayDiv.classList.add('today');
      dayDiv.textContent = cell.day;

      // Корректируем месяц/год для дней соседних месяцев
      let monthForHoliday = cell.month;
      let yearForHoliday = cell.year;
      if (cell.type === 'other-month') {
        if (cell.month < 0) { monthForHoliday = 11; yearForHoliday = year - 1; }
        if (cell.month > 11) { monthForHoliday = 0; yearForHoliday = year + 1; }
      }

      // Праздник
      const holiday = getHoliday(monthForHoliday, cell.day, yearForHoliday);
      if (holiday) {
        dayDiv.classList.add('holiday');
        dayDiv.classList.add('holiday-' + holiday.type);
        dayDiv.dataset.holiday = holiday.name;
        dayDiv.title = holiday.name;
        dayDiv.setAttribute('aria-label', `${cell.day} — ${holiday.name}`);
      }

      // Проверка, выбран ли этот день
      if (selectedDate &&
          selectedDate.getDate() === cell.day &&
          selectedDate.getMonth() === monthForHoliday &&
          selectedDate.getFullYear() === yearForHoliday) {
        dayDiv.classList.add('selected');
      }

      // Клик — выбор дня
      dayDiv.addEventListener('click', () => {
        // Если день из соседнего месяца — переключаем календарь на этот месяц
        if (cell.type === 'other-month') {
          if (cell.month < 0) {
            currentMonth = 11;
            currentYear = year - 1;
          } else if (cell.month > 11) {
            currentMonth = 0;
            currentYear = year + 1;
          }
          renderCalendar(currentMonth, currentYear);
        }

        // Устанавливаем выбранную дату
        selectedDate = new Date(yearForHoliday, monthForHoliday, cell.day);
        updateDayInfo(selectedDate);

        // Перерисовываем подсветку выбранного
        daysGrid.querySelectorAll('.day-cell.selected').forEach(el => el.classList.remove('selected'));
        dayDiv.classList.add('selected');
      });

      daysGrid.appendChild(dayDiv);
    });
  }

  // ============================================================
  // ЧАСЫ (локальное время устройства)
  // ============================================================
  function updateClock() {
    if (!clockTime || !clockDate) return;
    const now = new Date();
    const h = pad2(now.getHours());
    const m = pad2(now.getMinutes());
    const s = pad2(now.getSeconds());
    clockTime.textContent = `${h}:${m}:${s}`;
    clockDate.textContent = `${now.getDate()} ${monthNamesGenitive[now.getMonth()]} ${now.getFullYear()}`;
  }

  // ============================================================
  // НАВИГАЦИЯ ПО МЕСЯЦАМ
  // ============================================================
  prevMonthBtn.addEventListener('click', () => {
    currentMonth--;
    if (currentMonth < 0) { currentMonth = 11; currentYear--; }
    renderCalendar(currentMonth, currentYear);
  });

  nextMonthBtn.addEventListener('click', () => {
    currentMonth++;
    if (currentMonth > 11) { currentMonth = 0; currentYear++; }
    renderCalendar(currentMonth, currentYear);
  });

  // ============================================================
  // ИНИЦИАЛИЗАЦИЯ
  // ============================================================
  renderCalendar(currentMonth, currentYear);
  updateDayInfo(selectedDate); // сегодняшний день
  updateClock();
  setInterval(updateClock, 1000);
})();
