import type { NextConfig } from 'next';
// Opt-in isolated validation build; default production output remains .next.
const config:NextConfig={distDir:process.env.LIBAO_BUILD_DIR||'.next'};
export default config;
