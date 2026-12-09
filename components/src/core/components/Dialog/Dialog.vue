<template>
  <transition :name="computedTransition" appear>
    <oxd-overlay centered :show="true" @click="onClickOverlay">
      <component :is="dialogContainer">
        <oxd-sheet
          :class="classes"
          v-bind="$attrs"
          v-focus-trap
          role="dialog"
          aria-modal="true"
          :aria-labelledby="labelledBy"
          :aria-label="ariaLabel"
          @keyup="onEscape"
          @click="onClickSheet"
        >
          <oxd-dialog-close-button
            v-if="withClose"
            class="oxd-dialog-close-button-position"
            @click="onClose"
          />
          <slot></slot>
        </oxd-sheet>
      </component>
    </oxd-overlay>
  </transition>
</template>

<script lang="ts">
import {defineComponent} from 'vue';
import Overlay from '@orangehrm/oxd/core/components/Dialog/Overlay.vue';
import CloseButton from '@orangehrm/oxd/core/components/Dialog/CloseButton.vue';
import Sheet from '@orangehrm/oxd/core/components/Sheet/Sheet.vue';
import focusTrapDirective from '../../../directives/focus-trap';

// Containers
import DefaultContainer from '@orangehrm/oxd/core/components/Dialog/Container/Default.vue';

export default defineComponent({
  name: 'oxd-dialog',
  inheritAttrs: false,

  components: {
    'oxd-overlay': Overlay,
    'oxd-dialog-close-button': CloseButton,
    'oxd-sheet': Sheet,

    // Containers
    'oxd-dialog-container-default': DefaultContainer,
  },

  directives: {
    'focus-trap': focusTrapDirective,
  },

  emits: ['update:show'],

  props: {
    shadow: {
      type: Boolean,
      default: true,
    },
    withClose: {
      type: Boolean,
      default: true,
    },
    persistent: {
      type: Boolean,
      default: false,
    },
    dialogContainer: {
      type: String,
      default: 'oxd-dialog-container-default',
    },
    withTransition: {
      type: Boolean,
      default: true,
    },
    // A dialog needs an accessible name or screen readers announce only
    // "dialog". Prefer titleId: the id of the dialog's own visible heading,
    // which names it with exactly what a sighted user reads. Use ariaLabel
    // only when there is no visible title to point at. If both are given,
    // aria-labelledby wins, per the accessible name computation.
    titleId: {
      type: String,
      default: null,
    },
    ariaLabel: {
      type: String,
      default: null,
    },
  },

  computed: {
    classes(): object {
      return {
        'oxd-dialog-sheet': true,
        'oxd-dialog-sheet--shadow': this.shadow,
      };
    },
    // $attrs is bound before this, so an explicit binding would erase a
    // consumer's own aria-labelledby. Fall back to it when titleId is unset.
    labelledBy(): string | null {
      return (
        this.titleId ||
        (this.$attrs['aria-labelledby'] as string | undefined) ||
        null
      );
    },
    computedTransition(): string {
      return this.withTransition ? 'fade' : '';
    },
  },

  methods: {
    onClose() {
      this.$emit('update:show', false);
    },

    onEscape(e: KeyboardEvent) {
      if (!this.persistent && e.key === 'Escape') {
        this.$emit('update:show', false);
      }
    },
    onClickOverlay() {
      if (!this.persistent) {
        this.$emit('update:show', false);
      }
    },
    onClickSheet(e: Event) {
      e.stopPropagation();
    },
  },

  mounted() {
    window.addEventListener('keyup', this.onEscape);
    const body = document.getElementsByTagName('body');
    if (body) {
      body[0].classList.add('overflow-hidden');
    }
  },

  unmounted() {
    window.removeEventListener('keyup', this.onEscape);
    const body = document.getElementsByTagName('body');
    if (body) {
      body[0].classList.remove('overflow-hidden');
    }
  },
});
</script>

<style src="./dialog.scss" lang="scss" scoped></style>
