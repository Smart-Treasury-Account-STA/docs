<template>
  <!-- The dApp is another deployment behind this origin (`/app`, ADR 0004):
       `target="_self"` keeps the VitePress router from handling the click. -->
  <a class="sta-button sta-button-primary sta-open-app" href="/app" target="_self">
    Open the app
  </a>
</template>
