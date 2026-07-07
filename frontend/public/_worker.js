export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    
    // Only intercept paths starting with /api
    if (url.pathname.startsWith('/api')) {
      // 1. Strip the '/api' prefix from the path
      const backendPath = url.pathname.replace(/^\/api/, '');
      
      // 2. Map your IP address using nip.io
      const targetUrl = `http://137-23-35-13.nip.io:8080${backendPath}${url.search}`;
      
      // 3. SAFE FORWARDING: Passing 'request' copies method, headers, and body perfectly
      const modifiedRequest = new Request(targetUrl, request);
      
      return await fetch(modifiedRequest);
    }
    
    // Fallback for frontend/non-API requests
    return await fetch(request);
  },
};
