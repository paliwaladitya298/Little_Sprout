const apiBase = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, '');

export const usesShopApi = Boolean(apiBase);

export async function shopRequest(path, options) {
  const response = await fetch(`${apiBase}${path}`, options);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || 'The shop service could not complete the request.');
  return body;
}
