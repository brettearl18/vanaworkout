#!/usr/bin/env tsx
/**
 * Map Figma Design Tokens to Existing Design System
 * 
 * This script analyzes Figma tokens and creates a mapping to your existing
 * CSS variables, allowing you to adapt Figma design elements to your site
 * without changing component structure.
 */

import * as fs from "fs"
import * as path from "path"

const tokensPath = path.join(process.cwd(), "styles", "design-tokens.ts")
const tokensContent = fs.readFileSync(tokensPath, "utf-8")

// Extract the tokens object
const tokensMatch = tokensContent.match(/export const designTokens = ({[\s\S]*?}) as const/)
if (!tokensMatch) {
  console.error("❌ Could not parse design tokens")
  process.exit(1)
}

const tokens = eval(`(${tokensMatch[1]})`)

// Smart mapping: Find semantic colors from Figma
interface ColorMapping {
  figmaKey: string
  figmaValue: string
  mapsTo: string
  description: string
}

const colorMappings: ColorMapping[] = []

// Find primary colors
const primaryKeys = Object.keys(tokens.colors).filter(key => 
  key.toLowerCase().includes("primary") && 
  !key.includes("/") && 
  typeof tokens.colors[key] === "string"
)
if (primaryKeys.length > 0) {
  const primaryColor = tokens.colors[primaryKeys[0]] as string
  colorMappings.push({
    figmaKey: primaryKeys[0],
    figmaValue: primaryColor,
    mapsTo: "--primary",
    description: "Primary brand color"
  })
}

// Find heading colors
const headingKeys = Object.keys(tokens.colors).filter(key => 
  key.toLowerCase().includes("heading") && 
  typeof tokens.colors[key] === "string"
)
if (headingKeys.length > 0) {
  const headingColor = tokens.colors[headingKeys[0]] as string
  colorMappings.push({
    figmaKey: headingKeys[0],
    figmaValue: headingColor,
    mapsTo: "--foreground",
    description: "Heading/text color"
  })
}

// Find supporting text
const supportingKeys = Object.keys(tokens.colors).filter(key => 
  key.toLowerCase().includes("supporting") || 
  key.toLowerCase().includes("secondary") && 
  typeof tokens.colors[key] === "string"
)
if (supportingKeys.length > 0) {
  const supportingColor = tokens.colors[supportingKeys[0]] as string
  colorMappings.push({
    figmaKey: supportingKeys[0],
    figmaValue: supportingColor,
    mapsTo: "--muted-foreground",
    description: "Supporting/secondary text"
  })
}

// Find background colors
const bgKeys = Object.keys(tokens.colors).filter(key => 
  (key.toLowerCase().includes("background") || 
   key.toLowerCase().includes("system-background")) && 
  typeof tokens.colors[key] === "string"
)
if (bgKeys.length > 0) {
  const bgColor = tokens.colors[bgKeys[0]] as string
  colorMappings.push({
    figmaKey: bgKeys[0],
    figmaValue: bgColor,
    mapsTo: "--background",
    description: "Background color"
  })
}

// Find system colors - use hex code keys directly as color values
const systemRedKey = Object.keys(tokens.colors).find(key => key === "#ef5c5c")
if (systemRedKey) {
  colorMappings.push({
    figmaKey: systemRedKey,
    figmaValue: systemRedKey, // Use the key itself as it's the hex color
    mapsTo: "--error",
    description: "Error/red color"
  })
}

const systemGreenKey = Object.keys(tokens.colors).find(key => key === "#00d261" || key === "#00ff4d")
if (systemGreenKey) {
  colorMappings.push({
    figmaKey: systemGreenKey,
    figmaValue: systemGreenKey,
    mapsTo: "--success",
    description: "Success/green color"
  })
}

const systemBlueKey = Object.keys(tokens.colors).find(key => key === "#007aff" || key === "#19bcfe")
if (systemBlueKey) {
  colorMappings.push({
    figmaKey: systemBlueKey,
    figmaValue: systemBlueKey,
    mapsTo: "--info",
    description: "Info/blue color"
  })
}

const systemOrangeKey = Object.keys(tokens.colors).find(key => key === "#ff9900")
if (systemOrangeKey) {
  colorMappings.push({
    figmaKey: systemOrangeKey,
    figmaValue: systemOrangeKey,
    mapsTo: "--warning",
    description: "Warning/orange color"
  })
}

// Also check for vector colors that might be the actual colors
const vector3 = tokens.colors["vector-3"] || tokens.colors["vector-5"] || tokens.colors["frame-33756"] || tokens.colors["frame-33757"]
if (vector3 && typeof vector3 === "string" && vector3.startsWith("#") && !colorMappings.find(m => m.mapsTo === "--warning")) {
  colorMappings.push({
    figmaKey: "vector-3/frame-33756",
    figmaValue: vector3 as string,
    mapsTo: "--warning",
    description: "Warning/orange color (from vector)"
  })
}

const vector4 = tokens.colors["vector-4"]
if (vector4 && typeof vector4 === "string" && vector4.startsWith("#") && !colorMappings.find(m => m.mapsTo === "--success")) {
  colorMappings.push({
    figmaKey: "vector-4",
    figmaValue: vector4 as string,
    mapsTo: "--success",
    description: "Success/green color (from vector)"
  })
}

const vector = tokens.colors["vector"]
if (vector && typeof vector === "string" && vector.startsWith("#") && !colorMappings.find(m => m.mapsTo === "--info")) {
  colorMappings.push({
    figmaKey: "vector",
    figmaValue: vector as string,
    mapsTo: "--info",
    description: "Info/blue color (from vector)"
  })
}

// Helper to convert hex to HSL for CSS variables
function hexToHsl(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0, s = 0, l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
    }
  }

  h = Math.round(h * 360)
  s = Math.round(s * 100)
  l = Math.round(l * 100)

  return `${h} ${s}% ${l}%`
}

// Generate mapping file
const mappingPath = path.join(process.cwd(), "styles", "figma-color-mapping.ts")
const mappingContent = `// Figma Color Mapping to Existing Design System
// Auto-generated - Adapts Figma design elements to your existing site
// Run: npm run figma:map

export const figmaColorMapping = {
${colorMappings.map(m => `  "${m.mapsTo}": {
    figmaKey: "${m.figmaKey}",
    figmaValue: "${m.figmaValue}",
    description: "${m.description}"
  }`).join(",\n")}
} as const

// Generate CSS variable updates (HSL format for your existing CSS variables)
export const cssVariableUpdates = {
${colorMappings.map(m => {
  const hsl = hexToHsl(m.figmaValue)
  return `  "${m.mapsTo}": "${hsl}", // ${m.description} (from Figma: ${m.figmaKey})`
}).join("\n")}
} as const
`

fs.writeFileSync(mappingPath, mappingContent)
console.log(`✅ Color mapping generated: ${mappingPath}`)
console.log(`\n📊 Found ${colorMappings.length} semantic color mappings:`)
colorMappings.forEach(m => {
  console.log(`   ${m.mapsTo}: ${m.figmaValue} (from "${m.figmaKey}")`)
})

console.log(`\n📖 Next steps:`)
console.log(`   1. Review ${mappingPath}`)
console.log(`   2. Update app/globals.css with the mapped colors`)
console.log(`   3. Your existing components will automatically use the new colors`)

