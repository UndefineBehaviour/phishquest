const plain = window.fetch.bind(window);
const token = () => document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)?.[1];

window.fetch = async (url, options = {}) => {
  const method = (options.method || "GET").toUpperCase();
  if (method === "GET") return plain(url, options);
  if (!token()) await plain("/api/auth/me"); // any request makes the server set the cookie
  const headers = new Headers(options.headers);
  headers.set("X-XSRF-TOKEN", decodeURIComponent(token() || ""));
  return plain(url, { ...options, headers });
};