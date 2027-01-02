import { test, expect } from "@playwright/test";

const canvasFor = page => page.locator("svg:has(> rect.grid)");

const expectLayers = async (canvas, count) => {
  await expect(canvas.locator(":scope > rect.grid")).toHaveCount(1);
  await expect(canvas.locator(":scope > svg")).toHaveCount(count);
};

const failNextLayerSize = canvas => canvas.evaluate(board => {
  const original = SVGSVGElement.prototype.setAttribute;
  SVGSVGElement.prototype.setAttribute = function (name, value) {
    if (this.parentElement === board && name === "width") {
      SVGSVGElement.prototype.setAttribute = original;
      throw new Error("Simulated size error");
    }
    return original.call(this, name, value);
  };
});

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expectLayers(canvasFor(page), 1);
});

test("Clear and circle replacement keep exactly one drawing layer", async ({ page }) => {
  const canvas = canvasFor(page);
  const clear = page.getByRole("button", { name: "Clear", exact: true });
  const circle = page.getByRole("button", { name: "Add Circle" });
  const output = page.locator("textarea");

  for (let i = 0; i < 5; i++) {
    await clear.click();
    await expectLayers(canvas, 1);
    await expect(output).toHaveValue("");
  }
  for (let i = 0; i < 3; i++) {
    await circle.click();
    await expectLayers(canvas, 1);
    await expect(output).not.toHaveValue("");
  }
  await page.getByRole("button", { name: "Smooth Curve" }).click();
  await expectLayers(canvas, 1);
  await clear.click();
  await expectLayers(canvas, 1);
  await expect(output).toHaveValue("");

  // Draw a real triangle through the canvas and close it, then reset it.
  await canvas.click({ position: { x: 100, y: 100 } });
  await canvas.click({ position: { x: 180, y: 100 } });
  await canvas.click({ position: { x: 140, y: 180 } });
  await page.getByRole("button", { name: "Close Shape" }).click();
  await expect(output).not.toHaveValue("");
  await clear.click();
  await expectLayers(canvas, 1);
  await expect(output).toHaveValue("");
});

test("unmount removes the old drawing layer; remount creates just one", async ({ page }) => {
  const canvas = canvasFor(page);
  const oldCanvas = await canvas.elementHandle();
  await page.getByRole("button", { name: "Add Circle" }).click();
  // Gatsby's client-side navigation unmounts the page without destroying the document.
  await page.evaluate(() => window.___navigate("/404/"));
  await expect(canvas).toHaveCount(0);
  await expect.poll(() => oldCanvas.evaluate(node =>
    node.querySelectorAll(":scope > svg").length
  )).toBe(0);
  await page.evaluate(() => window.___navigate("/"));
  await expectLayers(canvas, 1);
});

test("Clear completes even if cancel throws", async ({ page }) => {
  const canvas = canvasFor(page);
  await page.getByRole("button", { name: "Add Circle" }).click();
  await expect(page.locator("textarea")).not.toHaveValue("");
  // Inject a failure at the real SVG.js drawing handle boundary.
  await canvas.locator("polygon").evaluate(node => {
    const instance = node.instance;
    const originalDraw = instance.draw;
    instance.draw = function (command, ...args) {
      if (command === "cancel") throw new Error("Simulated cancel error");
      return originalDraw.call(this, command, ...args);
    };
  });
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await expectLayers(canvas, 1);
  await expect(page.locator("textarea")).toHaveValue("");
  await page.getByRole("button", { name: "Add Circle" }).click();
  await expectLayers(canvas, 1);
  await expect(page.locator("textarea")).not.toHaveValue("");
});

test("failure after adding a layer leaves no orphan SVG and Clear recovers", async ({ page }) => {
  const canvas = canvasFor(page);
  // Fail once when SVG.js applies the new nested SVG's sizing attributes.
  await failNextLayerSize(canvas);
  await page.getByRole("button", { name: "Add Circle" }).click();
  await expect(page.getByText("Failed to create shape: Simulated size error")).toBeVisible();
  await expectLayers(canvas, 0);
  await expect(page.locator("textarea")).toHaveValue("");
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await expectLayers(canvas, 1);
  await expect(page.getByText("Failed to create shape: Simulated size error")).toHaveCount(0);
});


test("initialization failure leaves no orphan SVG and a second Clear recovers", async ({ page }) => {
  const canvas = canvasFor(page);
  const clear = page.getByRole("button", { name: "Clear", exact: true });
  await failNextLayerSize(canvas);
  await clear.click();
  await expect(page.getByText("Failed to initialize drawing: Simulated size error")).toBeVisible();
  await expectLayers(canvas, 0);
  await clear.click();
  await expectLayers(canvas, 1);
  await expect(page.getByText("Failed to initialize drawing: Simulated size error")).toHaveCount(0);
});
