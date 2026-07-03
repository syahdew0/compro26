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
      <div class="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div class="relative w-full max-w-sm">
          <i class="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
          <input
            v-model="searchTerm"
            type="text"
            placeholder="Cari solusi..."
            class="w-full rounded-sm border border-neutral-200 py-2.5 pl-11 pr-4 text-sm focus:border-amber-400 focus:outline-none"
          />
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            v-for="category in categories"
            :key="category.id"
            @click="selectedCategory = category.id; currentPage = 1"
            :class="[
              'category-pill rounded-sm border px-4 py-2 text-sm font-bold uppercase tracking-wide transition-all',
              selectedCategory === category.id ? 'category-pill-active' : 'category-pill-idle'
            ]"
          >
            {{ category.name }}
          </button>
        </div>
      </div>

      <div v-if="isLoading" class="py-20 text-center text-slate-500">
        <i class="fas fa-spinner fa-spin mr-2"></i> Memuat data...
      </div>

      <div v-else-if="!paginatedListings.length" class="py-20 text-center text-slate-500">
        Tidak ada solusi yang ditemukan.
      </div>

      <div v-else class="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="listing in paginatedListings"
          :key="listing.post_id"
          class="group card cursor-pointer overflow-hidden"
          @click="$router.push(`/listing/${listing.post_id}`)"
        >
          <div class="relative h-56 overflow-hidden">
            <img
              :src="listing.post?.thumbnail_url || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&q=80'"
              :alt="listing.post?.title"
              class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div class="absolute right-4 top-4 bg-amber-400 px-3 py-1 text-sm font-bold text-[#16213e] shadow-md">
              {{ formatPrice(listing.price) }}
            </div>
          </div>
          <div class="p-6">
            <h3 class="mb-2 text-lg font-bold uppercase text-neutral-900 line-clamp-2">{{ listing.post?.title }}</h3>
            <p class="mb-4 text-sm text-neutral-500 line-clamp-2">{{ listing.post?.excerpt }}</p>
            <div class="flex items-center justify-between text-sm text-neutral-500">
              <div class="flex items-center">
                <i class="fas fa-map-marker-alt mr-2 text-amber-500"></i>
                {{ listing.kabupaten }}, {{ listing.provinsi }}
              </div>
              <span class="font-bold uppercase text-amber-600 group-hover:text-neutral-900">Detail</span>
            </div>
          </div>
        </article>
      </div>

      <div v-if="totalPages > 1" class="mt-12 flex justify-center gap-2">
        <button
          class="pager-btn"
          :disabled="currentPage === 1"
          @click="currentPage--"
        >
          <i class="fas fa-chevron-left"></i>
        </button>
        <button
          v-for="page in totalPages"
          :key="page"
          class="pager-btn"
          :class="{ 'pager-btn-active': page === currentPage }"
          @click="currentPage = page"
        >
          {{ page }}
        </button>
        <button
          class="pager-btn"
          :disabled="currentPage === totalPages"
          @click="currentPage++"
        >
          <i class="fas fa-chevron-right"></i>
        </button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import axios from 'axios';
import API_ENDPOINTS from '@/config/api';

const LISTING_TYPE = window.LISTING_TYPE || 1;
const LISTING_DISPLAY_IN = window.LISTING_DISPLAY_IN || 8;
const PAGE_SIZE = 9;

const baseSection = {
  badge: 'Solusi Kami',
  title: 'Jelajahi Semua Solusi',
  subtitle: 'Temukan layanan dan studi kasus yang paling sesuai dengan kebutuhan bisnis Anda',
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
    const response = await axios.get(API_ENDPOINTS.pageBySlug('listing'));
    const data = response?.data?.data || response?.data || {};
    const badgeObj = getItemByTag('listing_badge33', data)[0] || {};
    const mainObj = getItemByTag('listing_main33', data)[0] || {};
    sectionState.value = {
      badge: getField(badgeObj, 'title', 'content') || baseSection.badge,
      title: getField(mainObj, 'title', 'heading') || baseSection.title,
      subtitle: getField(mainObj, 'content', 'subtitle') || baseSection.subtitle,
    };
  } catch (error) {
    console.warn('Failed to fetch listing page header, using defaults', error);
  }
};

const listings = ref([]);
const selectedCategory = ref(null);
const searchTerm = ref('');
const currentPage = ref(1);
const isLoading = ref(true);

const categories = computed(() => {
  const categoriesMap = {};
  listings.value.forEach(listing => {
    (listing.post?.categories || []).forEach(cat => {
      if (cat.display_in === LISTING_DISPLAY_IN) {
        categoriesMap[cat.id] = { id: cat.id, name: cat.name, slug: cat.slug };
      }
    });
  });
  return [{ id: null, name: 'Semua' }, ...Object.values(categoriesMap)];
});

const filteredListings = computed(() => {
  let result = listings.value;
  if (selectedCategory.value) {
    result = result.filter(listing =>
      listing.post?.categories?.some(cat => cat.id === selectedCategory.value)
    );
  }
  if (searchTerm.value.trim()) {
    const term = searchTerm.value.trim().toLowerCase();
    result = result.filter(listing =>
      (listing.post?.title || '').toLowerCase().includes(term)
    );
  }
  return result;
});

const totalPages = computed(() => Math.max(1, Math.ceil(filteredListings.value.length / PAGE_SIZE)));

const paginatedListings = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE;
  return filteredListings.value.slice(start, start + PAGE_SIZE);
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

const fetchListings = async () => {
  isLoading.value = true;
  try {
    const response = await axios.get(API_ENDPOINTS.listings, {
      params: { listing_type: LISTING_TYPE },
    });
    const data = response?.data?.data || response?.data || [];
    listings.value = data.filter(listing => listing.listing_type === LISTING_TYPE);
  } catch (error) {
    console.warn('Failed to fetch listings', error);
  } finally {
    isLoading.value = false;
  }
};

watch(filteredListings, () => { currentPage.value = 1; });

onMounted(() => {
  fetchPageHeader();
  fetchListings();
});
</script>

<style scoped>
.listing-hero {
  background: #f7f7f7;
}

.category-pill { border-color: rgba(22, 33, 62, 0.2); }
.category-pill-active { border-color: #16213e; background: #16213e; color: #fbbf24; }
.category-pill-idle { background: rgba(255, 255, 255, 0.92); color: rgb(38, 38, 38); }
.category-pill-idle:hover { border-color: rgba(251, 191, 36, 0.6); color: #f59e0b; }

.pager-btn {
  display: flex;
  height: 2.5rem;
  width: 2.5rem;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(20, 20, 20, 0.15);
  font-size: 0.875rem;
  font-weight: 700;
  color: rgb(38, 38, 38);
}

.pager-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.pager-btn-active {
  border-color: #16213e;
  background: #16213e;
  color: #fbbf24;
}
</style>
