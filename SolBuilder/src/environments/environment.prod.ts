export const environment = {
  production: true,
  staging: false,
  apiUrl: 'https://api.solbuilder.com/api',
  enableDebug: false,
  enableAnalytics: true,
  version: '0.1.0',
  buildDate: new Date().toISOString(),
  features: {
    ai: true,
    workflows: true,
    logs: true,
    settings: true
  }
};
