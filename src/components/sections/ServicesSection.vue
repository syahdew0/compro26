<template>
  <section class="section-container">
    <div class="section-head">
      <span class="section-kicker">{{ sectionState.badge }}</span>
      <h2 class="section-title">{{ sectionState.title }}</h2>
      <p class="section-subtitle">{{ sectionState.subtitle }}</p>
    </div>

    <div class="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
      <article
        v-for="(service, index) in sectionState.items"
        :key="index"
        class="service-card group p-8"
      >
        <div class="mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-amber-400 text-[#16213e] shadow-md shadow-amber-400/30 transition-transform duration-300 group-hover:scale-110">
          <i :class="service.icon || 'fas fa-home'" class="text-2xl"></i>
        </div>
        <h3 class="mb-3 text-lg font-bold uppercase text-neutral-900">{{ service.title }}</h3>
        <p class="text-neutral-500">{{ service.content }}</p>
      </article>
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
  badge: 'Layanan Profesional',
  title: 'Dukungan Menyeluruh untuk Kebutuhan Bisnis Anda',
  subtitle:
    'Kami menyediakan layanan strategis yang membantu perusahaan meningkatkan produktivitas, memperkuat operasional, dan mencapai pertumbuhan yang terukur',
  items: [
    {
      icon: 'fas fa-briefcase',
      title: 'Perencanaan Bisnis',
      content:
        'Membantu perusahaan merancang rencana kerja, target pertumbuhan, dan strategi pengembangan yang jelas',
    },
    {
      icon: 'fas fa-chart-pie',
      title: 'Optimasi Operasional',
      content:
        'Menganalisis proses kerja dan memberikan solusi untuk meningkatkan efisiensi serta efektivitas bisnis',
    },
    {
      icon: 'fas fa-people-arrows',
      title: 'Pengembangan Organisasi',
      content:
        'Mendukung pembentukan struktur, sistem kerja, dan budaya perusahaan yang lebih produktif',
    },
    {
      icon: 'fas fa-bullseye',
      title: 'Strategi Pemasaran',
      content:
        'Menyusun pendekatan pemasaran yang tepat untuk memperkuat posisi brand dan menjangkau target pasar',
    },
    {
      icon: 'fas fa-file-contract',
      title: 'Tata Kelola Perusahaan',
      content:
        'Membantu penerapan standar kerja, kebijakan internal, dan sistem pengawasan yang profesional',
    },
    {
      icon: 'fas fa-comments',
      title: 'Konsultasi Berkelanjutan',
      content:
        'Memberikan pendampingan rutin untuk evaluasi, pengambilan keputusan, dan pengembangan bisnis jangka panjang',
    },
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
  const badgeObj = getItemByTag('service_badge33', source)[0] || {};
  const mainObj = getItemByTag('service_main33', source)[0] || {};
  const itemObjs = getItemByTag('service_item33', source);
  sectionState.value = {
    badge: getField(badgeObj, 'title', 'content') || baseSection.badge,
    title: getField(mainObj, 'title', 'heading') || baseSection.title,
    subtitle: getField(mainObj, 'content', 'subtitle') || baseSection.subtitle,
    items: itemObjs.length > 0
      ? itemObjs.map(item => ({ icon: getField(item, 'icon', 'iconClass'), title: getField(item, 'title', 'name'), content: getField(item, 'content', 'description') }))
      : baseSection.items,
  };
};

watch(() => props.pageData, () => applyContentFromProps(), { deep: true, immediate: true });
onMounted(() => { applyContentFromProps(); });
</script>

<style scoped>
.service-card {
  border: 1px solid rgba(20, 20, 20, 0.1);
  border-radius: 0.125rem;
  background: #ffffff;
  transition: all 0.25s ease;
}

.service-card:hover {
  border-color: rgba(251, 191, 36, 0.7);
  box-shadow: 0 20px 40px -32px rgba(22, 33, 62, 0.4);
  transform: translateY(-4px);
}
</style>
