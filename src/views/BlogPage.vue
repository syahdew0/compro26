<template>
  <div>
    <section class="listing-hero">
      <div class="section-container !pb-8">
        <div class="section-head">
          <span class="section-kicker">{{ sectionState.badge }}</span>
          <h1 class="section-title">{{ sectionState.title }}</h1>
          <p class="section-subtitle">{{ sectionState.subtitle }}</p>
        </div>
      </div>
    </section>

    <section class="section-container !pt-0">
      <div class="mb-8 flex flex-wrap justify-center gap-3">
        <button
          v-for="category in categories"
          :key="category.id"
          @click="selectedCategory = category.id"
          :class="[
            'category-pill rounded-sm border px-4 py-2 text-sm font-bold uppercase tracking-wide transition-all',
            selectedCategory === category.id ? 'category-pill-active' : 'category-pill-idle'
          ]"
        >
          {{ category.name }}
        </button>
      </div>

      <div v-if="isLoading" class="py-20 text-center text-slate-500">
        <i class="fas fa-spinner fa-spin mr-2"></i> Memuat artikel...
      </div>

      <div v-else-if="!filteredPosts.length" class="py-20 text-center text-slate-500">
        Belum ada artikel untuk kategori ini.
      </div>

      <div v-else class="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="post in filteredPosts"
          :key="post.id"
          class="group card cursor-pointer overflow-hidden"
          @click="openPost(post)"
        >
          <div class="relative h-52 overflow-hidden">
            <img
              :src="post.thumbnail_url || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600&q=80'"
              :alt="post.title"
              class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          </div>
          <div class="p-6">
            <p class="mb-2 text-xs font-bold uppercase tracking-wider text-amber-600">{{ formatDate(post.created_at) }}</p>
            <h3 class="mb-2 text-lg font-bold uppercase text-neutral-900 line-clamp-2">{{ post.title }}</h3>
            <p class="text-sm text-neutral-500 line-clamp-3">{{ post.excerpt }}</p>
          </div>
        </article>
      </div>
    </section>

    <div v-if="activePost" class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" @click.self="activePost = null">
      <div class="max-h-[85vh] w-full max-w-2xl overflow-y-auto bg-white p-8">
        <button class="mb-4 text-sm font-bold uppercase text-neutral-500 hover:text-amber-600" @click="activePost = null">
          <i class="fas fa-arrow-left mr-2"></i>Kembali
        </button>
        <h2 class="text-2xl font-extrabold uppercase text-neutral-900">{{ activePost.title }}</h2>
        <p class="mt-1 text-xs font-bold uppercase tracking-wider text-amber-600">{{ formatDate(activePost.created_at) }}</p>
        <div class="prose prose-neutral mt-6 max-w-none" v-html="activePost.content || activePost.excerpt"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import API_ENDPOINTS from '@/config/api';

const baseSection = {
  badge: 'Blog & Insight',
  title: 'Artikel & Wawasan Terbaru',
  subtitle: 'Kumpulan artikel, studi kasus, dan insight seputar strategi bisnis',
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

const fetchPageHeader = async () => {
  try {
    const response = await axios.get(API_ENDPOINTS.pageBySlug('blog'));
    const data = response?.data?.data || response?.data || {};
    const badgeObj = getItemByTag('blog_badge33', data)[0] || {};
    const mainObj = getItemByTag('blog_main33', data)[0] || {};
    sectionState.value = {
      badge: getField(badgeObj, 'title', 'content') || baseSection.badge,
      title: getField(mainObj, 'title', 'heading') || baseSection.title,
      subtitle: getField(mainObj, 'content', 'subtitle') || baseSection.subtitle,
    };
  } catch (error) {
    console.warn('Failed to fetch blog page header, using defaults', error);
  }
};

const posts = ref([]);
const categories = ref([{ id: null, name: 'Semua' }]);
const selectedCategory = ref(null);
const isLoading = ref(true);
const activePost = ref(null);

const filteredPosts = computed(() => {
  if (!selectedCategory.value) return posts.value;
  return posts.value.filter(post =>
    post.categories?.some(cat => cat.id === selectedCategory.value)
  );
});

const formatDate = (date) => {
  if (!date) return '';
  try {
    return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(date));
  } catch (error) {
    return '';
  }
};

const openPost = async (post) => {
  activePost.value = post;
  if (post.slug) {
    try {
      const response = await axios.get(API_ENDPOINTS.postBySlug(post.slug));
      const data = response?.data?.data || response?.data;
      if (data) activePost.value = data;
    } catch (error) {
      console.warn('Failed to fetch post detail', error);
    }
  }
};

const fetchPosts = async () => {
  isLoading.value = true;
  try {
    const response = await axios.get(API_ENDPOINTS.allPosts());
    const data = response?.data?.data || response?.data || [];
    posts.value = Array.isArray(data) ? data : [];
  } catch (error) {
    console.warn('Failed to fetch posts', error);
  } finally {
    isLoading.value = false;
  }
};

const fetchCategories = async () => {
  try {
    const response = await axios.get(API_ENDPOINTS.categories);
    const data = response?.data?.data || response?.data || [];
    categories.value = [{ id: null, name: 'Semua' }, ...data.map(cat => ({ id: cat.id, name: cat.name }))];
  } catch (error) {
    console.warn('Failed to fetch categories', error);
  }
};

onMounted(() => {
  fetchPageHeader();
  fetchPosts();
  fetchCategories();
});
</script>

<style scoped>
.listing-hero { background: #f7f7f7; }
.category-pill { border-color: rgba(22, 33, 62, 0.2); }
.category-pill-active { border-color: #16213e; background: #16213e; color: #fbbf24; }
.category-pill-idle { background: rgba(255, 255, 255, 0.92); color: rgb(38, 38, 38); }
.category-pill-idle:hover { border-color: rgba(251, 191, 36, 0.6); color: #f59e0b; }
</style>
