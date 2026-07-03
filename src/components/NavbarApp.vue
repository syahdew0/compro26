<template>
  <header class="sticky top-0 z-50">
    <div class="topbar hidden items-center justify-between px-4 py-2 text-xs text-white sm:px-6 md:flex md:px-8 lg:px-10">
      <div class="flex items-center gap-6">
        <a href="tel:+6281234567890" class="flex items-center gap-2 text-neutral-300 hover:text-amber-400">
          <i class="fas fa-phone-alt text-amber-400"></i> +62 812-3456-7890
        </a>
        <a href="mailto:hello@companyprofile.com" class="flex items-center gap-2 text-neutral-300 hover:text-amber-400">
          <i class="fas fa-envelope text-amber-400"></i> hello@companyprofile.com
        </a>
        <span class="flex items-center gap-2 text-neutral-300">
          <i class="fas fa-clock text-amber-400"></i> Senin - Jumat, 09.00 - 17.00
        </span>
      </div>
      <div class="flex items-center gap-3">
        <a href="#" class="topbar-social flex h-6 w-6 items-center justify-center rounded-full text-white"><i class="fab fa-facebook-f text-[11px]"></i></a>
        <a href="#" class="topbar-social flex h-6 w-6 items-center justify-center rounded-full text-white"><i class="fab fa-instagram text-[11px]"></i></a>
        <a href="#" class="topbar-social flex h-6 w-6 items-center justify-center rounded-full text-white"><i class="fab fa-linkedin-in text-[11px]"></i></a>
      </div>
    </div>

    <nav class="navbar-shell flex items-center justify-between px-4 py-4 sm:px-6 md:px-8 lg:px-10">
      <router-link to="/" class="flex items-center gap-2">
        <img v-if="logo" :src="logo" :alt="siteName" class="h-9 w-auto" />
        <span class="text-xl font-extrabold uppercase tracking-tight text-[#16213e]">{{ siteName }}</span>
      </router-link>

      <div class="hidden items-center gap-8 md:flex">
        <router-link
          v-for="item in menuItems"
          :key="item.link"
          :to="item.link"
          class="nav-link text-sm font-bold uppercase tracking-wide text-neutral-700"
        >
          {{ item.label }}
        </router-link>
      </div>

      <div class="hidden md:block">
        <router-link to="/contact" class="btn-primary">
          Hubungi Kami
        </router-link>
      </div>

      <button
        class="flex h-10 w-10 items-center justify-center border border-neutral-200 text-neutral-700 md:hidden"
        @click="mobileOpen = !mobileOpen"
        aria-label="Toggle menu"
      >
        <i :class="mobileOpen ? 'fas fa-xmark' : 'fas fa-bars'"></i>
      </button>
    </nav>

    <div v-show="mobileOpen" class="border-t border-neutral-200 bg-white px-4 py-4 md:hidden">
      <router-link
        v-for="item in menuItems"
        :key="item.link"
        :to="item.link"
        class="block py-2 text-sm font-bold uppercase tracking-wide text-neutral-700"
        @click="mobileOpen = false"
      >
        {{ item.label }}
      </router-link>
      <router-link to="/contact" class="btn-primary mt-3 w-full" @click="mobileOpen = false">
        Hubungi Kami
      </router-link>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import API_ENDPOINTS from '@/config/api';

const NAVBAR_MENU_GROUP = 'navbar';

const siteName = ref('Company Profile');
const logo = ref('');
const mobileOpen = ref(false);

const fallbackMenu = [
  { label: 'Beranda', link: '/' },
  { label: 'Solusi', link: '/listing' },
  // { label: 'Blog', link: '/blog' },
  { label: 'Bantuan', link: '/help' },
  { label: 'Kontak', link: '/contact' },
];

const menuItems = ref([...fallbackMenu]);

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

const fetchMenu = async () => {
  try {
    const response = await axios.get(API_ENDPOINTS.menuListByGroup(NAVBAR_MENU_GROUP));
    const data = response?.data?.data || response?.data || [];
    if (Array.isArray(data) && data.length) {
      menuItems.value = data.map((item) => ({
        label: item.title || item.label || item.name,
        link: item.link || item.url || '/',
      }));
    }
  } catch (error) {
    console.warn('Failed to fetch navbar menu, using defaults', error);
  }
};

onMounted(() => {
  fetchLogo();
  fetchMenu();
});
</script>

<style scoped>
.topbar {
  background: #16213e;
}

.topbar-social {
  background: rgba(255, 255, 255, 0.1);
  transition: background 0.2s ease;
}

.topbar-social:hover {
  background: #fbbf24;
  color: #16213e;
}

.navbar-shell {
  background: #ffffff;
  border-bottom: 1px solid rgba(20, 20, 20, 0.08);
}

.nav-link {
  position: relative;
  transition: color 0.2s ease;
}

.nav-link:hover {
  color: #f59e0b;
}

.nav-link.router-link-exact-active {
  color: #f59e0b;
}
</style>
