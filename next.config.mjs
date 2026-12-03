import { withSentryConfig } from '@sentry/nextjs/config';

/** @type {import('next').NextConfig} */
const nextConfig = {};

// The Sentry auth token is read from SENTRY_AUTH_TOKEN (.env.sentry-build-plugin), never hardcoded.
export default withSentryConfig(nextConfig, {
  org: 'esraaismaiel',
  project: 'javascript-nextjs',
  silent: !process.env.CI,
  widenClientFileUpload: true,
});
