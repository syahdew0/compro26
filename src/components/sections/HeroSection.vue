<template>
  <section class="hero-shell relative overflow-hidden" :style="heroBackgroundStyle">
    <div class="hero-fade absolute inset-0"></div>

    <div class="hero-content relative mx-auto max-w-4xl px-5 py-24 text-center sm:px-8 sm:py-28 md:py-36">
      <p class="hero-badge text-xs font-semibold uppercase tracking-[0.24em] sm:text-sm">
        {{ sectionState.badge }}
      </p>

      <h1 class="hero-title mt-4 text-4xl leading-[1.05] text-white sm:text-5xl md:text-6xl lg:text-7xl">
        {{ sectionState.title }}
        <span class="hero-highlight mt-2 block">{{ sectionState.highlight }}</span>
      </h1>

      <p class="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-neutral-200 sm:text-base md:text-lg">
        {{ sectionState.subtitle }}
      </p>

      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <router-link :to="sectionState.primaryButton.link" class="btn-primary">
          {{ sectionState.primaryButton.text }}
        </router-link>
        <router-link :to="sectionState.secondaryButton.link" class="hero-btn-outline">
          {{ sectionState.secondaryButton.text }}
        </router-link>
      </div>

      <div class="hero-security mt-8 inline-flex items-center gap-3 rounded-sm px-4 py-3">
        <div class="flex h-9 w-9 items-center justify-center rounded-full border border-amber-400/50 bg-transparent text-amber-400">
          <i class="fas fa-shield-alt"></i>
        </div>
        <p class="text-xs font-semibold uppercase tracking-wide text-white sm:text-sm">{{ sectionState.security }}</p>
      </div>

      <div class="mt-6 grid grid-cols-1 gap-2 sm:mx-auto sm:max-w-2xl sm:grid-cols-3">
        <div
          v-for="(attr, index) in sectionState.attributes"
          :key="index"
          class="hero-attr-chip rounded-sm border px-3 py-2 text-xs font-semibold uppercase tracking-wide"
        >
          <span class="text-amber-400">{{ attr.value }}</span> {{ attr.label }}
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, watch, onMounted, computed } from 'vue';

const HOME_PAGE = 'Home';
const HOME_STORAGE_KEY = `customPageData:${HOME_PAGE}`;

/* global defineProps */
const props = defineProps({
  pageData: {
    type: Object,
    default: () => ({}),
  },
});

const baseSection = {
  badge: 'Company Profile',
  title: 'Solusi Strategis untuk',
  highlight: 'Pertumbuhan Perusahaan',
  subtitle:
    'Kami mendampingi bisnis dalam merancang strategi, mengoptimalkan operasional, dan menciptakan nilai jangka panjang secara berkelanjutan.',
  primaryButton: {
    text: 'Jelajahi Solusi Kami',
    link: '/#services',
  },
  secondaryButton: {
    text: 'Konsultasi Sekarang',
    link: '/contact',
  },
  image:
    'https://images.unsplash.com/photo-1552664730-d307ca884978?w=1800&q=80',
  imageTitle: 'Diskusi Strategi Bisnis',
  security: 'Privasi & Keamanan Informasi Terlindungi',
  attributes: [
    {
      value: '12+',
      label: 'Tahun Mendampingi Bisnis',
    },
    {
      value: '200+',
      label: 'Proyek Berhasil',
    },
    {
      value: '95%',
      label: 'Retensi Klien',
    },
  ],
};

const sectionState = ref({ ...baseSection });
const heroBackgroundStyle = computed(() => ({
  backgroundImage: `url('${sectionState.value.image}')`,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
}));

const getCachedHomeData = () => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(HOME_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.warn('Failed to read cached home data', error);
    return null;
  }
};

const parse = (data) => {
  if (!data) return null;
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch (err) {
      return null;
    }
  }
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
  const source =
    (props.pageData && Object.keys(props.pageData || {}).length && props.pageData) ||
    cached ||
    {};

  const getField = (obj, key1, key2) => (obj ? obj[key1] || obj[key2] || '' : '');

  const badgeObj = getItemByTag('home_badge33', source)[0] || {};
  const mainObj = getItemByTag('home_main33', source)[0] || {};
  const primaryBtnObj = getItemByTag('home_buttonDaftar33', source)[0] || {};
  const secondaryBtnObj = getItemByTag('home_buttonKonsul33', source)[0] || {};
  const imageTitleObj = getItemByTag('home_image_title33', source)[0] || {};
  const securityObj = getItemByTag('home_security33', source)[0] || {};
  const atributObjs = getItemByTag('home_atribut33', source);

  sectionState.value = {
    badge: getField(badgeObj, 'title', 'content') || baseSection.badge,
    title: getField(mainObj, 'title', 'heading') || baseSection.title,
    highlight: getField(mainObj, 'highlight', 'subtitle') || baseSection.highlight,
    subtitle: getField(mainObj, 'content', 'subtitle') || baseSection.subtitle,
    primaryButton: {
      text: getField(primaryBtnObj, 'title', 'text') || baseSection.primaryButton.text,
      link: getField(primaryBtnObj, 'link', 'url') || baseSection.primaryButton.link,
    },
    secondaryButton: {
      text: getField(secondaryBtnObj, 'title', 'text') || baseSection.secondaryButton.text,
      link: getField(secondaryBtnObj, 'link', 'url') || baseSection.secondaryButton.link,
    },
    image: getField(imageTitleObj, 'image', 'url') || baseSection.image,
    imageTitle: getField(imageTitleObj, 'title', 'text') || baseSection.imageTitle,
    security: getField(securityObj, 'title', 'content') || baseSection.security,
    attributes: atributObjs.length > 0
      ? atributObjs.map(attr => ({
          value: getField(attr, 'title', 'value'),
          label: getField(attr, 'content', 'label'),
        }))
      : baseSection.attributes,
  };
};

watch(
  () => props.pageData,
  () => applyContentFromProps(),
  { deep: true, immediate: true }
);

onMounted(() => {
  applyContentFromProps();
});
</script>

<style scoped>
.hero-shell {
  min-height: auto;
  background-color: #16213e;
}

.hero-fade {
  background: linear-gradient(180deg, rgba(22, 33, 62, 0.75) 0%, rgba(22, 33, 62, 0.86) 60%, rgba(22, 33, 62, 0.95) 100%);
}

.hero-badge {
  color: #fbbf24;
}

.hero-badge::before {
  content: '[ ';
}

.hero-badge::after {
  content: ' ]';
}

.hero-title {
  font-family: 'Outfit', 'Manrope', sans-serif;
  letter-spacing: -0.03em;
  font-weight: 800;
}

.hero-highlight {
  color: #fbbf24;
}

.hero-btn-outline {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border-radius: 0.125rem;
  border: 2px solid #fbbf24;
  background: transparent;
  padding: 0.75rem 1.5rem;
  font-size: 0.875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #fbbf24;
  transition: all 0.2s ease;
}

.hero-btn-outline:hover {
  background: #fbbf24;
  color: #16213e;
}

.hero-security {
  border: 1px solid rgba(251, 191, 36, 0.3);
  background: rgba(255, 255, 255, 0.06);
}

.hero-attr-chip {
  border-color: rgba(251, 191, 36, 0.28);
  background: rgba(255, 255, 255, 0.06);
  color: #e5e7eb;
  text-align: center;
}
</style>
