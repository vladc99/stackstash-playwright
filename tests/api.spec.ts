import { expect, test } from "@playwright/test";

type CatalogTool = {
  slug: string;
  name: string;
  price?: { kind?: string; amount?: number };
};

type Catalog = {
  tools: CatalogTool[];
  stacks: { slug: string; name: string; tools?: string[] }[];
  layers: { id: string; name: string }[];
  audiences: { id: string; label: string }[];
};

test.describe("public API", () => {
  test("GET /api/catalog returns tools, stacks, and layers", async ({ request }) => {
    const response = await request.get("/api/catalog");
    expect(response.ok()).toBeTruthy();

    const body = (await response.json()) as Catalog;
    expect(body.tools.length).toBeGreaterThan(0);
    expect(body.stacks.length).toBeGreaterThan(0);
    expect(body.layers.length).toBeGreaterThan(0);
    expect(body.audiences.length).toBeGreaterThan(0);

    expect(body.tools[0]).toEqual(
      expect.objectContaining({
        slug: expect.any(String),
        name: expect.any(String),
      }),
    );
    expect(body.audiences.map((audience) => audience.id)).toEqual(
      expect.arrayContaining(["beginner", "vibe", "pro"]),
    );

    const react = body.tools.find((tool) => tool.slug === "react");
    expect(react?.name).toBe("React");
  });

  test("GET /api/tools/check-name reports taken and unused names", async ({ request }) => {
    const taken = await request.get("/api/tools/check-name", {
      params: { name: "React" },
    });
    expect(taken.ok()).toBeTruthy();
    const takenBody = await taken.json();
    expect(takenBody.available).toBe(false);
    expect(takenBody.tool).toMatchObject({ slug: "react", name: "React" });

    const unused = await request.get("/api/tools/check-name", {
      params: { name: "zzzz-not-a-real-tool-name-xyz" },
    });
    expect(unused.ok()).toBeTruthy();
    expect(await unused.json()).toEqual({ available: true });
  });

  test("POST /api/stacks/estimate prices a catalog tool", async ({ request }) => {
    const catalog = (await (await request.get("/api/catalog")).json()) as Catalog;
    const tool = catalog.tools.find(
      (item) =>
        item.price?.kind === "monthly" &&
        typeof item.price.amount === "number" &&
        item.price.amount > 0,
    );
    expect(tool).toBeTruthy();

    const response = await request.post("/api/stacks/estimate", {
      data: { tools: [tool!.slug] },
    });
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.price.monthly).toBe(tool!.price!.amount);
  });

  test("GET /api/auth/me is signed out without a session", async ({ request }) => {
    const response = await request.get("/api/auth/me");
    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({ error: "Not signed in" });
  });
});
