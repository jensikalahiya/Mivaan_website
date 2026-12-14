export interface PortfolioMediaItem {
  id: string;
  num: string;
  title: string;
  image: string;
  mobileImage?: string;
}

export const PORTFOLIO_GALLERY: PortfolioMediaItem[] = [
  { id: "aviva", num: "01", title: "Aviva", image: "/assets/portfolios/aviva-desktop.webp", mobileImage: "/assets/portfolios/aviva-mobile-300.webp" },
  { id: "bambam", num: "02", title: "Bambam", image: "/assets/portfolios/bambam-desktop.webp", mobileImage: "/assets/portfolios/bambam-mobile-300.webp" },
  { id: "befoed", num: "03", title: "Befoed", image: "/assets/portfolios/befoed-desktop.webp", mobileImage: "/assets/portfolios/befoed-mobile-300.webp" },
  { id: "cabnetwork", num: "04", title: "Cab Network", image: "/assets/portfolios/cabnetwork-desktop.webp", mobileImage: "/assets/portfolios/cabnetwork-mobile-300.webp" },
  { id: "cochat", num: "05", title: "CoChat", image: "/assets/portfolios/cochat-desktop.webp", mobileImage: "/assets/portfolios/cochat-mobile-300.webp" },
  { id: "fixify", num: "06", title: "Fixify", image: "/assets/portfolios/fixify-desktop.webp", mobileImage: "/assets/portfolios/fixify-mobile-300.webp" },
  { id: "kratos", num: "07", title: "Kratos", image: "/assets/portfolios/kratos-desktop.webp", mobileImage: "/assets/portfolios/kratos-mobile-300.webp" },
  { id: "pavitram", num: "08", title: "Pavitram", image: "/assets/portfolios/pavitram-desktop.webp", mobileImage: "/assets/portfolios/pavitram-mobile-300.webp" },
  { id: "sainath", num: "09", title: "Sainath", image: "/assets/portfolios/sainath-desktop.webp", mobileImage: "/assets/portfolios/sainath-mobile-300.webp" },
  { id: "tyohar", num: "10", title: "Tyohar", image: "/assets/portfolios/tyohar-desktop.webp", mobileImage: "/assets/portfolios/tyohar-mobile-300.webp" },
  { id: "vedikvani", num: "11", title: "Vedik Vani", image: "/assets/portfolios/vedikvani-desktop.webp" },
  { id: "yokredd", num: "12", title: "Yokredd", image: "/assets/portfolios/yokredd-desktop.webp", mobileImage: "/assets/portfolios/yokredd-mobile-300.webp" },
];

export interface ProjectItem {
  id: string;
  num: string;
  title: string;
  client: string;
  period: string;
  metric: string;
  summary: string;
  tags: string[];
  primaryImage: string;
  secondaryImage: string;
  folderBg: string;
  tabBg: string;
  folderFill: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: "healthcare-website-system",
    num: "01",
    title: "Healthcare Website System",
    client: "Healthcare",
    period: "Website + SEO",
    metric: "Patient enquiry flow",
    summary:
      "Built for patient enquiries with clear service paths, practitioner credibility, and fast mobile booking journeys.",
    tags: ["Website Design", "SEO Architecture", "Lead Flow"],
    primaryImage: "/assets/portfolios/aviva-desktop.webp",
    secondaryImage: "/assets/portfolios/bambam-desktop.webp",
    folderBg:
      "linear-gradient(145deg, #E30613 0%, #B1050F 55%, #78040A 100%)",
    tabBg: "#E30613",
    folderFill: "#E30613",
  },
  {
    id: "real-estate-lead-page",
    num: "02",
    title: "Real Estate Lead Page",
    client: "Real Estate",
    period: "Landing Page",
    metric: "Property lead capture",
    summary:
      "Designed for property leads with offer-first copy, interactive floor-plan highlights, and zero-friction contact actions.",
    tags: ["Landing Page", "Conversion Copy", "Lead Capture"],
    primaryImage: "/assets/portfolios/befoed-desktop.webp",
    secondaryImage: "/assets/portfolios/cabnetwork-desktop.webp",
    folderBg:
      "linear-gradient(145deg, #CA0511 0%, #98040D 58%, #620309 100%)",
    tabBg: "#CA0511",
    folderFill: "#CA0511",
  },
  {
    id: "social-brand-kit",
    num: "03",
    title: "Social Brand Kit",
    client: "Branding",
    period: "Social Kit",
    metric: "Campaign-ready assets",
    summary:
      "Reusable campaign creatives, editorial post templates, and high-contrast promotional assets built for daily velocity.",
    tags: ["Brand System", "Ad Creatives", "Social Kits"],
    primaryImage: "/assets/portfolios/cochat-desktop.webp",
    secondaryImage: "/assets/portfolios/fixify-desktop.webp",
    folderBg:
      "linear-gradient(145deg, #E81622 0%, #B60610 55%, #72040B 100%)",
    tabBg: "#E81622",
    folderFill: "#E81622",
  },
  {
    id: "meta-ads-campaign",
    num: "04",
    title: "Meta Ads Campaign",
    client: "Performance",
    period: "Meta Ads",
    metric: "Audience testing system",
    summary:
      "Structured audience testing, thumb-stopping campaign visuals, and a multi-step retargeting funnel engineered for ROAS.",
    tags: ["Meta Ads", "Funnel Strategy", "Retargeting"],
    primaryImage: "/assets/portfolios/kratos-desktop.webp",
    secondaryImage: "/assets/portfolios/pavitram-desktop.webp",
    folderBg:
      "linear-gradient(145deg, #BE0611 0%, #8E040C 58%, #560308 100%)",
    tabBg: "#BE0611",
    folderFill: "#BE0611",
  },
  {
    id: "ecommerce-growth-build",
    num: "05",
    title: "E-commerce Growth Build",
    client: "E-commerce",
    period: "Website + Campaign",
    metric: "Storefront growth loop",
    summary:
      "Storefront UX and product-page conversion upgrades paired with paid acquisition and dynamic retargeting.",
    tags: ["Storefront UX", "Paid Traffic", "CRO"],
    primaryImage: "/assets/portfolios/sainath-desktop.webp",
    secondaryImage: "/assets/portfolios/tyohar-desktop.webp",
    folderBg:
      "linear-gradient(145deg, #E30613 0%, #A8050E 58%, #6C0309 100%)",
    tabBg: "#E30613",
    folderFill: "#E30613",
  },
  {
    id: "local-business-growth-story",
    num: "06",
    title: "Local Business Growth Story",
    client: "Local Business",
    period: "Full Growth System",
    metric: "Repeat enquiry engine",
    summary:
      "A sharper brand positioning, conversion-focused website, and repeatable enquiry pipeline built for predictable monthly leads.",
    tags: ["Positioning", "Website", "Growth Ops"],
    primaryImage: "/assets/portfolios/vedikvani-desktop.webp",
    secondaryImage: "/assets/portfolios/yokredd-desktop.webp",
    folderBg:
      "linear-gradient(145deg, #D40612 0%, #9C040E 58%, #600309 100%)",
    tabBg: "#D40612",
    folderFill: "#D40612",
  },
];
