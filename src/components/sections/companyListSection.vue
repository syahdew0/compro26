<template>
  <section class="portfolio-shell">
    <div class="section-container !py-14 lg:!py-20">
      <div class="section-head">
        <span class="section-kicker portfolio-kicker">{{ sectionState.badge }}</span>
        <h2 class="section-title text-[#16213e]">{{ sectionState.title }}</h2>
        <p class="section-subtitle text-[#16213e]/70">{{ sectionState.subtitle }}</p>
      </div>

      <div class="mb-10 flex flex-wrap justify-center gap-3">
        <button
          v-for="category in categories"
          :key="category.id"
          @click="selectedCategory = category.id"
          :class="[
            'category-pill rounded-sm border px-5 py-2.5 text-sm font-bold uppercase tracking-wide transition-all md:text-base',
            selectedCategory === category.id
              ? 'category-pill-active'
              : 'category-pill-idle'
          ]"
        >
          {{ category.name }}
        </button>
      </div>

      <div class="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="listing in filteredListings.slice(0, 6)"
          :key="listing.post_id"
          class="group card cursor-pointer overflow-hidden"
          @click="$router.push(`/listing/${listing.post_id}`)"
        >
          <div class="relative h-64 overflow-hidden">
            <img
              :src="listing.post?.thumbnail_url || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&q=80'"
              :alt="listing.post?.title"
              class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-[#16213e]/70 via-transparent to-transparent"></div>
            <div class="absolute left-4 top-4 rounded-sm bg-[#16213e] px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-400">
              {{ sectionState.cardTag }}
            </div>
            <div class="absolute right-4 top-4 rounded-sm bg-amber-400 px-3 py-1 text-sm font-bold text-[#16213e] shadow-md">
              {{ formatPrice(listing.price) }}
            </div>
          </div>
          <div class="p-6">
            <h3 class="mb-2 text-lg font-bold uppercase text-neutral-900 line-clamp-2">
              {{ listing.post?.title }}
            </h3>
            <p class="mb-4 text-sm text-neutral-500 line-clamp-2">
              {{ listing.post?.excerpt }}
            </p>
            <div class="flex items-center justify-between text-sm text-neutral-500">
              <div class="flex items-center">
                <i class="fas fa-map-marker-alt mr-2 text-amber-500"></i>
                {{ listing.kabupaten }}, {{ listing.provinsi }}
              </div>
              <span class="font-bold uppercase text-amber-600 group-hover:text-neutral-900">{{ sectionState.detailLabel }}</span>
            </div>
          </div>
        </article>
      </div>

      <div class="mt-12 text-center">
        <router-link :to="sectionState.buttonLink" class="btn-primary">
          {{ sectionState.buttonText }}
          <i class="fas fa-arrow-right"></i>
        </router-link>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import axios from 'axios';
import API_ENDPOINTS from '@/config/api';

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
  badge: 'Portofolio Layanan',
  title: 'Jelajahi Solusi Kami',
  subtitle: 'Eksplorasi berbagai layanan dan studi kasus yang kami kerjakan untuk klien',
  buttonText: 'Lihat Semua Solusi',
  buttonLink: '/listing',
  cardTag: 'Solution',
  detailLabel: 'Detail',
};

const sectionState = ref({ ...baseSection });
const listings = ref([]);
const categories = ref([{ id: null, name: 'Semua' }]);
const selectedCategory = ref(null);

const LISTING_TYPE = window.LISTING_TYPE || 1;
const LISTING_DISPLAY_IN = window.LISTING_DISPLAY_IN || 8;

const filteredListings = computed(() => {
  if (!selectedCategory.value) return listings.value;
  return listings.value.filter(listing =>
    listing.post?.categories?.some(cat => cat.id === selectedCategory.value)
  );
});

const formatPrice = (price) => {
  if (!price) return 'Hubungi Kami';
  const num = parseFloat(price);
  if (isNaN(num)) return price;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(num);
};

const fetchCategories = async () => {
  try {
    const response = await axios.get(API_ENDPOINTS.listings, {
      params: { listing_type: LISTING_TYPE }
    });
    const data = response.data.data || response.data || [];
    const categoriesMap = {};
    data
      .filter(listing => listing.listing_type === LISTING_TYPE)
      .forEach(listing => {
        (listing.post?.categories || []).forEach(cat => {
          if (cat.display_in === LISTING_DISPLAY_IN) {
            categoriesMap[cat.id] = { id: cat.id, name: cat.name, slug: cat.slug };
          }
        });
      });
    categories.value = [{ id: null, name: 'Semua' }, ...Object.values(categoriesMap)];
  } catch (error) {
    console.error('Error fetching categories:', error);
  }
};

const fetchListings = async () => {
  try {
    const response = await axios.get(API_ENDPOINTS.listings, {
      params: { listing_type: LISTING_TYPE }
    });
    const data = response?.data?.data || response?.data || [];
    listings.value = data.filter(listing => listing.listing_type === LISTING_TYPE);
  } catch (error) {
    console.warn('Failed to fetch listings', error);
  }
};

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

const applyContentFromProps = () => {
  const cached = getCachedHomeData();
  const source = (props.pageData && Object.keys(props.pageData || {}).length && props.pageData) || cached || {};
  const getField = (obj, key1, key2) => (obj ? obj[key1] || obj[key2] || '' : '');
  const badgeObj = getItemByTag('propertyList_badge33', source)[0] || {};
  const mainObj = getItemByTag('propertyList_main33', source)[0] || {};
  const buttonObj = getItemByTag('propertyList_button33', source)[0] || {};
  const cardTagObj = getItemByTag('propertyList_cardTag33', source)[0] || {};
  const detailLabelObj = getItemByTag('propertyList_detailLabel33', source)[0] || {};
  sectionState.value = {
    badge: getField(badgeObj, 'title', 'content') || baseSection.badge,
    title: getField(mainObj, 'title', 'heading') || baseSection.title,
    subtitle: getField(mainObj, 'content', 'subtitle') || baseSection.subtitle,
    buttonText: getField(buttonObj, 'title', 'text') || baseSection.buttonText,
    buttonLink: getField(buttonObj, 'link', 'url') || baseSection.buttonLink,
    cardTag: getField(cardTagObj, 'title', 'content') || baseSection.cardTag,
    detailLabel: getField(detailLabelObj, 'title', 'content') || baseSection.detailLabel,
  };
};

watch(() => props.pageData, () => applyContentFromProps(), { deep: true, immediate: true });
onMounted(() => { applyContentFromProps(); fetchCategories(); fetchListings(); });
</script>

<style scoped>
.portfolio-shell {
  background: linear-gradient(140deg, #fcd34d, #fbbf24);
}

.portfolio-kicker {
  color: #16213e !important;
}

.category-pill { border-color: rgba(22, 33, 62, 0.25); }
.category-pill-active { border-color: #16213e; background: #16213e; color: #fbbf24; }
.category-pill-idle { background: rgba(255, 255, 255, 0.85); color: #16213e; }
.category-pill-idle:hover { border-color: #16213e; background: #ffffff; }
</style>
