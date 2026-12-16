/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  experimental: {
    // Batasi proses saat build supaya tidak kena limit shared hosting (EAGAIN).
    cpus: 1,
    workerThreads: false,
  },
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [],
      // Frontend React (hasil build di backend/public) dilayani dari sini.
      // API routes tetap menang duluan karena fallback jalan paling akhir.
      fallback: [{ source: '/:path*', destination: '/index.html' }],
    }
  },
}

export default nextConfig
