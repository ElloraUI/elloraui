export interface NavbarItem {
  label: string;
  href: string;
  external?: boolean;
}

export interface SearchItem {
  title: string;
  href: string;
  group: string;
  keywords?: string;
}
