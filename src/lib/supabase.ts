import { ReplitConnectors } from "@replit/connectors-sdk";

const connectors = new ReplitConnectors();

type ProxyInit = {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
};

export async function supabaseProxy(
  path: string,
  init: ProxyInit = {},
): Promise<Response> {
  return connectors.proxy("supabase", path, init);
}

export async function supabaseJson<T>(
  path: string,
  init: ProxyInit = {},
): Promise<{ response: Response; data: T | null }> {
  const response = await supabaseProxy(path, init);
  const text = await response.text();
  let data: T | null = null;
  if (text) {
    try {
      data = JSON.parse(text) as T;
    } catch {
      data = null;
    }
  }
  return { response, data };
}