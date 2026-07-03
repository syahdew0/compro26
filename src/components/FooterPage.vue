<template>
  <footer class="footer-shell mt-auto">
    <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:px-8 lg:px-10">
      <div class="grid grid-cols-1 gap-10 md:grid-cols-4">
        <div class="md:col-span-2">
          <div class="flex items-center gap-2">
            <img v-if="logo" :src="logo" :alt="siteName" class="h-9 w-auto" />
            <span class="text-xl font-extrabold uppercase tracking-tight text-white">{{ siteName }}</span>
          </div>
          <p class="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
            {{ tagline }}
          </p>
          <div class="mt-6 flex gap-3">
            <a
              v-for="social in socials"
              :key="social.icon"
              :href="social.link"
              target="_blank"
              rel="noopener noreferrer"
              class="footer-social flex h-9 w-9 items-center justify-center rounded-full text-white"
            >
              <i :class="social.icon"></i>
            </a>
          </div>
        </div>

        <div>
          <h4 class="text-sm font-bold uppercase tracking-wider text-amber-400">Navigasi</h4>
          <ul class="mt-4 space-y-2">
            <li v-for="item in menuItems" :key="item.link">
              <router-link :to="item.link" class="text-sm text-neutral-300 hover:text-amber-400">
                {{ item.label }}
              </router-link>
            </li>
          </ul>
        </div>

        <div>
          <h4 class="text-sm font-bold uppercase tracking-wider text-amber-400">Kontak</h4>
          <ul class="mt-4 space-y-2 text-sm text-neutral-300">
            <li v-for="(info, index) in contactInfo" :key="index" class="flex items-start gap-2">
              <i :class="info.icon" class="mt-1 text-amber-400"></i>
              <span>{{ info.value }}</span>
            </li>
          </ul>
        </div>
      </div>

      <div class="footer-divider mt-10 pt-6 text-center text-sm text-slate-400">
        &copy; {{ currentYear }} {{ siteName }}. Seluruh hak cipta dilindungi.
      </div>
    </div>
  </footer>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import API_ENDPOINTS from '@/config/api';

const siteName = ref('Company Profile');
const logo = ref('');
const tagline = ref('Mitra strategis untuk pertumbuhan bisnis yang berkelanjutan dan terukur.');
const currentYear = new Date().getFullYear();

const fallbackMenu = [
  { label: 'Beranda', link: '/' },
  { label: 'Solusi', link: '/listing' },
  // { label: 'Blog', link: '/blog' },
  { label: 'Bantuan', link: '/help' },
  { label: 'Kontak', link: '/contact' },
];

const menuItems = ref([...fallbackMenu]);

const contactInfo = ref([
  { icon: 'fas fa-phone', value: '+62 812-3456-7890' },
  { icon: 'fas fa-envelope', value: 'hello@companyprofile.com' },
  { icon: 'fas fa-map-marker-alt', value: 'Jakarta, Indonesia' },
]);

const socials = ref([
  { icon: 'fab fa-instagram', link: '#' },
  { icon: 'fab fa-linkedin-in', link: '#' },
  { icon: 'fab fa-facebook-f', link: '#' },
]);

const fetchLogo = async () => {
  try {
    const response = await axios.get(API_ENDPOINTS.settingLogo);
    const data = response?.data?.data || response?.data || {};
    logo.value = data.logo || data.logo_url || '';
    siteName.value = data.site_name || data.name || siteName.value;
  } catch (error) {
    console.warn('Failed to fetch logo/site info', error);
  }
};

const fetchFooterMenu = async () => {
  try {
    const response = await axios.get(API_ENDPOINTS.FOOTER_MENU);
    const data = response?.data?.data || response?.data || [];
    if (Array.isArray(data) && data.length) {
      menuItems.value = data.map((item) => ({
        label: item.title || item.label || item.name,
        link: item.link || item.url || '/',
      }));
    }
  } catch (error) {
    console.warn('Failed to fetch footer menu, using defaults', error);
  }
};

onMounted(() => {
  fetchLogo();
  fetchFooterMenu();
});
</script>

<style scoped>
.footer-shell {
  background: linear-gradient(180deg, #16213e, #0d1326);
}

.footer-social {
  background: rgba(255, 255, 255, 0.08);
  transition: background 0.2s ease;
}

.footer-social:hover {
  background: #fbbf24;
  color: #16213e;
}

.footer-divider {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}
</style>
