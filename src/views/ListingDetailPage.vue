<template>
  <div class="section-container">
    <div v-if="isLoading" class="py-24 text-center text-slate-500">
      <i class="fas fa-spinner fa-spin mr-2"></i> Memuat data...
    </div>

    <div v-else-if="!listing" class="py-24 text-center text-slate-500">
      <p>Data tidak ditemukan.</p>
      <router-link to="/listing" class="btn-secondary mt-6 inline-flex">Kembali ke Daftar Solusi</router-link>
    </div>

    <div v-else class="grid grid-cols-1 gap-10 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <div class="overflow-hidden rounded-3xl">
          <img
            :src="mainImage"
            :alt="listing.post?.title"
            class="h-72 w-full object-cover sm:h-96"
          />
        </div>

        <h1 class="mt-8 text-3xl font-extrabold uppercase text-neutral-900 md:text-4xl">{{ listing.post?.title }}</h1>
        <div class="mt-3 flex items-center gap-2 text-sm text-neutral-500">
          <i class="fas fa-map-marker-alt text-amber-500"></i>
          {{ listing.kabupaten }}, {{ listing.provinsi }}
        </div>

        <div class="prose prose-neutral mt-8 max-w-none" v-html="listing.post?.content || listing.post?.excerpt"></div>
      </div>

      <aside class="h-fit border border-neutral-200 bg-white p-6 shadow-sm lg:sticky lg:top-28">
        <p class="text-sm font-bold uppercase tracking-wider text-amber-600">Harga</p>
        <p class="mt-1 text-3xl font-extrabold text-neutral-900">{{ formatPrice(listing.price) }}</p>

        <div class="mt-6 space-y-3 border-t border-slate-100 pt-6 text-sm text-slate-600">
          <div class="flex justify-between"><span>Kategori</span><span class="font-semibold text-slate-800">{{ categoryNames }}</span></div>
          <div class="flex justify-between"><span>Lokasi</span><span class="font-semibold text-slate-800">{{ listing.kabupaten }}, {{ listing.provinsi }}</span></div>
          <div
            v-for="item in listing.values || []"
            :key="item.tag_name"
            class="flex justify-between"
          >
            <span>{{ formatTagName(item.tag_name) }}</span>
            <span class="ml-4 text-right font-semibold text-slate-800">{{ item.value || '-' }}</span>
          </div>
        </div>

        <router-link to="/contact" class="btn-primary mt-8 w-full">
          Hubungi Kami <i class="fas fa-arrow-right text-sm"></i>
        </router-link>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import axios from 'axios';
import API_ENDPOINTS from '@/config/api';

const route = useRoute();
const listing = ref(null);
const isLoading = ref(true);

const categoryNames = computed(() =>
  (listing.value?.post?.categories || []).map(cat => cat.name).join(', ') || '-'
);

const normalizeGallery = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw
      .filter(Boolean)
      .map((item) => (typeof item === 'string' ? item : item?.url || item?.src || item?.path || ''))
      .filter(Boolean);
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return normalizeGallery(parsed);
    } catch (error) {
      // keep as text fallback
    }
    return raw.split(',').map((v) => v.trim()).filter(Boolean);
  }
  return [];
};

const images = computed(() => {
  const fromGallery = normalizeGallery(listing.value?.post?.gallery);
  const featured = listing.value?.post?.thumbnail_url || listing.value?.thumbnail_url || '';
  const combined = featured ? [featured, ...fromGallery] : fromGallery;
  return [...new Set(combined.filter(Boolean))];
});

const mainImage = computed(() =>
  images.value[0] || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=1200&q=80'
);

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

const formatTagName = (tagName) => {
  if (!tagName) return '-';
  return String(tagName)
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const fetchListingDetail = async (postId) => {
  isLoading.value = true;
  listing.value = null;
  try {
    const response = await axios.get(API_ENDPOINTS.listingDetail(postId));
    listing.value = response?.data?.data || response?.data || null;
  } catch (error) {
    console.warn('Failed to fetch listing detail', error);
  } finally {
    isLoading.value = false;
  }
};

watch(() => route.params.id, (id) => { if (id) fetchListingDetail(id); });
onMounted(() => { fetchListingDetail(route.params.id); });
</script>
