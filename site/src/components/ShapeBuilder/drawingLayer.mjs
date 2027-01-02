// Cancel the drawing plugin before removing its owned SVG container. The
// plugin may remove the polygon itself, so retain the layer independently.
export function removeDrawingLayer(layer, polygon) {
  try {
    polygon?.draw("cancel");
  } catch (error) {
    // If cancellation fails during an active draw, try stopping the plugin
    // before removing the layer so its pointer listeners are released.
    try {
      polygon?.draw("stop");
    } catch {
      // Preserve the original cancellation error for the caller to report.
    }
    throw error;
  } finally {
    layer?.remove();
  }
}
