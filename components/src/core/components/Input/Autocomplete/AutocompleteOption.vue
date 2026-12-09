<template>
  <div
    @mousedown="onClick"
    role="option"
    :aria-selected="selected ? 'true' : 'false'"
    class="oxd-autocomplete-option"
  >
    <slot></slot>
  </div>
</template>

<script lang="ts">
import {defineComponent} from 'vue';

export default defineComponent({
  name: 'oxd-autocomplete-option',

  props: {
    disabled: {
      type: Boolean,
      default: false,
    },
    // In an autocomplete list the selected option is the highlighted one,
    // the option aria-activedescendant points at (WAI-ARIA APG combobox
    // with list autocomplete). Options already chosen are filtered out of
    // the list, so there is no other "selected" state to report.
    selected: {
      type: Boolean,
      default: false,
    },
  },

  emits: ['select'],

  methods: {
    onClick() {
      if (this.disabled) return;
      this.$emit('select');
    },
  },
});
</script>

<style src="./autocomplete-input.scss" lang="scss" scoped></style>
