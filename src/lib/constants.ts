export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? "Form Management Platform";
export const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK !== "false";
export const MOCK_DELAY_MS = 450;

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/forms", label: "Forms" },
  { href: "/submissions", label: "Submissions" },
  { href: "/users", label: "Users" },
  { href: "/profile", label: "Profile" },
];
