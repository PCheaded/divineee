(function() {
  const monthYearEl = document.getElementById('monthYear');
  const daysGrid = document.getElementById('daysGrid');
  const prevMonthBtn = document.getElementById('prevMonth');
  const nextMonthBtn = document.getElementById('nextMonth');

  let currentDate = new Date();
  let currentMonth = currentDate.getMonth();
  let currentYear = currentDate.getFullYear();

  const monthNames = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];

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
      cells.push({ day, type: 'other-month' });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const isToday = (d === todayDate && month === todayMonth && year === todayYear);
      cells.push({ day: d, type: isToday ? 'today' : 'current' });
    }

    const totalCells = 42;
    const remaining = totalCells - cells.length;
    for (let i = 1; i <= remaining; i++) {
      cells.push({ day: i, type: 'other-month' });
    }

    daysGrid.innerHTML = '';
    cells.forEach(cell => {
      const dayDiv = document.createElement('div');
      dayDiv.classList.add('day-cell');
      if (cell.type === 'other-month') dayDiv.classList.add('other-month');
      if (cell.type === 'today') dayDiv.classList.add('today');
      dayDiv.textContent = cell.day;
      daysGrid.appendChild(dayDiv);
    });
  }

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

  renderCalendar(currentMonth, currentYear);
})();