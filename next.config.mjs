/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/personal-application.html', destination: '/personal-application', permanent: true },
      { source: '/business-application.html', destination: '/business-application', permanent: true },
      { source: '/joint-application.html', destination: '/joint-application', permanent: true },
      { source: '/end-lease.html', destination: '/end-lease', permanent: true },
      { source: '/faq.html', destination: '/faq', permanent: true },
      { source: '/leasing-deals.html', destination: '/leasing-deals', permanent: true }
    ];
  }
};

export default nextConfig;
