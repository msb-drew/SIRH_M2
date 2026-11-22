import type { NextConfig } from 'next';
const config: NextConfig = { distDir:process.env.SIRH_BUILD_DIR||'.next', poweredByHeader: false, experimental: { serverActions: { bodySizeLimit: "3mb" } }, async headers(){return [{source:'/(.*)',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'same-origin'},{key:'X-Frame-Options',value:'DENY'},{key:'Permissions-Policy',value:'camera=(), microphone=(self), geolocation=()'}]}]} };
export default config;
