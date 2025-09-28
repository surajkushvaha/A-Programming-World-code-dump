export const environment = {
  production: false,
  staging: false,
  apiUrl: 'http://localhost:3000/api',
  enableDebug: true,
  enableAnalytics: false,
  version: '0.1.0',
  buildDate: new Date().toISOString(),
  features: {
    ai: true,
    workflows: true,
    logs: true,
    settings: true
  }
};
