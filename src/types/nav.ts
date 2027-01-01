export interface NavItem {
  label: string;
  href: string;
  description?: string;
  external?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export interface FooterColumn {
  heading: string;
  /** Shown at once. Keep it to 5 or fewer so the footer stays tidy. */
  links: NavItem[];
  /** Folded under a "More" button. Still in the page, so search engines follow them. */
  more?: NavItem[];
}
