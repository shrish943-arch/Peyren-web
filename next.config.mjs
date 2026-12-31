/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return { beforeFiles: [{ source: '/', destination: '/design/index.html' }] };
  },
  async redirects() {
    return [{ source: '/sign-up-login', destination: '/login', permanent: false }];
  },
  allowedDevOrigins: ['localhost', '127.0.0.1'],
  productionBrowserSourceMaps: true,
  distDir: '.next',
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;