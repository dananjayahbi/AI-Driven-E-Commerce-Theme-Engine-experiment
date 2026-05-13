import type { ComponentType } from 'react';
import HeroBanner from '@/components/sections/HeroBanner';
import FeaturedProducts from '@/components/sections/FeaturedProducts';
import AnnouncementBar from '@/components/sections/AnnouncementBar';
import NavigationHeader from '@/components/sections/NavigationHeader';
import CategoryGrid from '@/components/sections/CategoryGrid';
import Testimonials from '@/components/sections/Testimonials';
import NewsletterSignup from '@/components/sections/NewsletterSignup';
import ContentBlock from '@/components/sections/ContentBlock';
import ContactForm from '@/components/sections/ContactForm';
import Footer from '@/components/sections/Footer';
import ProductCarousel from '@/components/sections/ProductCarousel';
import PromoBanner from '@/components/sections/PromoBanner';
import VideoEmbed from '@/components/sections/VideoEmbed';
import BrandStory from '@/components/sections/BrandStory';
import TrustBadges from '@/components/sections/TrustBadges';
import FAQSection from '@/components/sections/FAQSection';

// The ComponentMap maps each component type_key to its React component.
// NEVER modify this based on AI-generated content.
// To add a component: implement it in /sections, then add it here.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ComponentMap: Record<string, ComponentType<any>> = {
  HeroBanner,
  FeaturedProducts,
  AnnouncementBar,
  NavigationHeader,
  CategoryGrid,
  Testimonials,
  NewsletterSignup,
  ContentBlock,
  ContactForm,
  Footer,
  ProductCarousel,
  PromoBanner,
  VideoEmbed,
  BrandStory,
  TrustBadges,
  FAQSection,
};

export default ComponentMap;
