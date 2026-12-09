<template>
  <div :class="classes" role="status">
    <div class="oxd-loading-spinner" aria-hidden="true"></div>
    <span class="oxd-loading-spinner-text">{{ announcement }}</span>
  </div>
</template>

<script lang="ts">
import {defineComponent} from 'vue';
import translateMixin from '../../../mixins/translate';

/**
 * The spinner used to be two empty divs, so a screen-reader user got no hint
 * that content was loading. It is now a role="status" region with visually
 * hidden text.
 *
 * The text is written a moment after mount rather than rendered with the
 * region. Screen readers announce a change to a live region they already
 * track, and some (Orca, VoiceOver) say nothing for a region that arrives
 * with its text already inside it - which is how every caller renders the
 * spinner, behind a v-if.
 */
export default defineComponent({
  name: 'oxd-loading-spinner',

  mixins: [translateMixin],

  props: {
    withContainer: {
      type: Boolean,
      default: true,
    },
    // What to announce. Pass something specific where the context allows,
    // e.g. "Loading vacancies". Translated through $vt.
    label: {
      type: String,
      default: 'Loading',
    },
  },

  data() {
    return {
      ready: false,
      readyTimer: null as ReturnType<typeof setTimeout> | null,
    };
  },

  computed: {
    classes(): object {
      return {
        'oxd-loading-spinner-container': this.withContainer,
        'oxd-loading-spinner-container--block': !this.withContainer,
      };
    },
    announcement(): string {
      return this.ready ? this.$vt(this.label) : '';
    },
  },

  mounted() {
    this.readyTimer = setTimeout(() => {
      this.ready = true;
      this.readyTimer = null;
    }, 100);
  },

  unmounted() {
    if (this.readyTimer) clearTimeout(this.readyTimer);
  },
});
</script>

<style src="./spinner.scss" lang="scss" scoped></style>
