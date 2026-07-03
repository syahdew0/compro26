<template>
  <section class="section-container">
    <div class="section-head">
      <span class="section-kicker">{{ sectionState.badge }}</span>
      <h2 class="section-title">{{ sectionState.title }}</h2>
      <p class="section-subtitle">{{ sectionState.subtitle }}</p>
    </div>

    <div class="grid grid-cols-1 gap-10 md:grid-cols-3">
      <article
        v-for="(testimonial, index) in testimonials"
        :key="testimonial.id || testimonial.name"
        class="testimonial-card relative p-8"
        :class="index === 1 ? 'testimonial-card-active' : ''"
      >
        <div class="mb-5" :class="index === 1 ? 'text-[#16213e]/25' : 'text-amber-400/40'"><i class="fas fa-quote-left text-3xl"></i></div>
        <p class="mb-8 italic" :class="index === 1 ? 'text-[#16213e]' : 'text-neutral-600'">{{ testimonial.content }}</p>
        <div class="testimonial-avatar-row flex flex-col items-center gap-3 pt-2 text-center">
          <div class="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-amber-400 bg-[#16213e] text-xs font-bold text-amber-400">
            <img v-if="testimonial.avatar" :src="testimonial.avatar" :alt="testimonial.name" class="h-full w-full object-cover" />
            <span v-else>{{ getInitials(testimonial.name) }}</span>
          </div>
          <div>
            <h4 class="text-sm font-bold uppercase tracking-wide" :class="index === 1 ? 'text-[#16213e]' : 'text-neutral-900'">{{ testimonial.name }}</h4>
            <p class="text-xs" :class="index === 1 ? 'text-[#16213e]/70' : 'text-neutral-500'">{{ testimonial.role }}</p>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import axios from 'axios';
import API_ENDPOINTS from '@/config/api';

/* global defineProps */
const props = defineProps({ pageData: { type: Object, default: () => ({}) } });

const HOME_PAGE = 'Home';
const HOME_STORAGE_KEY = `customPageData:${HOME_PAGE}`;

const baseSection = {
  badge: 'Testimoni',
  title: 'Apa Kata Mereka?',
  subtitle: 'Kepuasan klien adalah prioritas utama kami. Berikut pengalaman mereka bersama kami.',
};

const sectionState = ref({ ...baseSection });
const testimonials = ref([]);
const isLoading = ref(true);

const fallbackTestimonials = [
  { id: 1, name: 'Budi Santoso', role: 'Direktur Operasional', avatar: null, content: '"Pendekatan tim sangat terstruktur. Dalam beberapa bulan, proses internal kami jadi lebih efisien dan terukur."' },
  { id: 2, name: 'Siti Nurhaliza', role: 'Head of Business Development', avatar: null, content: '"Kami terbantu dalam menyusun strategi ekspansi yang realistis. Insight-nya tajam dan mudah dieksekusi."' },
  { id: 3, name: 'Ahmad Wijaya', role: 'CEO Startup Teknologi', avatar: null, content: '"Kolaborasinya cepat, komunikatif, dan fokus ke hasil. Dampaknya langsung terasa pada performa tim kami."' },
];

const getInitials = (name) => {
  if (!name) return '?';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return String(name).slice(0, 2).toUpperCase();
};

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

const stripHtml = (html) => {
  if (!html) return '';
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') return String(html);
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || '';
};

const formatContent = (content) => {
  const text = stripHtml(content).trim();
  return text ? `"${text}"` : '""';
};

const applyContentFromProps = () => {
  const cached = getCachedHomeData();
  const source = (props.pageData && Object.keys(props.pageData || {}).length && props.pageData) || cached || {};
  const getField = (obj, key1, key2) => (obj ? obj[key1] || obj[key2] || '' : '');
  const badgeObj = getItemByTag('testimoni_badge33', source)[0] || {};
  const titleObj = getItemByTag('testimoni_title33', source)[0] || {};
  sectionState.value = {
    badge: getField(badgeObj, 'title', 'content') || baseSection.badge,
    title: getField(titleObj, 'title', 'heading') || baseSection.title,
    subtitle: getField(titleObj, 'content', 'subtitle') || baseSection.subtitle,
  };
};

const fetchTestimonials = async () => {
  isLoading.value = true;
  try {
    const response = await axios.get(API_ENDPOINTS.testimonials);
    const data = response?.data?.data || response?.data || [];
    testimonials.value = (Array.isArray(data) ? data : []).map(item => ({
      id: item.id,
      name: item.author_name || item.title || 'Anonim',
      role: item.author_position || item.excerpt || '',
      avatar: item.thumbnail_url || null,
      content: formatContent(item.content || ''),
    }));
    if (!testimonials.value.length) { testimonials.value = fallbackTestimonials; }
  } catch (error) {
    console.warn('Failed to fetch testimonials, using defaults', error);
    testimonials.value = fallbackTestimonials;
  } finally { isLoading.value = false; }
};

watch(() => props.pageData, () => applyContentFromProps(), { deep: true, immediate: true });
onMounted(() => { applyContentFromProps(); fetchTestimonials(); });
</script>

<style scoped>
.testimonial-card {
  border: 1px solid rgba(20, 20, 20, 0.1);
  border-radius: 0.25rem;
  background: #f8f8f8;
  position: relative;
}

.testimonial-card::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -10px;
  width: 18px;
  height: 18px;
  background: inherit;
  border-right: 1px solid rgba(20, 20, 20, 0.1);
  border-bottom: 1px solid rgba(20, 20, 20, 0.1);
  transform: translateX(-50%) rotate(45deg);
}

.testimonial-card-active {
  background: #fbbf24;
  border-color: #fbbf24;
  transform: translateY(-8px);
  box-shadow: 0 24px 48px -32px rgba(251, 191, 36, 0.7);
}
</style>
