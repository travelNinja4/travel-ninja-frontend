import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'https',
        hostname: 'i.pravatar.cc',
      },
      {
        // Tour photos are stored in the public `tour-media` bucket on Neon Object Storage
        // (https://<bucket-host>/tour-media/tours/<id>/<file>.jpg).
        protocol: 'https',
        hostname: 'br-aged-bread-b5h63qip.storage.c-7.us-east-2.aws.neon.tech',
        pathname: '/tour-media/**',
      },
    ],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    agentUpgrade: 'security',
  },
};

export default nextConfig;
