<script setup lang="ts">
import { useData } from "vitepress";
import { computed, onMounted, onUnmounted, ref } from "vue";

import StartBand from "./StartBand.vue";

// The one-page user guide ("How STA works", the design's Docs board): a title
// band, an "On this page" list of the page's h2 sections, the Markdown, then
// the marketing site's call to action and footer. Used with `layout: guide`.
const { frontmatter, page } = useData();

// From the page data (`markdown.headers` in config.ts), so the list is in
// the server-rendered HTML rather than built from the DOM after load.
const sections = computed(() =>
  page.value.headers
    .filter((header) => header.level === 2)
    .map((header) => ({ slug: header.slug, title: header.title })),
);

// Where a heading counts as reached: below the fixed header, with the same
// margin the router leaves when it scrolls to an anchor.
const REACHED_PX = 150;

const active = ref(sections.value[0]?.slug ?? "");
const mobileList = ref<HTMLDetailsElement | null>(null);
let frame = 0;

function updateActive() {
  frame = 0;
  const all = sections.value;
  if (all.length === 0) return;
  const atBottom =
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  if (atBottom) {
    active.value = all[all.length - 1].slug;
    return;
  }
  let current = all[0].slug;
  for (const section of all) {
    const heading = document.getElementById(section.slug);
    if (heading && heading.getBoundingClientRect().top <= REACHED_PX) {
      current = section.slug;
    }
  }
  active.value = current;
}

function onScroll() {
  if (frame === 0) frame = requestAnimationFrame(updateActive);
}

// On small screens the list is a collapsed <details>, closed once a section
// is picked. Its links carry `target="_self"` so the browser, not the
// VitePress router, scrolls to the section: the router would measure the
// target before the list closes, and land a list's height too far.
function closeMobileList() {
  if (mobileList.value) mobileList.value.open = false;
}

onMounted(() => {
  updateActive();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", onScroll);
  if (frame !== 0) cancelAnimationFrame(frame);
});
</script>

<template>
  <div class="sta-guide">
    <section class="sta-guide-band" :aria-label="frontmatter.eyebrow">
      <div class="sta-guide-band-inner">
        <span class="sta-guide-eyebrow">{{ frontmatter.eyebrow }}</span>
        <h1 class="sta-guide-title">{{ frontmatter.title }}</h1>
        <p class="sta-guide-lead">{{ frontmatter.description }}</p>
      </div>
    </section>

    <div class="sta-guide-body">
      <nav class="sta-guide-toc" aria-label="On this page">
        <a
          v-for="section in sections"
          :key="section.slug"
          :href="`#${section.slug}`"
          :class="{ active: active === section.slug }"
          :aria-current="active === section.slug ? 'location' : undefined"
        >
          {{ section.title }}
        </a>
      </nav>

      <div class="sta-guide-main">
        <details ref="mobileList" class="sta-guide-toc-mobile">
          <summary>On this page</summary>
          <nav aria-label="On this page">
            <a
              v-for="section in sections"
              :key="section.slug"
              :href="`#${section.slug}`"
              target="_self"
              @click="closeMobileList"
            >
              {{ section.title }}
            </a>
          </nav>
        </details>
        <main>
          <Content class="vp-doc sta-guide-content" />
        </main>
      </div>
    </div>

    <StartBand />
  </div>
</template>
