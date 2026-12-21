<script setup lang="ts">
import { iconPaths } from "./icons";

// One card of the guide: an icon tile, a title with an optional status tag,
// one line of text. Props only, so a card stays a single line of Markdown.
defineProps<{
  icon: "arrow" | "users" | "calendar" | "repeat" | "copy" | "pause" | "freeze";
  title: string;
  text: string;
  tag?: string;
  // reversible: green; irreversible: red; progress: not shipped yet.
  tone?: "reversible" | "irreversible" | "progress";
}>();
</script>

<template>
  <div class="sta-card">
    <span class="sta-card-icon">
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        v-html="iconPaths[icon]"
      />
    </span>
    <span class="sta-card-body">
      <span class="sta-card-head">
        <span class="sta-card-title">{{ title }}</span>
        <span v-if="tag" class="sta-card-tag" :class="tone && `sta-card-tag-${tone}`">
          {{ tag }}
        </span>
      </span>
      <span class="sta-card-text">{{ text }}</span>
    </span>
  </div>
</template>
