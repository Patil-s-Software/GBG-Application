export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    
    // Only intercept paths starting with /api
    if (url.pathname.startsWith('/api')) {
      // 1. Strip the '/api' prefix from the path
      const backendPath = url.pathname.replace(/^\/api/, '');
      
      // 2. Use nip.io to map your IP address to a hostname on port 8080
      const targetUrl = `http://137-23-35-13.nip.io:8080${backendPath}${url.search}`;
      
      // 3. Clone the request and fetch from the new target URL
      const modifiedRequest = new Request(targetUrl, {
        method: request.method,
        headers: request.headers,
        body: request.body,
        redirect: 'manual'
      });
      
      return await fetch(modifiedRequest);
    }
    
    // Fallback for non-API requests
    return await fetch(request);
  },
};
