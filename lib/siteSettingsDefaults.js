export const defaultBannerSlides = [
  {
    subtitle: 'The Events',
    titleLine1: 'Celebrate',
    highlightLine: "Life's Special",
    titleLine2: 'Moments',
    ctaLabel: 'Purchase Ticket',
    ctaLink: '/tickets',
    image: '/assets/images/resources/main-slider-two-img-1-1.jpg',
    shapes: [
      '/assets/images/shapes/main-slider-two-shape-1.png',
      '/assets/images/shapes/main-slider-two-shape-2.png',
      '/assets/images/shapes/main-slider-two-shape-3.png'
    ]
  },
  {
    subtitle: 'Premium Events',
    titleLine1: 'Inspire',
    highlightLine: 'Communities',
    titleLine2: 'Together',
    ctaLabel: 'Explore Events',
    ctaLink: '/tickets',
    image: '/assets/images/resources/main-slider-two-img-1-2.jpg',
    shapes: [
      '/assets/images/shapes/main-slider-two-shape-1.png',
      '/assets/images/shapes/main-slider-two-shape-2.png',
      '/assets/images/shapes/main-slider-two-shape-3.png'
    ]
  },
  {
    subtitle: 'Next Experience',
    titleLine1: 'Build',
    highlightLine: 'Meaningful',
    titleLine2: 'Connections',
    ctaLabel: 'Join Community',
    ctaLink: '/register',
    image: '/assets/images/resources/main-slider-two-img-1-3.jpg',
    shapes: [
      '/assets/images/shapes/main-slider-two-shape-1.png',
      '/assets/images/shapes/main-slider-two-shape-2.png',
      '/assets/images/shapes/main-slider-two-shape-3.png'
    ]
  }
]

export const predefinedSettings = [
  {
    key: 'logo_url',
    label: 'Logo URL',
    group: 'Website',
    type: 'text',
    description: 'Logo utama yang digunakan pada header, footer, dan halaman autentikasi.',
    defaultValue: '/assets/images/resources/logo-1.png',
    is_public: true
  },
  {
    key: 'background_page_header',
    label: 'Page Header Background',
    group: 'Backgrounds',
    type: 'text',
    description: 'Background image untuk breadcrumb/page header di setiap halaman.',
    defaultValue: '/assets/images/backgrounds/page-header-bg.jpg',
    is_public: true
  },
  {
    key: 'background_contact_section',
    label: 'Contact Page Background',
    group: 'Backgrounds',
    type: 'text',
    description: 'Background image atau gradient untuk section form pada halaman Contact.',
    defaultValue: '/assets/images/backgrounds/service-details-get-touch-bg.jpg',
    is_public: true
  },
  {
    key: 'background_cta_section',
    label: 'CTA Section Background',
    group: 'Backgrounds',
    type: 'text',
    description: 'Background untuk CTA (call to action) section di halaman Contact.',
    defaultValue: 'linear-gradient(90deg, #4A0AB4 0%, #B20D5D 100%)',
    is_public: true
  },
  {
    key: 'background_auth_section',
    label: 'Auth Section Background',
    group: 'Backgrounds',
    type: 'text',
    description: 'Background untuk halaman Login & Register (boleh gradient atau url gambar).',
    defaultValue: 'radial-gradient(1200px 500px at 10% 10%, rgba(99,102,241,.15), transparent), radial-gradient(1000px 400px at 90% 10%, rgba(236,72,153,.15), transparent), linear-gradient(180deg, #0b0d17 0%, #0b0d17 100%)',
    is_public: false
  },
  {
    key: 'home_banner_slides',
    label: 'Home Banner Slides',
    group: 'Backgrounds',
    type: 'json',
    description: 'Array konfigurasi slide hero (gambar, teks, CTA).',
    defaultValue: defaultBannerSlides,
    is_public: true
  }
]

export const settingsDefaultMap = predefinedSettings.reduce((acc, setting) => {
  acc[setting.key] = setting.defaultValue
  return acc
}, {})

