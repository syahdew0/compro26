<template>
  <section class="section-container">
    <div class="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
      <div class="about-image-wrap relative overflow-hidden">
        <img
          :src="sectionState.image"
          :alt="sectionState.title"
          class="h-[340px] w-full object-cover md:h-[440px]"
        />
      </div>

      <div>
        <span class="section-kicker">{{ sectionState.badge }}</span>
        <h2 class="about-title mt-4 text-3xl font-extrabold uppercase leading-tight text-neutral-900 md:text-4xl">
          {{ sectionState.title }}
        </h2>
        <p class="mt-5 text-base leading-relaxed text-neutral-500 md:text-lg">
          {{ sectionState.content }}
        </p>
        <router-link :to="sectionState.button.link" class="btn-primary mt-8">
          {{ sectionState.button.text }}
        </router-link>
      </div>
    </div>

    <div class="mt-16">
      <div class="section-head">
        <h3 class="section-title text-2xl sm:text-3xl md:text-4xl">{{ sectionState.whyTitle }}</h3>
      </div>
      <div class="grid grid-cols-2 gap-8 sm:grid-cols-4">
        <div v-for="(attr, index) in sectionState.attributes" :key="index" class="text-center">
          <div class="about-icon-ring mx-auto flex h-20 w-20 items-center justify-center rounded-full">
            <i :class="attrIcons[index % attrIcons.length]" class="text-2xl text-[#16213e]"></i>
          </div>
          <h4 class="mt-4 text-sm font-bold uppercase tracking-wide text-neutral-900">{{ attr.title }}</h4>
          <p class="mt-2 text-sm text-neutral-500">{{ attr.content }}</p>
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
const props = defineProps({
  pageData: {
    type: Object,
    default: () => ({}),
  },
});

const attrIcons = ['fas fa-leaf', 'fas fa-people-carry', 'fas fa-handshake', 'fas fa-chart-line'];

const baseSection = {
  badge: 'Tentang Perusahaan',
  title: 'Membangun Bisnis yang Lebih Tangguh dan Kompetitif',
  content:
    'Kami hadir sebagai partner profesional bagi perusahaan yang ingin berkembang secara terarah. Melalui pengalaman, analisis mendalam, dan strategi yang tepat, kami membantu bisnis mengoptimalkan potensi, memperkuat operasional, serta menciptakan pertumbuhan yang berkelanjutan.',
  image:
    'https://images.unsplash.com/photo-1552664730-d307ca884978?w=1800&q=80',
  button: {
    text: 'Pelajari Profil Kami',
    link: '/contact',
  },
  whyTitle: 'Keunggulan Kami',
  attributes: [
    {
      title: 'Profesional',
      content: 'Didukung oleh tim berpengalaman dengan standar kerja tinggi',
    },
    {
      title: 'Strategis',
      content: 'Memberikan solusi yang selaras dengan kebutuhan bisnis Anda',
    },
    {
      title: 'Terpercaya',
      content: 'Menjaga komitmen, kualitas, dan transparansi dalam setiap kerja sama',
    },
    {
      title: 'Berkelanjutan',
      content: 'Berfokus pada pertumbuhan jangka panjang dan hasil yang terukur',
    },
  ],
};

const sectionState = ref({ ...baseSection });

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

  const badgeObj = getItemByTag('about_badge33', source)[0] || {};
  const mainObj = getItemByTag('about_main33', source)[0] || {};
  const buttonObj = getItemByTag('about_button33', source)[0] || {};
  const whyTitleObj = getItemByTag('about_why_title33', source)[0] || {};
  const atributObjs = getItemByTag('about_atribut33', source);

  sectionState.value = {
    badge: getField(badgeObj, 'title', 'content') || baseSection.badge,
    title: getField(mainObj, 'title', 'heading') || baseSection.title,
    content: getField(mainObj, 'content', 'subtitle') || baseSection.content,
    image: getField(mainObj, 'image', 'url') || baseSection.image,
    button: {
      text: getField(buttonObj, 'title', 'text') || baseSection.button.text,
      link: getField(buttonObj, 'link', 'url') || baseSection.button.link,
    },
    whyTitle: getField(whyTitleObj, 'title', 'content') || baseSection.whyTitle,
    attributes: atributObjs.length > 0
      ? atributObjs.map(attr => ({
          title: getField(attr, 'title', 'name'),
          content: getField(attr, 'content', 'description'),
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
.about-image-wrap {
  border: 4px solid #16213e;
}

.about-title {
  font-family: 'Outfit', 'Manrope', sans-serif;
}

.about-icon-ring {
  border: 3px solid #fbbf24;
  background: #fff8e6;
}
</style>
