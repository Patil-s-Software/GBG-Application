export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Intercept any request that starts with /api/
    if (url.pathname.startsWith('/api/')) {
      
      // 2. Remove /api from the URL to match your Spring Boot routes
      // Example: /api/auth/login becomes /auth/login
      const backendPath = url.pathname.replace(/^\/api/, '');
      
      // 3. Forward to your raw AWS IP
      const targetUrl = `http://137.23.35.13:8080${backendPath}${url.search}`;

      const modifiedRequest = new Request(targetUrl, {
        method: request.method,
        headers: request.headers,
        body: request.body
      });

      // 4. Send request to your backend and return the response to React
      return fetch(modifiedRequest);
    }

    // 5. If it is NOT an API request, serve your React frontend normally
    return env.ASSETS.fetch(request);
  }
};