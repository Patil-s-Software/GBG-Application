// export default {
//   async fetch(request, env) {
//     const url = new URL(request.url);

//     if (url.pathname.startsWith('/api/')) {
//       const backendPath = url.pathname.replace(/^\/api/, '');
//       const targetUrl = `http://137.23.35.13:8080${backendPath}${url.search}`;

//       // 🚨 Clone headers and remove Cloudflare's Host so AWS accepts it natively
//       const proxyHeaders = new Headers(request.headers);
//       proxyHeaders.delete("Host"); 

//       const modifiedRequest = new Request(targetUrl, {
//         method: request.method,
//         headers: proxyHeaders,
//         body: request.body
//       });

//       return fetch(modifiedRequest);
//     }

//     return env.ASSETS.fetch(request);
//   }
// };