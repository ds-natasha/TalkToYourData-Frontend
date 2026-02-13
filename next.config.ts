/** @type {import('next').NextConfig} */

const rewrites = () => {
  return [
    // {
    //   source: "/chat/:path*",
    //   destination: `http://192.168.8.75:8094/chat/:path*`,
    // },
    {
      source: '/api/mcq/:path*',
      destination: `http://192.168.8.75:8094/api/mcq/:path*`,
    },
    {
      // Upload a file
      source: "/api/upload/:path*",
      destination: "http://192.168.8.75:8094/upload/:path*",
    },
    {
      // View uploads (CRUD)
      source: "/api/uploads/:path*",
      destination: "http://192.168.8.75:8094/uploads/:path*",
    },
    {
      // rag query
      source: "/api/rag/:path*",
      destination: "http://192.168.8.75:8094/rag/:path*",
    },
    {
      // chat streaming
      source: "/api/chat/stream/:path*",
      destination: "http://192.168.8.75:8094/chat/stream/:path*",
    },
    {
      // categories
      source: "/api/categories/:path*",
      destination: "http://192.168.8.75:8094/categories/:path*",
    },

  ];
};

const nextConfig = {
  rewrites,
  reactStrictMode: false,
  webpack: (config: any) => {
    config.resolve.alias.canvas = false;
    return config;
  },
  experimental: {
    turbopack: false,
  },
  env: {
    NEXT_BACKEND: process.env.NEXT_PUBLIC_BACKEND,
  },
  // Increase body size limit for large video uploads (2hr videos ~2GB+)
  api: {
    bodyParser: {
      sizeLimit: '5gb',
    },
    responseLimit: '5gb',
  },
  // For middleware/rewrites
  onDemandEntries: {
    maxInactiveAge: 60 * 1000,
    pagesBufferLength: 5,
  },
  images: {
    // remotePatterns: [
    //   {
    //     protocol: process.env.NODE_ENV === 'production' ? 'https' : 'http',
    //     hostname: process.env.NEXT_BACKEND,
    //     port: process.env.NODE_ENV === 'production' ? '' : '8000',
    //     pathname: 'public/upload/**',
    //   },
    //   {
    //     protocol: process.env.NODE_ENV === 'production' ? 'https' : 'http',
    //     hostname: process.env.NEXT_BACKEND,
    //     port: process.env.NODE_ENV === 'production' ? '' : '8000',
    //     pathname: 'public/static/**',
    //   },
    //   {
    //     hostname: 'images.pexels.com',
    //   },
    //   {
    //     hostname: 'cdn.pixabay.com',
    //   },
    //   {
    //     hostname: 'images.unsplash.com',
    //   },
    //   {
    //     hostname: 'dsweb.24livehost.com',
    //   },
    //   {
    //     hostname: 'lh3.googleusercontent.com',
    //   },
    // ],
  },
};

module.exports = nextConfig;

