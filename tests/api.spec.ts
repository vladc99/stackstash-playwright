import { expect, test } from "@playwright/test";

test("GET /api/catalog returns the public catalog", async ({ request }) => {
  const response = await request.get("/api/catalog");
  expect(response).toBeOK();
  const body = await response.json();

  expect(body.tools.length).toBeGreaterThan(0);
  expect(body.stacks.length).toBeGreaterThan(0);
  expect(body.layers.length).toBeGreaterThan(0);
  expect(body.audiences.map((audience) => audience.id)).toEqual(
    expect.arrayContaining(["beginner", "vibe", "pro"]),
  );
  expect(body.tools.find((tool) => tool.slug === "react")?.name).toBe("React");
});

test("GET /api/tools/check-name reports taken and unused names", async ({ request }) => {
  const taken = await request.get("/api/tools/check-name?name=React");
  expect(taken).toBeOK();
  expect(await taken.json()).toMatchObject({
    available: false,
    tool: { slug: "react", name: "React" },
  });

  const unused = await request.get(
    "/api/tools/check-name?name=zzzz-not-a-real-tool-name-xyz",
  );
  expect(unused).toBeOK();
  expect(await unused.json()).toEqual({ available: true });
});

test("POST /api/stacks/estimate prices a catalog tool", async ({ request }) => {
  const catalog = await (await request.get("/api/catalog")).json();
  const tool = catalog.tools.find(
    (item) => item.price?.kind === "monthly" && item.price.amount > 0,
  );

  const response = await request.post("/api/stacks/estimate", {
    data: { tools: [tool.slug] },
  });
  expect(response).toBeOK();
  expect((await response.json()).price.monthly).toBe(tool.price.amount);
});

test("GET /api/auth/me is signed out without a session", async ({ request }) => {
  const response = await request.get("/api/auth/me");
  expect(response.status()).toBe(401);
  expect(await response.json()).toEqual({ error: "Not signed in" });
});
