<script setup lang="ts">
// A header link to the marketing site, which owns the apex of this origin
// (ADR 0004). Two VitePress behaviours would break a plain nav entry:
// `themeConfig.nav` links get the `/docs/` base prepended, and the router
// intercepts same-origin clicks and renders its own 404. `target="_self"`
// makes the router let the click through as a full page load.
defineProps<{
  text: string;
  href: string;
  // Set by VitePress when the item renders in the small-screen menu.
  screenMenu?: boolean;
}>();
</script>

<template>
  <a
    :class="screenMenu ? 'sta-site-link-screen' : 'sta-site-link'"
    :href="href"
    target="_self"
  >
    {{ text }}
  </a>
</template>
