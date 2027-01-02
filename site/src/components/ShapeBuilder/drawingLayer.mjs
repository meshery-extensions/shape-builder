// Cancel the drawing plugin before removing its owned SVG container. The
// plugin may remove the polygon itself, so retain the layer independently.
export function removeDrawingLayer(layer, polygon) {
  try {
    polygon?.draw("cancel");
  } finally {
    layer?.remove();
  }
}
