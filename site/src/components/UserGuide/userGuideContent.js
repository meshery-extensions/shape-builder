export const USER_GUIDE_CONTENT = {
  title: "Shape Builder User Guide",
  subtitle: "Draw custom polygon shapes and export normalized coordinates for Meshery components.",
  sections: [
    {
      id: "how-to-use",
      heading: "1. How to Use Shape Builder",
      intro:
        "Shape Builder lets you draw a single closed polygon on a 16 px grid canvas and export its coordinates for Meshery Kanvas.",
      subsections: [
        {
          title: "Placing Vertices & Closing a Shape",
          items: [
            {
              label: "Place vertices",
              text: "Click anywhere on the grid canvas to place the first vertex, then continue clicking to add corners. Vertices snap to the 16 px grid by default."
            },
            {
              label: "Live coordinate readout",
              text: "While moving the pointer over the canvas, a readout shows normalized X and Y coordinates to 3 decimal places relative to the canvas center. Use Hide Coordinates / Show Coordinates to toggle it."
            },
            {
              label: "Close the shape",
              text: "Double-click the canvas, press Enter or Escape while drawing, or click Close Shape. At least 3 vertices are required; closing with fewer than 3 vertices clears the canvas."
            },
            {
              label: "Reset",
              text: "Click Clear to discard the current polygon, clear the output coordinates, and reset scale to 1.00×."
            }
          ]
        },
        {
          title: "Keyboard Shortcuts",
          note: "Keyboard shortcuts are active from the first vertex click until the polygon is closed.",
          shortcuts: [
            {
              keys: ["Enter"],
              altKeys: ["Esc"],
              description: "Close the current polygon (requires at least 3 vertices)."
            },
            {
              keys: ["Ctrl"],
              description: "Hold while placing points to temporarily disable the 16 px grid snap for freehand precision; release Ctrl to restore grid snapping."
            },
            {
              keys: ["Ctrl", "Z"],
              description: "Undo the last placed vertex while drawing (before closing the shape)."
            }
          ]
        },
        {
          title: "Scaling & Exporting the Coordinate Matrix",
          items: [
            {
              label: "Scale a closed shape",
              text: "After closing the polygon, use the Scale preset dropdown (0.25× to 3×) or slider (0.10× to 3.00×) to resize it around its bounding-box center. Scaling automatically updates the exported coordinates."
            },
            {
              label: "Output format",
              text: "The \"Polygon Coordinates (SVG format):\" box outputs a single space-separated flat list of floating-point x y pairs for one polygon (x1 y1 x2 y2 x3 y3 ...)."
            },
            {
              label: "Coordinate range",
              text: "Each vertex (x, y) is normalized around (260, 260) using (x - 260) / 260 and (y - 260) / 260. Vertices within the leftmost 520 × 520 px area export in the -1 to 1 range."
            },
            {
              label: "Copy coordinates",
              text: "Click the copy icon at the top-right of the output box to copy the coordinate string to your clipboard."
            }
          ]
        }
      ]
    },
    {
      id: "using-in-meshery",
      heading: "2. Using Your Shape in Meshery",
      intro:
        "Use the exported coordinate matrix in a Meshery component definition, package your model, and import it into a Meshery Server.",
      steps: [
        {
          title: "Add the matrix to a component's styles",
          text: "In your component definition JSON (under components/*.json), set styles.shape to \"polygon\" and paste the copied coordinate string into styles.shape-polygon-points:",
          code: `"styles": {
  "shape": "polygon",
  "shape-polygon-points": "-0.33 -1 0.33 -1 0.33 -0.33 1 -0.33 1 0.33 0.33 0.33 0.33 1 -0.33 1 -0.33 0.33 -1 0.33 -1 -0.33 -0.33 -0.33"
}`
        },
        {
          title: "Scaffold and package the model",
          text: "Create a model directory with mesheryctl model init <model-name> --version <version>, edit model.json and components/*.json, then build an OCI artifact:",
          code: "mesheryctl model build <model-name>/<version>"
        },
        {
          title: "Import or publish the model",
          text: "Import the generated <model-name>-<version>.tar file into Meshery via CLI (mesheryctl model import -f <file>.tar) or Meshery UI (Settings > Registry > Models > Import Model). You can also push the OCI artifact to Docker Hub, GHCR, ACR, or ECR with ORAS."
        }
      ],
      links: [
        {
          label: "Shape Builder Guide in Meshery Docs",
          url: "https://docs.meshery.io/extensions/extensions/shape-builder/"
        },
        {
          label: "Identifying Meshery Components & Custom Shapes",
          url: "https://docs.meshery.io/guides/configuration-management/identifying-components/#creating-custom-shapes"
        },
        {
          label: "Creating & Scaffolding Custom Models",
          url: "https://docs.meshery.io/guides/configuration-management/creating-models/"
        },
        {
          label: "Packaging & Pushing OCI Model Images",
          url: "https://docs.meshery.io/guides/configuration-management/push-pull-model-image/"
        },
        {
          label: "Importing Models into Meshery",
          url: "https://docs.meshery.io/guides/configuration-management/importing-models/"
        }
      ]
    },
    {
      id: "limitations-roadmap",
      heading: "3. Current Limitations & Roadmap",
      intro: "Known limitations based on the current Shape Builder implementation:",
      limitations: [
        "Single polygon per canvas: only one polygon can be drawn at a time; multi-polygon shapes and cutouts are not supported.",
        "Fixed 520 px export reference: the canvas spans 100% width by 520 px height, while coordinate export normalizes against a hardcoded 260 px half-extent. On wider viewports, vertices placed beyond 520 px on the X axis produce values outside -1 to 1 (and can differ from the live pointer readout).",
        "No post-close vertex editing or redo: closing a shape detaches keyboard shortcuts. Individual vertices cannot be dragged or undone after closing, and Ctrl + Z while drawing has no redo.",
        "No import: the coordinate output box is read-only; existing coordinate matrices or SVG files cannot be imported onto the canvas.",
        "Minimum 3 vertices: closing a shape with fewer than 3 vertices clears the canvas.",
        "Fixed canvas view: the 16 px grid does not support zooming or panning while drawing."
      ],
      // TODO: Populate confirmed upcoming roadmap milestones from the maintainers.
      roadmapPlaceholder:
        "Roadmap milestones are not yet published here (TODO: maintainer to add confirmed upcoming items). Track planned enhancements and feature requests in GitHub Issues."
    },
    {
      id: "feedback-community",
      heading: "4. Feedback & Community",
      intro: "Have questions, shape ideas, or bug reports? Connect with the Meshery community:",
      links: [
        {
          label: "Meshery Discussion Forum",
          url: "https://discuss.meshery.io",
          description: "Ask questions and share tips with Meshery users and contributors."
        },
        {
          label: "Meshery Community Forums Overview",
          url: "https://meshery.io/community/#discussion-forums",
          description: "Community forum links and participation resources."
        },
        {
          label: "Meshery Slack",
          url: "https://slack.meshery.io",
          description: "Chat with maintainers and community members in real time."
        },
        {
          label: "Shape Builder GitHub Issues",
          url: "https://github.com/meshery-extensions/shape-builder/issues",
          description: "Report bugs or request new Shape Builder features."
        }
      ]
    }
  ]
};
