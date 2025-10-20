export const environment = {
  production: false,
  apiUrl: 'https://localhost:7000/api',

  signalRHubUrl: 'https://localhost:7000/hub/inapp-notifications'
  // Uncomment the line below to use HTTP instead of HTTPS for docker development
  // signalRHubUrl: 'http://localhost:7000/hub/inapp-notifications'
};

// src/environments/environment.production.ts
export const environmentProd = {
  production: true,
  apiUrl: 'https://your-production-api.com/api',
  signalRHubUrl: 'https://your-production-api.com/notificationHub'
};
