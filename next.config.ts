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
    serverActions: {
      // Tour photos are uploaded through a Server Action, one per request, up to 5 MB each
      // (MAX_IMAGE_BYTES). The default limit is 1 MB; the extra room covers the multipart overhead.
      bodySizeLimit: '6mb',
    },
  },
};

export default nextConfig;
