import type { Testimonial, TestimonialBannerConfig } from "@/types/testimonial";

export const TESTIMONIAL_BANNER: TestimonialBannerConfig = {
  // eyebrow: "Customer Stories",
  title: "Trusted by",
  accentTitle: "Happy Clients",
  subtitle:
    "Discover how our growth systems and creative execution have made a lasting impact on brands just like yours.",
  bannerImage: "/testimonials/banner-bg.jpg",
};

export const TESTIMONIALS: readonly Testimonial[] = [
  {
    id: "aarav-mehta",
    num: "01",
    name: "Aarav Mehta",
    role: "Founder & CEO",
    company: "VeloStack SaaS",
    location: "Surat, IN",
    sector: "B2B Software",
    metric: "+3.8x Qualified Demos",
    rating: 5,
    quote:
      "We were struggling to turn paid clicks into real sales conversations — our funnel felt disconnected, and ad costs kept climbing.",
    highlight:
      "MIVAAN rebuilt every step with clarity and speed, cutting our cost per demo by 41% while tripling pipeline volume.",
    avatar: "/testimonials/client-1.jpg",
    column: "left",
  },
  {
    id: "naina-kapoor",
    num: "02",
    name: "Naina Kapoor",
    role: "Head of Marketing",
    company: "Aurelia Wellness",
    location: "Mumbai, IN",
    sector: "D2C Skincare",
    metric: "+4.2x Paid ROAS",
    rating: 5,
    quote:
      "I had tested three different agencies without consistent results before partnering with MIVAAN. They immediately spotted what our landing pages were missing.",
    highlight:
      "Every creative sprint was backed by conversion data, giving us confidence and repeatable ROAS every single month.",
    avatar: "/testimonials/client-2.jpg",
    column: "right",
  },
  {
    id: "rohan-deshmukh",
    num: "03",
    name: "Rohan Deshmukh",
    role: "Managing Partner",
    company: "Skyline Estates",
    location: "Ahmedabad, IN",
    sector: "Luxury Real Estate",
    metric: "420+ Verified Leads/mo",
    rating: 5,
    quote:
      "Before working together, our digital ads brought low-intent enquiries that wasted our sales team's hours.",
    highlight:
      "They engineered high-intent property funnels and localized campaigns that became our highest-converting revenue channel.",
    avatar: "/testimonials/client-3.jpg",
    column: "left",
  },
  {
    id: "meera-nair",
    num: "04",
    name: "Meera Nair",
    role: "Co-Founder",
    company: "Kora Botanics",
    location: "Bengaluru, IN",
    sector: "Clean Beauty",
    metric: "+185% Organic Reach",
    rating: 5,
    quote:
      "Trying to coordinate freelancers for website design, reels, and ads left our brand voice fragmented across platforms.",
    highlight:
      "Having MIVAAN manage strategy, visuals, and campaigns under one roof unified our identity and doubled repeat orders.",
    avatar: "/testimonials/client-4.jpg",
    column: "right",
  },
  {
    id: "vikram-patel",
    num: "05",
    name: "Dr. Vikram Patel",
    role: "Clinical Director",
    company: "NovaCare Clinics",
    location: "Surat, IN",
    sector: "Healthcare",
    metric: "94% Booking Fill Rate",
    rating: 5,
    quote:
      "We needed steady patient bookings rather than vanity impressions or confusing marketing jargon.",
    highlight:
      "Their transparent reporting, local SEO structure, and booking pages keep our appointment calendar consistently full.",
    avatar: "/testimonials/client-5.jpg",
    column: "left",
  },
  {
    id: "ananya-verma",
    num: "06",
    name: "Ananya Verma",
    role: "VP of Growth",
    company: "FinEdge Advisory",
    location: "Pune, IN",
    sector: "FinTech",
    metric: "-36% Acquisition Cost",
    rating: 5,
    quote:
      "Scaling regulated financial products online is tough when messaging isn't sharp and compliant.",
    highlight:
      "MIVAAN operates like an embedded growth team, refining copy and funnels every week for measurable acquisition gains.",
    avatar: "/testimonials/client-6.jpg",
    column: "right",
  },
];
