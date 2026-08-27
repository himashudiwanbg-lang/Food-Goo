import { Router, type Request } from "express";
import { supabaseJson, supabaseProxy } from "../lib/supabase";

const router = Router();

function bearer(request: Request): string | undefined {
  const value = request.header("authorization");
  return value?.startsWith("Bearer ") ? value : undefined;
}

function authHeaders(request: Request): Record<string, string> {
  const token = bearer(request);
  return token ? { Authorization: token } : {};
}

router.get("/restaurants", async (request, response) => {
  const params = new URLSearchParams({
    select: "*",
    order: "created_at.desc",
    limit: String(Math.min(Number(request.query.limit) || 50, 100)),
  });
  if (typeof request.query.search === "string" && request.query.search.trim()) {
    params.set("name", `ilike.*${request.query.search.trim()}*`);
  }

  const result = await supabaseJson<unknown[]>(
    `/rest/v1/restaurants?${params.toString()}`,
    { headers: authHeaders(request) },
  );
  if (!result.response.ok) {
    response.status(result.response.status).json(result.data ?? { message: "Unable to load restaurants" });
    return;
  }
  response.json(result.data ?? []);
});

router.post("/auth/signup", async (request, response) => {
  const result = await supabaseJson<unknown>("/auth/v1/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request.body),
  });
  response.status(result.response.status).json(result.data ?? { message: "Signup failed" });
});

router.post("/auth/login", async (request, response) => {
  const result = await supabaseJson<unknown>("/auth/v1/token?grant_type=password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request.body),
  });
  response.status(result.response.status).json(result.data ?? { message: "Login failed" });
});

router.post("/auth/logout", async (request, response) => {
  const result = await supabaseProxy("/auth/v1/logout", {
    method: "POST",
    headers: authHeaders(request),
  });
  if (!result.ok) {
    response.status(result.status).json({ message: "Logout failed" });
    return;
  }
  response.status(204).end();
});

router.get("/me", async (request, response) => {
  const result = await supabaseJson<unknown>("/auth/v1/user", {
    headers: authHeaders(request),
  });
  response.status(result.response.status).json(result.data ?? { message: "Unable to load session" });
});

export default router;