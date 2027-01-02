import assert from "node:assert/strict";
import test from "node:test";
import { removeDrawingLayer } from "./drawingLayer.mjs";

test("repeated drawing replacements remove the old SVG and preserve the grid", () => {
  const grid = {};
  const canvas = new Set([grid]);
  let current;

  for (let i = 0; i < 5; i++) {
    if (current) {
      removeDrawingLayer(current.layer, current.polygon);
    }
    const polygon = {
      draw(command) {
        assert.equal(command, "cancel");
        this.cancelled = true;
      }
    };
    const layer = {
      remove() {
        assert.equal(polygon.cancelled, true);
        canvas.delete(this);
      }
    };
    canvas.add(layer);
    current = { layer, polygon };
    assert.deepEqual([...canvas], [grid, layer]);
  }

  removeDrawingLayer(current.layer, current.polygon);
  assert.deepEqual([...canvas], [grid]);
});

test("removes an SVG created before its polygon was initialized", () => {
  let removed = false;
  removeDrawingLayer({ remove: () => {
    removed = true;
  } }, null);
  assert.equal(removed, true);
});

test("removes the owned SVG even if drawing cancellation throws", () => {
  let removed = false;
  const commands = [];
  const polygon = { draw: command => {
    commands.push(command);
    if (command === "cancel") throw new Error("Failed to cancel");
  } };
  assert.throws(() => removeDrawingLayer({ remove: () => {
    removed = true;
  } }, polygon), /Failed to cancel/);
  assert.deepEqual(commands, ["cancel", "stop"]);
  assert.equal(removed, true);
});

test("preserves the cancellation error when the fallback stop also throws", () => {
  const cancelError = new Error("cancel failed");
  const commands = [];
  let removed = false;
  const polygon = { draw: command => {
    commands.push(command);
    if (command === "cancel") throw cancelError;
    throw new Error("stop failed");
  } };
  assert.throws(() => removeDrawingLayer({ remove: () => {
    removed = true;
  } }, polygon), error => error === cancelError);
  assert.deepEqual(commands, ["cancel", "stop"]);
  assert.equal(removed, true);
});

test("cleanup is safe when nothing has been drawn", () => {
  assert.doesNotThrow(() => removeDrawingLayer(null, null));
});
