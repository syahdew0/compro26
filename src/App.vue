<template>
  <div id="app" class="flex min-h-screen flex-col">
    <NavbarApp />
    <main class="flex-1">
      <router-view />
    </main>
    <FooterPage />
  </div>
</template>

<script setup>
import NavbarApp from '@/components/NavbarApp.vue';
import FooterPage from '@/components/FooterPage.vue';
</script>
