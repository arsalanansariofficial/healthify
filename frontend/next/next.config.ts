import type { NextConfig } from 'next';

export default {
  experimental: { serverActions: { bodySizeLimit: '15mb' } },
  devIndicators: false
} satisfies NextConfig;
