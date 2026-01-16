/**
 * TimePicker 时间选择器
 */

const WTimePicker = {
  name: 'WTimePicker',
  props: {
    value: [String, Date],
    placeholder: { type: String, default: '选择时间' },
    disabled: Boolean,
    clearable: { type: Boolean, default: true },
    format: { type: String, default: 'HH:mm:ss' },
    valueFormat: String,
    readonly: Boolean,
    editable: { type: Boolean, default: true },
    disabledHours: Function,
    disabledMinutes: Function,
    disabledSeconds: Function,
    selectableRange: [String, Array],
    arrowControl: Boolean
  },
  data() {
    return {
      visible: false,
      hours: 0,
      minutes: 0,
      seconds: 0
    };
  },
  computed: {
    displayValue() {
      if (!this.value) return '';
      const date = typeof this.value === 'string' ? this.parseTime(this.value) : this.value;
      return this.formatTime(date);
    },
    hoursList() {
      const list = [];
      for (let i = 0; i < 24; i++) {
        list.push({ value: i, disabled: this.disabledHours ? this.disabledHours().includes(i) : false });
      }
      return list;
    },
    minutesList() {
      const list = [];
      for (let i = 0; i < 60; i++) {
        list.push({ value: i, disabled: this.disabledMinutes ? this.disabledMinutes(this.hours).includes(i) : false });
      }
      return list;
    },
    secondsList() {
      const list = [];
      for (let i = 0; i < 60; i++) {
        list.push({ value: i, disabled: this.disabledSeconds ? this.disabledSeconds(this.hours, this.minutes).includes(i) : false });
      }
      return list;
    }
  },
  watch: {
    value: { immediate: true, handler(val) { this.parseCurrentValue(val); } }
  },
  methods: {
    parseCurrentValue(val) {
      if (!val) {
        this.hours = 0;
        this.minutes = 0;
        this.seconds = 0;
        return;
      }
      const date = typeof val === 'string' ? this.parseTime(val) : val;
      this.hours = date.getHours();
      this.minutes = date.getMinutes();
      this.seconds = date.getSeconds();
    },
    parseTime(str) {
      const parts = str.split(':').map(Number);
      const date = new Date();
      date.setHours(parts[0] || 0, parts[1] || 0, parts[2] || 0, 0);
      return date;
    },
    formatTime(date) {
      const h = String(date.getHours()).padStart(2, '0');
      const m = String(date.getMinutes()).padStart(2, '0');
      const s = String(date.getSeconds()).padStart(2, '0');
      return this.format.replace('HH', h).replace('mm', m).replace('ss', s);
    },
    toggleDropdown() {
      if (this.disabled || this.readonly) return;
      this.visible = !this.visible;
    },
    selectHour(hour) {
      if (hour.disabled) return;
      this.hours = hour.value;
      this.emitValue();
    },
    selectMinute(minute) {
      if (minute.disabled) return;
      this.minutes = minute.value;
      this.emitValue();
    },
    selectSecond(second) {
      if (second.disabled) return;
      this.seconds = second.value;
      this.emitValue();
    },
    emitValue() {
      const date = new Date();
      date.setHours(this.hours, this.minutes, this.seconds, 0);
      const value = this.valueFormat ? this.formatTime(date) : date;
      this.$emit('input', value);
      this.$emit('change', value);
    },
    handleClear() {
      this.$emit('input', null);
      this.$emit('change', null);
      this.$emit('clear');
    },
    confirm() {
      this.visible = false;
    }
  },
  render(h) {
    const input = h('div', {
      class: ['w-time-picker__input', { 'is-focus': this.visible }],
      on: { click: this.toggleDropdown }
    }, [
      h('span', { class: 'w-time-picker__value' }, this.displayValue || h('span', { class: 'w-time-picker__placeholder' }, this.placeholder)),
      this.clearable && this.value
        ? h('span', { class: 'w-time-picker__clear', on: { click: e => { e.stopPropagation(); this.handleClear(); } } }, '×')
        : h('span', { class: 'w-time-picker__icon' }, '🕐')
    ]);

    const renderColumn = (list, selected, onSelect) => h('ul', { class: 'w-time-picker__column' },
      list.map(item =>
        h('li', {
          class: ['w-time-picker__cell', { 'is-selected': item.value === selected, 'is-disabled': item.disabled }],
          key: item.value,
          on: { click: () => onSelect(item) }
        }, String(item.value).padStart(2, '0'))
      )
    );

    const panel = this.visible ? h('div', { class: 'w-time-picker__panel' }, [
      h('div', { class: 'w-time-picker__spinner' }, [
        renderColumn(this.hoursList, this.hours, this.selectHour),
        renderColumn(this.minutesList, this.minutes, this.selectMinute),
        this.format.includes('ss') ? renderColumn(this.secondsList, this.seconds, this.selectSecond) : null
      ]),
      h('div', { class: 'w-time-picker__footer' }, [
        h('button', { class: 'w-time-picker__btn', on: { click: this.confirm } }, '确定')
      ])
    ]) : null;

    return h('div', { class: ['w-time-picker', { 'is-disabled': this.disabled }] }, [input, panel]);
  }
};

WTimePicker.install = function(Vue) { Vue.component(WTimePicker.name, WTimePicker); };
export default WTimePicker;
