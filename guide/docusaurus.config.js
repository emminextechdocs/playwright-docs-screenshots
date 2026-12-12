export default {
  title: 'ProjectHub Docs',
  favicon: 'projecthub.svg',
  url: 'http://127.0.0.1:3000',
  baseUrl: '/',
  onBrokenLinks: 'throw',
  presets: [
    [
      'classic',
      {
        blog: false,
        docs: { routeBasePath: '/', sidebarPath: './sidebars.js', breadcrumbs: true },
        theme: { customCss: './src/style.css' },
      },
    ],
  ],
  themeConfig: {
    colorMode: { defaultMode: 'light', disableSwitch: true, respectPrefersColorScheme: false },
    docs: { sidebar: { hideable: false, autoCollapseCategories: false } },
    navbar: {
      title: 'ProjectHub',
      items: [
        { type: 'custom-searchBox', position: 'right' },
        {
          label: 'Open ProjectHub',
          href: 'http://127.0.0.1:5173/',
          position: 'right',
          className: 'open-app',
        },
      ],
    },
  },
};
