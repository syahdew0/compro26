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
      <div class="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div class="space-y-4">
          <div v-for="(info, index) in sectionState.contactInfo" :key="index" class="contact-info-card p-5 md:p-6">
            <div class="flex items-start gap-4">
              <div class="flex h-12 w-12 items-center justify-center rounded-full bg-[#16213e] text-amber-400">
                <i :class="info.icon" class="text-lg"></i>
              </div>
              <div class="min-w-0">
                <h3 class="font-bold uppercase text-neutral-900">{{ info.title }}</h3>
                <a v-if="info.link" :href="info.link" class="mt-1 block break-all text-neutral-500 transition-colors hover:text-amber-600">{{ info.value }}</a>
                <p v-else class="mt-1 text-neutral-500">{{ info.value }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="contact-form-card p-8">
          <div v-if="submitted" class="py-10 text-center">
            <div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#16213e] text-amber-400">
              <i class="fas fa-check text-2xl"></i>
            </div>
            <h3 class="text-xl font-extrabold uppercase text-neutral-900">Pesan Terkirim</h3>
            <p class="mt-2 text-neutral-500">Terima kasih, tim kami akan segera menghubungi Anda.</p>
            <button class="btn-secondary mt-6" @click="resetForm">Kirim Pesan Lain</button>
          </div>

          <form v-else class="space-y-5" @submit.prevent="submitForm">
            <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label class="mb-1.5 block text-sm font-bold uppercase tracking-wide text-neutral-700">Nama Lengkap</label>
                <input v-model="form.name" type="text" required class="form-input" placeholder="Nama Anda" />
              </div>
              <div>
                <label class="mb-1.5 block text-sm font-bold uppercase tracking-wide text-neutral-700">Email</label>
                <input v-model="form.email" type="email" required class="form-input" placeholder="email@perusahaan.com" />
              </div>
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-bold uppercase tracking-wide text-neutral-700">Nomor Telepon</label>
              <input v-model="form.phone" type="tel" class="form-input" placeholder="08xx-xxxx-xxxx" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-bold uppercase tracking-wide text-neutral-700">Pesan</label>
              <textarea v-model="form.message" rows="5" required class="form-input" placeholder="Ceritakan kebutuhan Anda..."></textarea>
            </div>
            <button type="submit" class="btn-primary w-full" :disabled="isSubmitting">
              <i v-if="isSubmitting" class="fas fa-spinner fa-spin"></i>
              {{ isSubmitting ? 'Mengirim...' : 'Kirim Pesan' }}
            </button>
          </form>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import axios from 'axios';
import API_ENDPOINTS from '@/config/api';

const baseSection = {
  badge: 'Hubungi Kami',
  title: 'Mari Berdiskusi',
  subtitle: 'Isi form di bawah ini atau hubungi kami langsung melalui kontak yang tersedia',
  contactInfo: [
    { icon: 'fas fa-phone', title: 'Telepon', value: '+62 812-3456-7890', link: 'tel:+6281234567890' },
    { icon: 'fas fa-envelope', title: 'Email', value: 'hello@companyprofile.com', link: 'mailto:hello@companyprofile.com' },
    { icon: 'fas fa-map-marker-alt', title: 'Alamat', value: 'Jakarta, Indonesia' },
    { icon: 'fas fa-clock', title: 'Jam Operasional', value: 'Senin - Jumat, 09.00 - 17.00 WIB' },
  ],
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

const fetchPageContent = async () => {
  try {
    const response = await axios.get(API_ENDPOINTS.pageBySlug('contact'));
    const data = response?.data?.data || response?.data || {};
    const badgeObj = getItemByTag('contact_badge33', data)[0] || {};
    const mainObj = getItemByTag('contact_main33', data)[0] || {};
    const infoObjs = getItemByTag('contact_page_info33', data);
    sectionState.value = {
      badge: getField(badgeObj, 'title', 'content') || baseSection.badge,
      title: getField(mainObj, 'title', 'heading') || baseSection.title,
      subtitle: getField(mainObj, 'content', 'subtitle') || baseSection.subtitle,
      contactInfo: infoObjs.length > 0
        ? infoObjs.map(info => ({
            icon: getField(info, 'icon', 'iconClass'),
            title: getField(info, 'title', 'name'),
            value: getField(info, 'content', 'value'),
            link: getField(info, 'link', 'Link'),
          }))
        : baseSection.contactInfo,
    };
  } catch (error) {
    console.warn('Failed to fetch contact page content, using defaults', error);
  }
};

onMounted(() => {
  fetchPageContent();
});

const form = reactive({ name: '', email: '', phone: '', message: '' });
const isSubmitting = ref(false);
const submitted = ref(false);

const resetForm = () => {
  form.name = '';
  form.email = '';
  form.phone = '';
  form.message = '';
  submitted.value = false;
};

const submitForm = async () => {
  isSubmitting.value = true;
  try {
    await new Promise((resolve) => setTimeout(resolve, 600));
    submitted.value = true;
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
.listing-hero { background: #f7f7f7; }
.contact-info-card { border: 1px solid rgba(20, 20, 20, 0.1); background: rgba(255, 255, 255, 0.9); }
.contact-form-card { border: 1px solid rgba(20, 20, 20, 0.1); background: #fff; box-shadow: 0 20px 60px -40px rgba(0, 0, 0, 0.35); }

.form-input {
  width: 100%;
  border-radius: 0.125rem;
  border: 1px solid rgba(20, 20, 20, 0.18);
  padding: 0.65rem 1rem;
  font-size: 0.875rem;
  color: rgb(23, 23, 23);
}

.form-input:focus {
  outline: none;
  border-color: #fbbf24;
}
</style>
