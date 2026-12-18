export interface NavChild {
  label: string;
  path: string;
}

export interface NavItem {
  label: string;
  path: string;
  icon: string;
  summary: string;
  children?: readonly NavChild[];
}
