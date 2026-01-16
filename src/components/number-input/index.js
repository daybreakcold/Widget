/**
 * NumberInput 数字输入框
 */

const WNumberInput = {
  name: 'WNumberInput',
  props: {
    value: Number,
    min: { type: Number, default: -Infinity },
    max: { type: Number, default: Infinity },
    step: { type: Number, default: 1 },
    stepStrictly: Boolean,
    precision: Number,
    disabled: Boolean,
    size: String,
    controls: { type: Boolean, default: true },
    controlsPosition: String,
    placeholder: String
  },
  data() {
    return { currentValue: this.value, userInput: null };
  },
  computed: {
    displayValue() {
      if (this.userInput !== null) return this.userInput;
      let value = this.currentValue;
      if (typeof value === 'number' && this.precision !== undefined) {
        value = value.toFixed(this.precision);
      }
      return value;
    },
    minDisabled() {
      return this.currentValue <= this.min;
    },
    maxDisabled() {
      return this.currentValue >= this.max;
    },
    classes() {
      return [
        'w-number-input',
        this.size ? `w-number-input--${this.size}` : '',
        { 'is-disabled': this.disabled, 'is-without-controls': !this.controls, 'is-controls-right': this.controlsPosition === 'right' }
      ];
    }
  },
  watch: {
    value: { immediate: true, handler(val) { this.setCurrentValue(val); } }
  },
  methods: {
    setCurrentValue(val) {
      const oldVal = this.currentValue;
      if (typeof val === 'number' && this.precision !== undefined) {
        val = parseFloat(val.toFixed(this.precision));
      }
      if (val >= this.max) val = this.max;
      if (val <= this.min) val = this.min;
      if (oldVal === val) return;
      this.currentValue = val;
      this.userInput = null;
    },
    handleInput(e) {
      this.userInput = e.target.value;
    },
    handleChange(e) {
      const value = e.target.value;
      let newVal = value === '' ? undefined : Number(value);
      if (!isNaN(newVal) || value === '') {
        if (newVal !== undefined) {
          if (this.stepStrictly) {
            const stepPrecision = this.getPrecision(this.step);
            const precisionFactor = Math.pow(10, stepPrecision);
            newVal = Math.round(newVal / this.step) * precisionFactor * this.step / precisionFactor;
          }
        }
        this.setCurrentValue(newVal);
        this.$emit('input', this.currentValue);
        this.$emit('change', this.currentValue);
      }
      this.userInput = null;
    },
    getPrecision(value) {
      const valueStr = value.toString();
      const dotPosition = valueStr.indexOf('.');
      return dotPosition === -1 ? 0 : valueStr.length - dotPosition - 1;
    },
    increase() {
      if (this.disabled || this.maxDisabled) return;
      const value = this.currentValue || 0;
      const newVal = this.toPrecision(value + this.step);
      this.setCurrentValue(newVal);
      this.$emit('input', this.currentValue);
      this.$emit('change', this.currentValue);
    },
    decrease() {
      if (this.disabled || this.minDisabled) return;
      const value = this.currentValue || 0;
      const newVal = this.toPrecision(value - this.step);
      this.setCurrentValue(newVal);
      this.$emit('input', this.currentValue);
      this.$emit('change', this.currentValue);
    },
    toPrecision(num) {
      if (this.precision !== undefined) {
        return parseFloat(num.toFixed(this.precision));
      }
      return num;
    }
  },
  render(h) {
    const decreaseBtn = this.controls ? h('span', {
      class: ['w-number-input__decrease', { 'is-disabled': this.minDisabled }],
      on: { click: this.decrease }
    }, '−') : null;

    const increaseBtn = this.controls ? h('span', {
      class: ['w-number-input__increase', { 'is-disabled': this.maxDisabled }],
      on: { click: this.increase }
    }, '+') : null;

    const input = h('input', {
      class: 'w-number-input__inner',
      attrs: {
        type: 'text',
        placeholder: this.placeholder,
        disabled: this.disabled,
        max: this.max,
        min: this.min
      },
      domProps: { value: this.displayValue },
      on: {
        input: this.handleInput,
        change: this.handleChange,
        blur: this.handleChange
      }
    });

    return h('div', { class: this.classes }, [decreaseBtn, input, increaseBtn]);
  }
};

WNumberInput.install = function(Vue) { Vue.component(WNumberInput.name, WNumberInput); };
export default WNumberInput;
