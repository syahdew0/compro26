<template>
  <div>
    <section class="listing-hero">
      <div class="section-container !pb-8">
        <div class="section-head">
          <span class="section-kicker">{{ sectionState.badge }}</span>
          <h1 class="section-title">{{ sectionState.title }}</h1>
          <p class="section-subtitle">{{ sectionState.subtitle }}</p>
        </div>4

        <div class="relative mx-auto mt-8 max-w-xl">
          <i class="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
          <input
            v-model="searchTerm"
            type="text"
            placeholder="Cari topik bantuan..."
            class="w-full rounded-sm border border-neutral-200 bg-white py-3 pl-11 pr-4 text-sm shadow-sm focus:border-amber-400 focus:outline-none"
          />
        </div>
      </div>
    </section>

    <section class="section-container !pt-0">
      <div v-if="!filteredFaqs.length" class="py-16 text-center text-neutral-500">
        Tidak ada topik yang cocok dengan pencarian Anda.
      </div>

      <div v-else class="mx-auto max-w-3xl space-y-4">
        <div v-for="(faq, index) in filteredFaqs" :key="index" class="faq-item overflow-hidden">
          <button @click="toggleFaq(index)" class="faq-item-trigger flex w-full items-center justify-between gap-4 p-6 text-left">
            <h3 class="pr-4 text-lg font-bold text-neutral-900">{{ faq.question }}</h3>
            <span class="flex h-9 w-9 items-center justify-center border" :class="openFaq === index ? 'faq-icon-open' : 'faq-icon-closed'">
              <i :class="['fas text-xs', openFaq === index ? 'fa-chevron-up' : 'fa-chevron-down']"></i>
            </span>
          </button>
          <div v-show="openFaq === index" class="px-6 pb-6 text-neutral-500">{{ faq.answer }}</div>
        </div>
      </div>

      <div class="mt-14 text-center">
        <p class="text-neutral-500">{{ sectionState.cta.message }}</p>
        <router-link :to="sectionState.cta.buttonLink" class="btn-primary mt-4">
          {{ sectionState.cta.buttonText }} <i class="fas fa-arrow-right text-sm"></i>
        </router-link>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import API_ENDPOINTS from '@/config/api';

const searchTerm = ref('');
const openFaq = ref(0);

const baseSection = {
  badge: 'Pusat Bantuan',
  title: 'Ada yang Bisa Kami Bantu?',
  subtitle: 'Cari jawaban dari pertanyaan yang sering diajukan, atau hubungi tim kami langsung',
  cta: {
    message: 'Belum menemukan jawaban yang Anda cari?',
    buttonText: 'Hubungi Tim Kami',
    buttonLink: '/contact',
  },
};

const sectionState = ref({ ...baseSection });

const parse = (data) => {
  if (!data) return null;
  if (typeof data === 'string') {
    try { return JSON.parse(data); } catch (err) { return null; }
  }
  return data;
};

const getItemByTag = (tag, allData) => {
  const section = allData?.[tag];
  if (!section) return [];
  const parseItem = (item) => parse(item) || {};
  return Array.isArray(section) ? section.map(parseItem) : [parseItem(section)];
};

const getField = (obj, key1, key2) => (obj ? obj[key1] || obj[key2] || '' : '');

const fallbackFaqs = [
  { question: 'Bagaimana cara memulai kerja sama dengan tim Anda?', answer: 'Hubungi kami melalui form kontak atau telepon. Tim kami akan mengatur sesi konsultasi awal untuk memahami kebutuhan Anda.' },
  { question: 'Layanan apa saja yang tersedia?', answer: 'Kami menyediakan konsultasi strategi, pendampingan eksekusi, manajemen proyek, analisis kinerja, pelatihan tim, dan dukungan berkelanjutan.' },
  { question: 'Berapa lama waktu respon tim support?', answer: 'Tim kami umumnya merespon dalam 1x24 jam pada hari kerja.' },
  { question: 'Apakah tersedia sesi konsultasi gratis?', answer: 'Ya, kami menyediakan sesi konsultasi awal tanpa biaya untuk memahami kebutuhan bisnis Anda.' },
  { question: 'Bagaimana cara melacak progres proyek?', answer: 'Setiap klien mendapatkan akses ke laporan progres berkala serta sesi review rutin bersama tim.' },
];

const faqs = ref([...fallbackFaqs]);

const filteredFaqs = computed(() => {
  if (!searchTerm.value.trim()) return faqs.value;
  const term = searchTerm.value.trim().toLowerCase();
  return faqs.value.filter(faq =>
    faq.question.toLowerCase().includes(term) || faq.answer.toLowerCase().includes(term)
  );
});

const toggleFaq = (index) => { openFaq.value = openFaq.value === index ? null : index; };

const fetchHelpContent = async () => {
  try {
    const response = await axios.get(API_ENDPOINTS.pageBySlug('help'));
    const data = response?.data?.data || response?.data || {};

    const badgeObj = getItemByTag('help_badge33', data)[0] || {};
    const mainObj = getItemByTag('help_main33', data)[0] || {};
    const ctaObj = getItemByTag('help_cta33', data)[0] || {};
    const ctaButtonObj = getItemByTag('help_ctaButton33', data)[0] || {};
    sectionState.value = {
      badge: getField(badgeObj, 'title', 'content') || baseSection.badge,
      title: getField(mainObj, 'title', 'heading') || baseSection.title,
      subtitle: getField(mainObj, 'content', 'subtitle') || baseSection.subtitle,
      cta: {
        message: getField(ctaObj, 'content', 'title') || baseSection.cta.message,
        buttonText: getField(ctaButtonObj, 'title', 'text') || baseSection.cta.buttonText,
        buttonLink: getField(ctaButtonObj, 'link', 'url') || baseSection.cta.buttonLink,
      },
    };

    const itemObjs = getItemByTag('faq_item33', data);
    if (itemObjs.length > 0) {
      faqs.value = itemObjs.map(item => ({
        question: getField(item, 'title', 'question'),
        answer: getField(item, 'content', 'answer'),
      }));
    }
  } catch (error) {
    console.warn('Failed to fetch help content, using defaults', error);
  }
};

onMounted(() => {
  fetchHelpContent();
});
</script>

<style scoped>
.listing-hero { background: #f7f7f7; }
.faq-item { border: 1px solid rgba(20, 20, 20, 0.1); background: #ffffff; }
.faq-item-trigger:hover { background: rgba(234, 88, 12, 0.04); }
.faq-icon-open { border-color: #16213e; background: #16213e; color: #fbbf24; }
.faq-icon-closed { border-color: rgba(20, 20, 20, 0.2); color: rgb(82, 82, 82); }
</style>
