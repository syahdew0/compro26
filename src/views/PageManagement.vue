<template>
  <div>
    <HeroSection :page-data="pageData" />
    <AboutSection :page-data="pageData" />
    <ServicesSection :page-data="pageData" />
    <companyListSection :page-data="pageData" />
    <TestimonialsSection :page-data="pageData" />
    <FAQSection :page-data="pageData" />
    <ContactSection :page-data="pageData" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import API_ENDPOINTS from '@/config/api';
import HeroSection from '@/components/sections/HeroSection.vue';
import AboutSection from '@/components/sections/AboutSection.vue';
import companyListSection from '@/components/sections/companyListSection.vue';
import ServicesSection from '@/components/sections/ServicesSection.vue';
import TestimonialsSection from '@/components/sections/TestimonialsSection.vue';
import FAQSection from '@/components/sections/FAQSection.vue';
import ContactSection from '@/components/sections/ContactSection.vue';

const HOME_PAGE = 'Home';
const HOME_STORAGE_KEY = `customPageData:${HOME_PAGE}`;

const pageData = ref({});

const fetchPageData = async () => {
  try {
    const response = await axios.get(API_ENDPOINTS.pageBySlug('home'));
    const data = response?.data?.data || response?.data || {};
    pageData.value = data;
    if (typeof window !== 'undefined') {
      localStorage.setItem(HOME_STORAGE_KEY, JSON.stringify(data));
    }
  } catch (error) {
    console.warn('Failed to fetch home page data, sections will use defaults', error);
  }
};

onMounted(() => {
  fetchPageData();
});
</script>
