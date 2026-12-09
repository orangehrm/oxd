<template>
  <div :class="classes">
    <!-- Inline label slot -->
    <div
      v-if="$slots.topOfInput"
      class="oxd-autocomplete-text-input--inline-label"
    >
      <slot name="topOfInput"></slot>
    </div>

    <div
      class="oxd-autocomplete-text-input--input-wrapper"
      :class="{
        'oxd-autocomplete-text-input--has-inline-label': $slots.topOfInput,
      }"
    >
      <div class="oxd-autocomplete-text-input--before">
        <slot name="beforeInput"></slot>
      </div>
      <input
        @focus="onFocus"
        @blur="onBlur"
        data-test="autocompleteSelect"
        v-bind="$attrs"
        :disabled="disabled"
        :readonly="readonly"
        :placeholder="placeholder"
        :role="popupRole ? 'combobox' : null"
        :aria-autocomplete="popupRole ? 'list' : null"
        :aria-haspopup="popupRole"
        :aria-expanded="popupRole ? (dropdownOpened ? 'true' : 'false') : null"
        :aria-controls="popupRole && dropdownOpened ? listboxId : null"
        :aria-activedescendant="
          popupRole && dropdownOpened ? activeOptionId : null
        "
        @keyup.page-down="onPageDown"
        @keyup.page-up="onPageUp"
        :style="style"
      />
    </div>

    <div class="oxd-autocomplete-text-input--after">
      <slot name="afterInput"></slot>
      <oxd-icon
        v-if="clear"
        class="oxd-autocomplete-text-input--clear"
        data-test="autocompleteSelectClearIcon"
        name="x"
        :aria-label="$vt('Clear')"
        @click="onClear"
      />
    </div>
  </div>
</template>

<script lang="ts">
import {defineComponent} from 'vue';
import Icon from '@orangehrm/oxd/core/components/Button/Icon.vue';
import translateMixin from '../../../../mixins/translate';

export default defineComponent({
  name: 'oxd-autocomplete-text-input',
  inheritAttrs: false,

  emits: ['clear'],

  components: {
    'oxd-icon': Icon,
  },

  mixins: [translateMixin],

  props: {
    style: {
      type: Object,
    },
    hasError: {
      type: Boolean,
      default: false,
    },
    clear: {
      type: Boolean,
      default: true,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    readonly: {
      type: Boolean,
      default: false,
    },
    placeholder: {
      type: String,
      default: null,
    },
    // Combobox semantics, the same opt-in contract as SelectText. Without
    // them the <input> was a bare text field: a screen reader heard no hint
    // that typing opens a list of suggestions, and arrowing through them was
    // silent because nothing tied the highlighted option to the input.
    // Set popupRole to 'listbox' to turn the pattern on; listboxId and
    // activeOptionId must then be real ids in the dropdown.
    popupRole: {
      type: String,
      default: null,
    },
    dropdownOpened: {
      type: Boolean,
      default: false,
    },
    listboxId: {
      type: String,
      default: null,
    },
    activeOptionId: {
      type: String,
      default: null,
    },
  },

  data() {
    return {
      focused: false,
    };
  },

  computed: {
    classes(): object {
      return {
        'oxd-autocomplete-text-input': true,
        'oxd-autocomplete-text-input--active': !this.focused,
        'oxd-autocomplete-text-input--focus': this.focused,
        'oxd-autocomplete-text-input--error': this.hasError,
        'oxd-autocomplete-text-input--disabled': this.disabled,
        'oxd-autocomplete-text-input--readonly': this.readonly,
      };
    },
  },

  methods: {
    onFocus($e: Event) {
      if (this.disabled) {
        $e.stopImmediatePropagation();
        return;
      }
      this.focused = true;
    },
    onBlur() {
      this.focused = false;
    },
    onClear() {
      this.$emit('clear');
      this.focused = true;
    },
    onPageDown(e: KeyboardEvent) {
      (e.target as HTMLInputElement).setSelectionRange(
        (e.target as HTMLInputElement).value.length - 1,
        (e.target as HTMLInputElement).value.length,
      );
    },

    onPageUp(e: KeyboardEvent) {
      (e.target as HTMLInputElement).setSelectionRange(0, 0);
    },
    onKeypress(e: KeyboardEvent) {
      return;
    },
  },
});
</script>

<style src="./autocomplete-input.scss" lang="scss" scoped></style>
