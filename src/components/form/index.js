/**
 * Form 表单组件
 */

const WForm = {
  name: 'WForm',
  provide() { return { wForm: this }; },
  props: {
    model: Object,
    rules: Object,
    labelPosition: { type: String, default: 'right', validator: v => ['left', 'right', 'top'].includes(v) },
    labelWidth: String,
    labelSuffix: { type: String, default: '' },
    inline: Boolean,
    inlineMessage: Boolean,
    statusIcon: Boolean,
    showMessage: { type: Boolean, default: true },
    size: String,
    disabled: Boolean,
    validateOnRuleChange: { type: Boolean, default: true },
    hideRequiredAsterisk: Boolean
  },
  data() { return { fields: [] }; },
  computed: {
    classes() {
      return ['w-form', `w-form--label-${this.labelPosition}`, { 'w-form--inline': this.inline }];
    }
  },
  methods: {
    addField(field) { this.fields.push(field); },
    removeField(field) {
      const index = this.fields.indexOf(field);
      if (index > -1) this.fields.splice(index, 1);
    },
    validate(callback) {
      let valid = true;
      let count = 0;
      if (this.fields.length === 0 && callback) { callback(true); return; }
      this.fields.forEach(field => {
        field.validate('', errors => {
          if (errors) valid = false;
          if (++count === this.fields.length && callback) callback(valid);
        });
      });
      if (!callback) {
        return new Promise((resolve, reject) => {
          this.validate(isValid => { isValid ? resolve() : reject(new Error('Validation failed')); });
        });
      }
    },
    validateField(props, callback) {
      const fields = [].concat(props);
      this.fields.filter(f => fields.includes(f.prop)).forEach(f => f.validate('', callback));
    },
    resetFields() { this.fields.forEach(f => f.resetField()); },
    clearValidate(props = []) {
      const fields = props.length ? this.fields.filter(f => props.includes(f.prop)) : this.fields;
      fields.forEach(f => f.clearValidate());
    }
  },
  render(h) { return h('form', { class: this.classes }, this.$slots.default); }
};

const WFormItem = {
  name: 'WFormItem',
  inject: { wForm: { default: null } },
  props: {
    label: String,
    labelWidth: String,
    prop: String,
    required: { type: Boolean, default: undefined },
    rules: [Object, Array],
    error: String,
    showMessage: { type: Boolean, default: true },
    inlineMessage: Boolean,
    size: String
  },
  data() { return { validateState: '', validateMessage: '', initialValue: null }; },
  computed: {
    form() { return this.wForm; },
    labelStyle() {
      const style = {};
      const labelWidth = this.labelWidth || (this.form && this.form.labelWidth);
      if (labelWidth) style.width = labelWidth;
      return style;
    },
    contentStyle() {
      const style = {};
      if (this.form && this.form.labelPosition === 'top') return style;
      const labelWidth = this.labelWidth || (this.form && this.form.labelWidth);
      if (labelWidth) style.marginLeft = labelWidth;
      return style;
    },
    fieldValue() {
      if (!this.form || !this.form.model || !this.prop) return;
      return this.form.model[this.prop];
    },
    isRequired() {
      if (this.required !== undefined) return this.required;
      const rules = this.getRules();
      return rules.some(r => r.required);
    }
  },
  watch: {
    error: { immediate: true, handler(val) { this.validateMessage = val; this.validateState = val ? 'error' : ''; } }
  },
  mounted() {
    if (this.prop) {
      this.form && this.form.addField(this);
      this.initialValue = this.fieldValue;
    }
  },
  beforeDestroy() { this.form && this.form.removeField(this); },
  methods: {
    getRules() {
      const formRules = this.form && this.form.rules;
      const selfRules = this.rules;
      const propRules = formRules && this.prop ? formRules[this.prop] : [];
      return [].concat(selfRules || propRules || []);
    },
    validate(trigger, callback = () => {}) {
      const rules = this.getRules().filter(r => !trigger || !r.trigger || r.trigger === trigger);
      if (!rules.length) { callback(); return; }
      this.validateState = 'validating';
      const value = this.fieldValue;
      let valid = true;
      rules.forEach(rule => {
        if (rule.required && (value === undefined || value === null || value === '')) {
          valid = false;
          this.validateMessage = rule.message || `${this.label || this.prop} is required`;
        } else if (rule.min !== undefined && String(value).length < rule.min) {
          valid = false;
          this.validateMessage = rule.message || `Minimum length is ${rule.min}`;
        } else if (rule.max !== undefined && String(value).length > rule.max) {
          valid = false;
          this.validateMessage = rule.message || `Maximum length is ${rule.max}`;
        } else if (rule.pattern && !rule.pattern.test(value)) {
          valid = false;
          this.validateMessage = rule.message || 'Pattern mismatch';
        } else if (rule.validator) {
          rule.validator(rule, value, err => {
            if (err) { valid = false; this.validateMessage = err.message || err; }
          });
        }
      });
      this.validateState = valid ? 'success' : 'error';
      callback(valid ? null : this.validateMessage);
    },
    resetField() {
      this.validateState = '';
      this.validateMessage = '';
      if (this.form && this.form.model && this.prop) {
        this.form.model[this.prop] = this.initialValue;
      }
    },
    clearValidate() { this.validateState = ''; this.validateMessage = ''; }
  },
  render(h) {
    const labelNode = this.label || this.$slots.label ? h('label', { class: 'w-form-item__label', style: this.labelStyle }, [
      this.$slots.label || (this.label + (this.form && this.form.labelSuffix || ''))
    ]) : null;

    const contentNode = h('div', { class: 'w-form-item__content', style: this.contentStyle }, [
      this.$slots.default,
      (this.showMessage && this.form && this.form.showMessage && this.validateState === 'error')
        ? h('div', { class: 'w-form-item__error' }, this.validateMessage) : null
    ]);

    return h('div', {
      class: ['w-form-item', `is-${this.validateState}`, { 'is-required': this.isRequired, 'is-error': this.validateState === 'error' }]
    }, [labelNode, contentNode]);
  }
};

WForm.install = function(Vue) {
  Vue.component(WForm.name, WForm);
  Vue.component(WFormItem.name, WFormItem);
};

export { WForm, WFormItem };
export default WForm;
