/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Workaround for Windows/OneDrive symlink issues
  experimental: {
    outputFileTracingRoot: require('path').join(__dirname),
  },
}

module.exports = nextConfig
