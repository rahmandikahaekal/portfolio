import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1'],
  // halaman dirender ulang di server (revalidate), jadi file konten harus ikut terbawa
  outputFileTracingIncludes: { '/*': ['./content/**/*', './public/images/**/*'] },
  async redirects() {
    return [{ source: '/', destination: '/en', permanent: false }];
  },
};

export default nextConfig;
