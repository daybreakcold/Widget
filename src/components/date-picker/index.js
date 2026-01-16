/**
 * DatePicker 日期选择器组件
 */

const WDatePicker = {
  name: 'WDatePicker',
  props: {
    value: [Date, String, Array],
    type: { type: String, default: 'date', validator: v => ['year', 'month', 'date', 'dates', 'week', 'datetime', 'datetimerange', 'daterange', 'monthrange'].includes(v) },
    format: { type: String, default: 'yyyy-MM-dd' },
    valueFormat: String,
    placeholder: { type: String, default: '选择日期' },
    startPlaceholder: { type: String, default: '开始日期' },
    endPlaceholder: { type: String, default: '结束日期' },
    disabled: Boolean,
    clearable: { type: Boolean, default: true },
    size: String,
    editable: { type: Boolean, default: true },
    readonly: Boolean,
    rangeSeparator: { type: String, default: '至' }
  },
  data() {
    return { visible: false, currentDate: new Date(), selectedDate: null };
  },
  computed: {
    isRange() { return this.type.includes('range'); },
    displayValue() {
      if (!this.value) return '';
      if (this.isRange && Array.isArray(this.value)) {
        return `${this.formatDate(this.value[0])} ${this.rangeSeparator} ${this.formatDate(this.value[1])}`;
      }
      return this.formatDate(this.value);
    },
    year() { return this.currentDate.getFullYear(); },
    month() { return this.currentDate.getMonth(); },
    days() {
      const days = [];
      const firstDay = new Date(this.year, this.month, 1);
      const lastDay = new Date(this.year, this.month + 1, 0);
      const startDay = firstDay.getDay();
      // 上个月的天数
      const prevMonthLastDay = new Date(this.year, this.month, 0).getDate();
      for (let i = startDay - 1; i >= 0; i--) {
        days.push({ day: prevMonthLastDay - i, type: 'prev', date: new Date(this.year, this.month - 1, prevMonthLastDay - i) });
      }
      // 当前月
      for (let i = 1; i <= lastDay.getDate(); i++) {
        days.push({ day: i, type: 'current', date: new Date(this.year, this.month, i) });
      }
      // 下个月
      const remaining = 42 - days.length;
      for (let i = 1; i <= remaining; i++) {
        days.push({ day: i, type: 'next', date: new Date(this.year, this.month + 1, i) });
      }
      return days;
    },
    weeks() {
      const weeks = [];
      for (let i = 0; i < 6; i++) {
        weeks.push(this.days.slice(i * 7, (i + 1) * 7));
      }
      return weeks;
    }
  },
  methods: {
    formatDate(date) {
      if (!date) return '';
      const d = new Date(date);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return this.format.replace('yyyy', year).replace('MM', month).replace('dd', day);
    },
    parseDate(str) {
      if (!str) return null;
      const parts = str.split(/[-/]/);
      if (parts.length === 3) {
        return new Date(parts[0], parts[1] - 1, parts[2]);
      }
      return null;
    },
    prevMonth() { this.currentDate = new Date(this.year, this.month - 1, 1); },
    nextMonth() { this.currentDate = new Date(this.year, this.month + 1, 1); },
    prevYear() { this.currentDate = new Date(this.year - 1, this.month, 1); },
    nextYear() { this.currentDate = new Date(this.year + 1, this.month, 1); },
    selectDate(dayObj) {
      if (dayObj.type === 'prev') this.prevMonth();
      else if (dayObj.type === 'next') this.nextMonth();
      this.$emit('input', dayObj.date);
      this.$emit('change', dayObj.date);
      this.visible = false;
    },
    isSelected(dayObj) {
      if (!this.value) return false;
      const selected = new Date(this.value);
      return dayObj.date.toDateString() === selected.toDateString();
    },
    isToday(dayObj) {
      return dayObj.date.toDateString() === new Date().toDateString();
    },
    handleClear(e) {
      e.stopPropagation();
      this.$emit('input', null);
      this.$emit('change', null);
    },
    togglePanel() {
      if (this.disabled || this.readonly) return;
      this.visible = !this.visible;
    }
  },
  render(h) {
    const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

    const input = h('div', { class: 'w-date-picker__input', on: { click: this.togglePanel } }, [
      h('span', { class: 'w-date-picker__prefix' }, '📅'),
      h('input', {
        class: 'w-date-picker__inner',
        attrs: { type: 'text', placeholder: this.placeholder, readonly: !this.editable, disabled: this.disabled },
        domProps: { value: this.displayValue }
      }),
      this.clearable && this.value ? h('span', { class: 'w-date-picker__clear', on: { click: this.handleClear } }, '×') : null
    ]);

    const header = h('div', { class: 'w-date-picker__header' }, [
      h('button', { class: 'w-date-picker__prev-year', on: { click: this.prevYear } }, '«'),
      h('button', { class: 'w-date-picker__prev-month', on: { click: this.prevMonth } }, '‹'),
      h('span', { class: 'w-date-picker__title' }, `${this.year}年 ${this.month + 1}月`),
      h('button', { class: 'w-date-picker__next-month', on: { click: this.nextMonth } }, '›'),
      h('button', { class: 'w-date-picker__next-year', on: { click: this.nextYear } }, '»')
    ]);

    const weekHeader = h('div', { class: 'w-date-picker__week-header' },
      weekDays.map(d => h('span', { key: d, class: 'w-date-picker__week-day' }, d))
    );

    const body = h('div', { class: 'w-date-picker__body' },
      this.weeks.map((week, i) => h('div', { key: i, class: 'w-date-picker__row' },
        week.map(dayObj => h('span', {
          key: dayObj.day + dayObj.type,
          class: ['w-date-picker__cell', `is-${dayObj.type}`, { 'is-selected': this.isSelected(dayObj), 'is-today': this.isToday(dayObj) }],
          on: { click: () => this.selectDate(dayObj) }
        }, dayObj.day))
      ))
    );

    const panel = h('transition', { props: { name: 'w-date-picker-dropdown' } }, [
      h('div', { class: 'w-date-picker__panel', directives: [{ name: 'show', value: this.visible }] }, [header, weekHeader, body])
    ]);

    return h('div', { class: ['w-date-picker', { 'is-disabled': this.disabled }], directives: [{ name: 'click-outside', value: () => { this.visible = false; } }] }, [input, panel]);
  }
};

WDatePicker.install = function(Vue) { Vue.component(WDatePicker.name, WDatePicker); };
export default WDatePicker;
