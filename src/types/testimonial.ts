export type TestimonialColumn = "left" | "right";

export type TestimonialRating = 1 | 2 | 3 | 4 | 5;

export interface Testimonial {
  readonly id: string;
  readonly num: string;
  readonly name: string;
  readonly role: string;
  readonly company: string;
  readonly location: string;
  readonly sector: string;
  readonly metric: string;
  readonly rating: TestimonialRating;
  readonly quote: string;
  readonly highlight: string;
  readonly avatar: string;
  readonly column: TestimonialColumn;
}

export interface TestimonialBannerConfig {
  // readonly eyebrow: string;
  readonly title: string;
  readonly accentTitle: string;
  readonly subtitle: string;
  readonly bannerImage: string;
}
