
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Define allowed hostnames for remote images.
    remotePatterns: [
      { protocol: 'https', hostname: 'picsum.photos' },
      { protocol: 'https', hostname: 'firebasestorage.googleapis.com' },
    ],
  },
  devIndicators: {
    // Allow requests from Firebase Studio's preview iframe.
    allowedDevOrigins: [
      '*.cloudworkstations.dev',
    ],
  },
};

// Use CommonJS export for `next.config.js` files.
module.exports = nextConfig;
