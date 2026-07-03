<template>
  <section class="section-container">
    <div class="grid grid-cols-1 gap-12 lg:grid-cols-[0.88fr_1.12fr]">
      <div class="lg:sticky lg:top-28 lg:h-fit">
        <span class="section-kicker">{{ sectionState.badge }}</span>
        <h2 class="section-title text-left">{{ sectionState.title }}</h2>
        <p class="mt-4 max-w-md text-slate-700">{{ sectionState.description }}</p>
      </div>
      <div class="space-y-4">
        <div v-for="(faq, index) in sectionState.items" :key="index" class="faq-item overflow-hidden">
          <button @click="toggleFaq(index)" class="faq-item-trigger flex w-full items-center justify-between gap-4 p-6 text-left">
            <h3 class="pr-4 text-lg font-semibold text-slate-900">{{ faq.question }}</h3>
            <span class="flex h-9 w-9 items-center justify-center rounded-sm border" :class="openFaq === index ? 'faq-icon-open' : 'faq-icon-closed'">
              <i :class="['fas text-xs transition-transform duration-300', openFaq === index ? 'fa-chevron-up' : 'fa-chevron-down']"></i>
            </span>
          </button>
          <div v-show="openFaq === index" class="px-6 pb-6 text-slate-600">{{ faq.answer }}</div>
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
  badge: 'FAQ',
  title: 'Informasi Umum Seputar Perusahaan Kami',
  description:
    'Pelajari informasi penting mengenai layanan, proses kerja, dan cara kami membantu kebutuhan bisnis Anda.',
  items: [
    {
      question: 'Apa fokus utama perusahaan Anda?',
      answer:
        'Kami berfokus pada penyediaan solusi bisnis profesional yang membantu perusahaan meningkatkan efisiensi, memperkuat strategi, dan mencapai pertumbuhan yang berkelanjutan.',
    },
    {
      question: 'Apakah layanan tersedia untuk berbagai skala bisnis?',
      answer:
        'Ya. Kami dapat mendampingi bisnis berskala kecil, menengah, hingga korporasi dengan pendekatan yang disesuaikan berdasarkan kebutuhan dan tujuan masing-masing perusahaan.',
    },
    {
      question: 'Bagaimana proses kerja sama dengan tim Anda?',
      answer:
        'Proses dimulai dari konsultasi awal, analisis kebutuhan, penyusunan solusi, implementasi, hingga evaluasi hasil agar setiap langkah berjalan terarah dan terukur.',
    },
    {
      question: 'Apakah perusahaan saya akan mendapatkan solusi khusus?',
      answer:
        'Tentu. Kami tidak menggunakan pendekatan satu untuk semua. Setiap solusi dirancang berdasarkan kondisi bisnis, tantangan, target, dan kapasitas internal perusahaan Anda.',
    },
    {
      question: 'Mengapa harus memilih perusahaan Anda sebagai partner bisnis?',
      answer:
        'Kami mengutamakan profesionalisme, transparansi, dan hasil nyata. Dengan tim berpengalaman dan pendekatan strategis, kami siap menjadi mitra yang mendukung pertumbuhan bisnis Anda.',
    },
  ],
};

const sectionState = ref({ ...baseSection });
const openFaq = ref(0);
const toggleFaq = (index) => { openFaq.value = openFaq.value === index ? null : index; };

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
  const titleObj = getItemByTag('faq_title33', source)[0] || {};
  const itemObjs = getItemByTag('faq_item33', source);
  sectionState.value = {
    badge: getField(titleObj, 'title', 'badge') || baseSection.badge,
    title: getField(titleObj, 'content', 'heading') || baseSection.title,
    description: getField(titleObj, 'description', 'excerpt') || baseSection.description,
    items: itemObjs.length > 0
      ? itemObjs.map(item => ({ question: getField(item, 'title', 'question'), answer: getField(item, 'content', 'answer') }))
      : baseSection.items,
  };
};

watch(() => props.pageData, () => applyContentFromProps(), { deep: true, immediate: true });
onMounted(() => { applyContentFromProps(); });
</script>

<style scoped>
.faq-item { border: 1px solid rgba(20, 20, 20, 0.1); border-radius: 0.125rem; background: #ffffff; }
.faq-item-trigger:hover { background: rgba(251, 191, 36, 0.06); }
.faq-icon-open { border-color: #16213e; background: #16213e; color: #fbbf24; }
.faq-icon-closed { border-color: rgba(20, 20, 20, 0.2); color: rgb(82, 82, 82); }
</style>
