export interface FooterLink {
  title: string;
  href: string;
  external?: boolean;
  soon?: boolean;
}

export interface FooterSection {
  title: string;
  links: FooterLink[];
}
