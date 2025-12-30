// Figma Color Mapping to Existing Design System
// Auto-generated - Adapts Figma design elements to your existing site
// Run: npm run figma:map

export const figmaColorMapping = {
  "--primary": {
    figmaKey: "primary",
    figmaValue: "#1f1f1f",
    description: "Primary brand color"
  },
  "--foreground": {
    figmaKey: "heading",
    figmaValue: "#0d0d12",
    description: "Heading/text color"
  },
  "--muted-foreground": {
    figmaKey: "supporting-text",
    figmaValue: "#666d80",
    description: "Supporting/secondary text"
  },
  "--background": {
    figmaKey: "system-background",
    figmaValue: "#1f1f1f",
    description: "Background color"
  },
  "--error": {
    figmaKey: "#ef5c5c",
    figmaValue: "#ef5c5c",
    description: "Error/red color"
  },
  "--success": {
    figmaKey: "#00d261",
    figmaValue: "#00d261",
    description: "Success/green color"
  },
  "--info": {
    figmaKey: "#007aff",
    figmaValue: "#007aff",
    description: "Info/blue color"
  },
  "--warning": {
    figmaKey: "#ff9900",
    figmaValue: "#ff9900",
    description: "Warning/orange color"
  }
} as const

// Generate CSS variable updates (HSL format for your existing CSS variables)
export const cssVariableUpdates = {
  "--primary": "0 0% 12%", // Primary brand color (from Figma: primary)
  "--foreground": "240 16% 6%", // Heading/text color (from Figma: heading)
  "--muted-foreground": "224 11% 45%", // Supporting/secondary text (from Figma: supporting-text)
  "--background": "0 0% 12%", // Background color (from Figma: system-background)
  "--error": "0 82% 65%", // Error/red color (from Figma: #ef5c5c)
  "--success": "148 100% 41%", // Success/green color (from Figma: #00d261)
  "--info": "211 100% 50%", // Info/blue color (from Figma: #007aff)
  "--warning": "36 100% 50%", // Warning/orange color (from Figma: #ff9900)
} as const
