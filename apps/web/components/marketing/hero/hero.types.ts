// components/marketing/hero/hero.types.ts

export interface HeroAction {
  label: string;
  href: string;
  variant: "primary" | "secondary";
}

export interface HeroStat {
  label: string;
  value: string;
}

export interface HeroContent {
  badge: {
    text: string;
    href: string;
  };

  heading: {
    title: string;
    highlighted?: string;
  };

  description: string;

  actions: HeroAction[];

  stats: HeroStat[];
}