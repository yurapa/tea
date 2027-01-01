import { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com https://www.paypal.com https://www.paypalobjects.com https://www.googletagmanager.com https://www.google-analytics.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://utfs.io https://www.google-analytics.com https://www.googletagmanager.com",
      "font-src 'self' data:",
      "connect-src 'self' https://api.stripe.com https://www.paypal.com https://*.paypal.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://*.uploadthing.com https://utfs.io",
      "frame-src https://js.stripe.com https://hooks.stripe.com https://www.paypal.com https://*.paypal.com https://www.googletagmanager.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join('; '),
  },
];

const nextConfig: NextConfig = {
  // Passenger serves the traced standalone server. `next build` still works for CI.
  output: 'standalone',
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
  serverExternalPackages: [
    '@prisma/client',
    'prisma',
    '@prisma/adapter-neon',
    '@neondatabase/serverless',
    'ws',
  ],
  outputFileTracingIncludes: {
    '/*': [
      './node_modules/.prisma/client/**/*',
      './node_modules/@prisma/client/**/*',
      './node_modules/@prisma/engines/**/*',
    ],
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'utfs.io',
        port: '',
      },
    ],
  },

  // Add redirects to fix 404 errors from old/incorrect URLs
  async redirects() {
    return [
      // Redirect old product slugs to actual existing products
      {
        source: '/product/earl-grey-classic',
        destination: '/product/sir-charles-grey-tea',
        permanent: true,
      },
      {
        source: '/product/english-breakfast',
        destination: '/product/english-aristocratic-tea',
        permanent: true,
      },
      {
        source: '/product/jasmine-green-tea',
        destination: '/product/king-of-jasmine',
        permanent: true,
      },
      {
        source: '/product/chamomile-herbal',
        destination: '/product/alpine-meadow',
        permanent: true,
      },
      {
        source: '/product/dragon-well-green',
        destination: '/product/exclusive-gun-powder',
        permanent: true,
      },
      {
        source: '/product/pu-erh-aged',
        destination: '/product/da_hong_pao_red_robe',
        permanent: true,
      },
      {
        source: '/product/white-silver-needle',
        destination: '/product/white_tea_sun_chueng',
        permanent: true,
      },
      {
        source: '/product/oolong-iron-goddess',
        destination: '/product/da_hong_pao_red_robe',
        permanent: true,
      },
      {
        source: '/product/rooibos-vanilla',
        destination: '/product/carpathian-tea',
        permanent: true,
      },
      {
        source: '/product/tea-infuser-set',
        destination: '/search?category=tea-accessories',
        permanent: true,
      },
      // Add locale-specific redirects
      {
        source: '/:locale/product/earl-grey-classic',
        destination: '/:locale/product/sir-charles-grey-tea',
        permanent: true,
      },
      {
        source: '/:locale/product/english-breakfast',
        destination: '/:locale/product/english-aristocratic-tea',
        permanent: true,
      },
      {
        source: '/:locale/product/jasmine-green-tea',
        destination: '/:locale/product/king-of-jasmine',
        permanent: true,
      },
      {
        source: '/:locale/product/chamomile-herbal',
        destination: '/:locale/product/alpine-meadow',
        permanent: true,
      },
      {
        source: '/:locale/product/dragon-well-green',
        destination: '/:locale/product/exclusive-gun-powder',
        permanent: true,
      },
      {
        source: '/:locale/product/pu-erh-aged',
        destination: '/:locale/product/da_hong_pao_red_robe',
        permanent: true,
      },
      {
        source: '/:locale/product/white-silver-needle',
        destination: '/:locale/product/white_tea_sun_chueng',
        permanent: true,
      },
      {
        source: '/:locale/product/oolong-iron-goddess',
        destination: '/:locale/product/da_hong_pao_red_robe',
        permanent: true,
      },
      {
        source: '/:locale/product/rooibos-vanilla',
        destination: '/:locale/product/carpathian-tea',
        permanent: true,
      },
      {
        source: '/:locale/product/tea-infuser-set',
        destination: '/:locale/search?category=tea-accessories',
        permanent: true,
      },
    ];
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
