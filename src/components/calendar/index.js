/**
 * Calendar 日历组件
 */

const WCalendar = {
  name: 'WCalendar',
  props: {
    value: [Date, String, Number],
    range: Array,
    firstDayOfWeek: { type: Number, default: 0 }
  },
  data() {
    const now = this.value ? new Date(this.value) : new Date();
    return {
      currentDate: now,
      currentYear: now.getFullYear(),
      currentMonth: now.getMonth(),
      mode: 'month'
    };
  },
  computed: {
    weekDays() {
      const days = ['日', '一', '二', '三', '四', '五', '六'];
      return [...days.slice(this.firstDayOfWeek), ...days.slice(0, this.firstDayOfWeek)];
    },
    monthDays() {
      const days = [];
      const year = this.currentYear;
      const month = this.currentMonth;
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      const startDay = firstDay.getDay();
      const endDate = lastDay.getDate();

      // Previous month days
      const prevMonthLastDay = new Date(year, month, 0).getDate();
      for (let i = startDay - this.firstDayOfWeek; i > 0; i--) {
        days.push({ day: prevMonthLastDay - i + 1, type: 'prev-month', date: new Date(year, month - 1, prevMonthLastDay - i + 1) });
      }

      // Current month days
      for (let i = 1; i <= endDate; i++) {
        days.push({ day: i, type: 'current-month', date: new Date(year, month, i) });
      }

      // Next month days
      const remaining = 42 - days.length;
      for (let i = 1; i <= remaining; i++) {
        days.push({ day: i, type: 'next-month', date: new Date(year, month + 1, i) });
      }

      return days;
    },
    headerTitle() {
      return `${this.currentYear}年 ${this.currentMonth + 1}月`;
    }
  },
  methods: {
    prevMonth() {
      if (this.currentMonth === 0) {
        this.currentYear--;
        this.currentMonth = 11;
      } else {
        this.currentMonth--;
      }
    },
    nextMonth() {
      if (this.currentMonth === 11) {
        this.currentYear++;
        this.currentMonth = 0;
      } else {
        this.currentMonth++;
      }
    },
    prevYear() { this.currentYear--; },
    nextYear() { this.currentYear++; },
    today() {
      const now = new Date();
      this.currentYear = now.getFullYear();
      this.currentMonth = now.getMonth();
      this.selectDate({ day: now.getDate(), type: 'current-month', date: now });
    },
    selectDate(day) {
      if (day.type === 'prev-month') this.prevMonth();
      else if (day.type === 'next-month') this.nextMonth();
      this.currentDate = day.date;
      this.$emit('input', day.date);
      this.$emit('change', day.date);
    },
    isSelected(day) {
      if (!this.currentDate) return false;
      return day.date.toDateString() === this.currentDate.toDateString();
    },
    isToday(day) {
      return day.date.toDateString() === new Date().toDateString();
    }
  },
  render(h) {
    const header = h('div', { class: 'w-calendar__header' }, [
      h('div', { class: 'w-calendar__nav' }, [
        h('button', { class: 'w-calendar__btn', on: { click: this.prevYear } }, '<<'),
        h('button', { class: 'w-calendar__btn', on: { click: this.prevMonth } }, '<'),
        h('span', { class: 'w-calendar__title' }, this.headerTitle),
        h('button', { class: 'w-calendar__btn', on: { click: this.nextMonth } }, '>'),
        h('button', { class: 'w-calendar__btn', on: { click: this.nextYear } }, '>>')
      ]),
      h('button', { class: 'w-calendar__today-btn', on: { click: this.today } }, '今天')
    ]);

    const weekRow = h('div', { class: 'w-calendar__week' },
      this.weekDays.map(day => h('span', { class: 'w-calendar__week-day', key: day }, day))
    );

    const days = h('div', { class: 'w-calendar__days' },
      this.monthDays.map((day, index) => {
        const cellClass = ['w-calendar__day', `is-${day.type}`, { 'is-selected': this.isSelected(day), 'is-today': this.isToday(day) }];
        const cellContent = this.$scopedSlots.dateCell
          ? this.$scopedSlots.dateCell({ date: day.date, data: { day: day.day, type: day.type } })
          : h('span', { class: 'w-calendar__day-number' }, day.day);
        return h('div', { class: cellClass, key: index, on: { click: () => this.selectDate(day) } }, [cellContent]);
      })
    );

    return h('div', { class: 'w-calendar' }, [header, weekRow, days]);
  }
};

WCalendar.install = function(Vue) { Vue.component(WCalendar.name, WCalendar); };
export default WCalendar;
