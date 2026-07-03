<template>
  <section class="contact-shell">
    <div class="section-container">
      <div class="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
        <div>
          <span class="section-kicker contact-kicker">{{ sectionState.badge }}</span>
          <h2 class="mt-5 text-3xl font-extrabold uppercase leading-tight text-[#16213e] md:text-4xl">{{ sectionState.title }}</h2>
          <p class="mt-5 max-w-xl text-lg leading-relaxed text-[#16213e]/75">{{ sectionState.subtitle }}</p>
          <router-link :to="sectionState.button.link" class="contact-cta-btn mt-8">
            {{ sectionState.button.text }} <i class="fas fa-arrow-right text-sm"></i>
          </router-link>
        </div>

        <div class="grid content-start gap-4">
          <div v-for="(info, index) in sectionState.contactInfo" :key="index" class="contact-info-card p-5 md:p-6">
            <div class="flex items-start gap-4">
              <div class="flex h-12 w-12 items-center justify-center rounded-full bg-[#16213e] text-amber-400">
                <i :class="info.icon || 'fas fa-info'" class="text-lg"></i>
              </div>
              <div class="min-w-0">
                <h3 class="font-bold uppercase text-neutral-900">{{ info.title }}</h3>
                <a v-if="info.link || info.Link" :href="info.link || info.Link" class="mt-1 block break-all text-neutral-500 transition-colors hover:text-[#16213e]">{{ info.link || info.Link }}</a>
                <p v-else class="mt-1 text-neutral-500">{{ info.content }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';

const HOME_PAGE = 'Home';
const HOME_STORAGE_KEY = `customPageData:${HOME_PAGE}`;

/* global defineProps */
const props = defineProps({ pageData: { type: Object, default: () => ({}) } });

const baseSection = {
  badge: 'Hubungi Kami',
  title: 'Mari Diskusikan Kebutuhan Bisnis Anda',
  subtitle: 'Hubungi kami untuk konsultasi awal dan temukan solusi paling tepat untuk perusahaan Anda',
  button: { text: 'Hubungi Sekarang', link: '/contact' },
  contactInfo: [
    { icon: 'fas fa-phone', title: 'Telepon', link: 'tel:+6281234567890' },
    { icon: 'fas fa-envelope', title: 'Email', link: 'mailto:hello@companyprofile.com' },
    { icon: 'fas fa-map-marker-alt', title: 'Alamat', content: 'Jakarta, Indonesia' },
  ],
};

const sectionState = ref({ ...baseSection });

const getCachedHomeData = () => {
  if (typeof window === 'undefined') return null;
  try { const raw = localStorage.getItem(HOME_STORAGE_KEY); return raw ? JSON.parse(raw) : null; }
  catch (error) { console.warn('Failed to read cached home data', error); return null; }
};

const parse = (data) => {
  if (!data) return null;
  if (typeof data === 'string') { try { return JSON.parse(data); } catch (err) { return null; } }
  return data;
};

const getItemByTag = (tag, allData) => {
  const section = allData?.[tag];
  if (!section) return [];
  const parseItem = (item) => parse(item) || {};
  return Array.isArray(section) ? section.map(parseItem) : [parseItem(section)];
};

const applyContentFromProps = () => {
  const cached = getCachedHomeData();
  const source = (props.pageData && Object.keys(props.pageData || {}).length && props.pageData) || cached || {};
  const getField = (obj, key1, key2) => (obj ? obj[key1] || obj[key2] || '' : '');
  const badgeObj = getItemByTag('contact_home_badge33', source)[0] || {};
  const mainObj = getItemByTag('contact_home_main33', source)[0] || {};
  const buttonObj = getItemByTag('contact_home_button33', source)[0] || {};
  const infoObjs = getItemByTag('contact_home_info33', source);
  sectionState.value = {
    badge: getField(badgeObj, 'title', 'content') || baseSection.badge,
    title: getField(mainObj, 'title', 'heading') || baseSection.title,
    subtitle: getField(mainObj, 'content', 'subtitle') || baseSection.subtitle,
    button: {
      text: getField(buttonObj, 'title', 'text') || baseSection.button.text,
      link: getField(buttonObj, 'link', 'url') || baseSection.button.link,
    },
    contactInfo: infoObjs.length > 0
      ? infoObjs.map(info => ({ icon: getField(info, 'icon', 'iconClass'), title: getField(info, 'title', 'name'), link: getField(info, 'link', 'Link'), content: getField(info, 'content', 'description') }))
      : baseSection.contactInfo,
  };
};

watch(() => props.pageData, () => applyContentFromProps(), { deep: true, immediate: true });
onMounted(() => { applyContentFromProps(); });
</script>

<style scoped>
.contact-shell {
  background: linear-gradient(140deg, #fcd34d, #fbbf24);
}

.contact-kicker {
  color: #16213e !important;
}

.contact-cta-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border-radius: 0.125rem;
  background: #16213e;
  padding: 0.75rem 1.5rem;
  font-size: 0.875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #fbbf24;
  transition: all 0.2s ease;
}

.contact-cta-btn:hover {
  background: #0d1326;
}

.contact-info-card {
  border: 1px solid rgba(22, 33, 62, 0.15);
  border-radius: 0.125rem;
  background: rgba(255, 255, 255, 0.92);
}
</style>
