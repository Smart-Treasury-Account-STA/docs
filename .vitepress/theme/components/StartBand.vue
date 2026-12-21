<script setup lang="ts">
import { withBase } from "vitepress";

import stellarWordmark from "../assets/stellar-wordmark-white.png";

// The marketing site's call to action and footer (`GetStarted` and
// `SiteFooter` in org/marketing), with the Docs board's title. One navy band
// for both, in either theme. Links that leave `/docs/` carry
// `target="_self"` so the VitePress router lets them through.
const GITHUB_URL = "https://github.com/Smart-Treasury-Account-STA";
</script>

<template>
  <div class="sta-start">
    <section class="sta-start-cta" aria-label="Get started">
      <h2>Ready to start?</h2>
      <p>Create your treasury, add guardians and approve your first beneficiaries.</p>
      <a class="sta-button sta-button-inverse sta-button-lg" href="/app" target="_self">
        Create a treasury
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </a>
    </section>

    <footer class="sta-site-footer">
      <span class="sta-site-footer-brand">
        <img :src="withBase('/sta-logo.svg')" width="26" height="24" alt="" />
        <span>STA</span>
      </span>
      <nav aria-label="Footer">
        <a href="/app" target="_self">App</a>
        <a :href="withBase('/')">Docs</a>
        <a :href="GITHUB_URL">GitHub</a>
      </nav>
      <span class="sta-site-footer-built">
        <span>Built on</span>
        <img :src="stellarWordmark" width="480" height="120" alt="Stellar" />
      </span>
    </footer>
  </div>
</template>
