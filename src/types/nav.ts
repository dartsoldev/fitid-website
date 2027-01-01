export interface NavItem {
  label: string;
  href: string;
  description?: string;
  external?: boolean;
  /** Key into the icon map in components/layout/NavIcon.tsx. Header menus only. */
  icon?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
  /** One plain line at the bottom of the panel. */
  note?: string;
  /** One link at the bottom of the panel, next to the note. */
  footer?: NavItem;
}

export interface FooterColumn {
  heading: string;
  /** Shown at once. Keep it to 5 or fewer so the footer stays tidy. */
  links: NavItem[];
  /** Folded under a "More" button. Still in the page, so search engines follow them. */
  more?: NavItem[];
}
