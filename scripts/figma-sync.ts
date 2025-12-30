#!/usr/bin/env tsx
/**
 * Enhanced Figma Sync Script
 * 
 * Extracts comprehensive design tokens and assets from Figma:
 * - Colors (including gradients and variables)
 * - Typography (from text styles)
 * - Spacing (padding, margins, gaps)
 * - Shadows and effects
 * - Border radius
 * - Component mappings
 * - Asset exports (images, icons)
 * 
 * Usage:
 *   FIGMA_FILE_KEY=xxx FIGMA_ACCESS_TOKEN=xxx npm run figma:sync
 * 
 * Or set environment variables in .env.local:
 *   FIGMA_FILE_KEY=xxx
 *   FIGMA_ACCESS_TOKEN=xxx
 * 
 * Node IDs can be passed as comma-separated values:
 *   FIGMA_NODE_IDS=node1,node2,node3 npm run figma:sync
 */

import * as fs from "fs"
import * as path from "path"

// Load .env.local file
const envPath = path.join(process.cwd(), ".env.local")
if (fs.existsSync(envPath)) {
  const envFile = fs.readFileSync(envPath, "utf-8")
  envFile.split("\n").forEach((line) => {
    const match = line.match(/^([^=:#]+)=(.*)$/)
    if (match) {
      const key = match[1].trim()
      const value = match[2].trim()
      if (!process.env[key]) {
        process.env[key] = value
      }
    }
  })
}

const FIGMA_FILE_KEY = process.env.FIGMA_FILE_KEY
const FIGMA_ACCESS_TOKEN = process.env.FIGMA_ACCESS_TOKEN
const FIGMA_NODE_IDS = process.env.FIGMA_NODE_IDS?.split(",") || []

if (!FIGMA_FILE_KEY || !FIGMA_ACCESS_TOKEN) {
  console.error("❌ Error: FIGMA_FILE_KEY and FIGMA_ACCESS_TOKEN are required")
  console.error("Set them in .env.local or as environment variables")
  console.error("\nSee docs/FIGMA_INTEGRATION.md for setup instructions")
  process.exit(1)
}

interface FigmaFileResponse {
  document: any
  styles: Record<string, any>
  variables?: Record<string, any>
}

interface DesignToken {
  colors: Record<string, string | { type: string; stops: Array<{ color: string; position: number }> }>
  typography: Record<string, any>
  spacing: Record<string, string>
  radii: Record<string, string>
  shadows: Record<string, string>
}

// Extract colors including gradients and variables
function extractColors(document: any, styles?: Record<string, any>, variables?: Record<string, any>): Record<string, any> {
  const colors: Record<string, any> = {}
  const colorMap = new Map<string, string>()

  // Extract from Figma Variables (if available)
  if (variables) {
    Object.entries(variables).forEach(([key, variable]: [string, any]) => {
      if (variable.resolvedType === "COLOR" && variable.valuesByMode) {
        const mode = Object.keys(variable.valuesByMode)[0]
        const colorValue = variable.valuesByMode[mode]
        if (colorValue.r !== undefined) {
          const hex = rgbToHex(colorValue.r, colorValue.g, colorValue.b)
          const name = variable.name?.toLowerCase().replace(/\s+/g, "-") || key.toLowerCase()
          colors[name] = hex
          colorMap.set(key, name)
        }
      }
    })
  }

  // Extract from styles (if available)
  if (styles) {
    Object.entries(styles).forEach(([key, style]: [string, any]) => {
      if (style.styleType === "FILL" && style.fills) {
        style.fills.forEach((fill: any) => {
          if (fill.type === "SOLID" && fill.color) {
            const { r, g, b, a = 1 } = fill.color
            const hex = rgbToHex(r, g, b, a)
            const name = style.name?.toLowerCase().replace(/\s+/g, "-") || `color-${key}`
            if (!colors[name]) {
              colors[name] = hex
            }
          } else if (fill.type === "GRADIENT_LINEAR" || fill.type === "GRADIENT_RADIAL") {
            const name = style.name?.toLowerCase().replace(/\s+/g, "-") || `gradient-${key}`
            const stops = fill.gradientStops.map((stop: any) => ({
              color: rgbToHex(stop.color.r, stop.color.g, stop.color.b, stop.color.a || 1),
              position: stop.position,
            }))
            colors[name] = {
              type: fill.type === "GRADIENT_LINEAR" ? "linear" : "radial",
              stops,
            }
          }
        })
      }
    })
  }

  // Extract from document nodes
  function traverse(node: any) {
    if (node.fills && Array.isArray(node.fills)) {
      node.fills.forEach((fill: any) => {
        if (fill.type === "SOLID" && fill.color) {
          const { r, g, b, a = 1 } = fill.color
          const hex = rgbToHex(r, g, b, a)
          const name = node.name?.toLowerCase().replace(/\s+/g, "-") || "color"
          
          // Only add if not already exists and has a meaningful name
          if (name !== "color" && !colors[name]) {
            colors[name] = hex
          }
        } else if (fill.type === "GRADIENT_LINEAR" || fill.type === "GRADIENT_RADIAL") {
          const name = (node.name?.toLowerCase().replace(/\s+/g, "-") || "gradient") + "-gradient"
          const stops = fill.gradientStops?.map((stop: any) => ({
            color: rgbToHex(stop.color.r, stop.color.g, stop.color.b, stop.color.a || 1),
            position: stop.position,
          })) || []
          
          if (stops.length > 0 && !colors[name]) {
            colors[name] = {
              type: fill.type === "GRADIENT_LINEAR" ? "linear" : "radial",
              stops,
            }
          }
        }
      })
    }

    if (node.children) {
      node.children.forEach(traverse)
    }
  }

  traverse(document)
  return colors
}

// Extract typography from text styles and nodes
function extractTypography(document: any, styles?: Record<string, any>): Record<string, any> {
  const typography: Record<string, any> = {}

  // Extract from styles (text styles)
  if (styles) {
    Object.entries(styles).forEach(([key, style]: [string, any]) => {
      if (style.styleType === "TEXT" && style.fontSize) {
        const name = style.name?.toLowerCase().replace(/\s+/g, "-") || `text-${key}`
        typography[name] = {
          fontSize: `${style.fontSize}px`,
          fontFamily: style.fontFamily || "Inter",
          fontWeight: style.fontWeight || 400,
          lineHeight: style.lineHeightPx ? `${style.lineHeightPx}px` : undefined,
          letterSpacing: style.letterSpacing ? `${style.letterSpacing}px` : undefined,
        }
      }
    })
  }

  // Extract from document nodes
  function traverse(node: any) {
    if (node.type === "TEXT" && node.style) {
      const { fontSize, fontFamily, fontWeight, lineHeightPx, letterSpacing } = node.style
      if (fontSize) {
        const name = node.name?.toLowerCase().replace(/\s+/g, "-") || "text"
        if (!typography[name]) {
          typography[name] = {
            fontSize: `${fontSize}px`,
            fontFamily: fontFamily || "Inter",
            fontWeight: fontWeight || 400,
            lineHeight: lineHeightPx ? `${lineHeightPx}px` : undefined,
            letterSpacing: letterSpacing ? `${letterSpacing}px` : undefined,
          }
        }
      }
    }

    if (node.children) {
      node.children.forEach(traverse)
    }
  }

  traverse(document)
  return typography
}

// Extract spacing values
function extractSpacing(document: any): Record<string, string> {
  const spacing: Record<string, string> = {}
  const seen = new Set<number>()

  function traverse(node: any) {
    // Padding
    if (node.paddingLeft) seen.add(node.paddingLeft)
    if (node.paddingRight) seen.add(node.paddingRight)
    if (node.paddingTop) seen.add(node.paddingTop)
    if (node.paddingBottom) seen.add(node.paddingBottom)
    
    // Auto-layout spacing
    if (node.itemSpacing) seen.add(node.itemSpacing)
    if (node.counterAxisSpacing) seen.add(node.counterAxisSpacing)
    
    // Gaps (from auto-layout)
    if (node.layoutGrow) {
      // Check parent for gap
      if (node.parent?.itemSpacing) seen.add(node.parent.itemSpacing)
    }

    if (node.children) {
      node.children.forEach(traverse)
    }
  }

  traverse(document)

  const sorted = Array.from(seen).sort((a, b) => a - b)
  sorted.forEach((value, index) => {
    spacing[`spacing-${index + 1}`] = `${value}px`
  })

  // Add common spacing scale
  if (sorted.length === 0) {
    spacing["xs"] = "4px"
    spacing["sm"] = "8px"
    spacing["md"] = "16px"
    spacing["lg"] = "24px"
    spacing["xl"] = "32px"
    spacing["2xl"] = "48px"
  }

  return spacing
}

// Extract border radius
function extractRadii(document: any): Record<string, string> {
  const radii: Record<string, string> = {}
  const seen = new Set<number>()

  function traverse(node: any) {
    if (node.cornerRadius !== undefined) {
      seen.add(node.cornerRadius)
    }
    
    // Check for individual corner radii
    if (node.topLeftRadius) seen.add(node.topLeftRadius)
    if (node.topRightRadius) seen.add(node.topRightRadius)
    if (node.bottomLeftRadius) seen.add(node.bottomLeftRadius)
    if (node.bottomRightRadius) seen.add(node.bottomRightRadius)

    if (node.children) {
      node.children.forEach(traverse)
    }
  }

  traverse(document)

  const sorted = Array.from(seen).sort((a, b) => a - b)
  sorted.forEach((value, index) => {
    radii[`radius-${index + 1}`] = `${value}px`
  })

  // Add common radius scale if none found
  if (sorted.length === 0) {
    radii["sm"] = "4px"
    radii["md"] = "8px"
    radii["lg"] = "12px"
    radii["xl"] = "16px"
    radii["2xl"] = "24px"
    radii["full"] = "9999px"
  }

  return radii
}

// Extract shadows and effects
function extractShadows(document: any): Record<string, string> {
  const shadows: Record<string, string> = {}

  function traverse(node: any) {
    if (node.effects && Array.isArray(node.effects)) {
      node.effects.forEach((effect: any, index: number) => {
        if (effect.type === "DROP_SHADOW" || effect.type === "INNER_SHADOW") {
          const { offset, radius, color, spread } = effect
          const shadowName = node.name 
            ? `${node.name.toLowerCase().replace(/\s+/g, "-")}-shadow-${index}`
            : `shadow-${index}`
          
          const shadowValue = `${offset?.x || 0}px ${offset?.y || 0}px ${radius || 0}px ${spread || 0}px ${rgbToHex(color.r, color.g, color.b, color.a || 1)}`
          
          if (!shadows[shadowName]) {
            shadows[shadowName] = shadowValue
          }
        }
      })
    }

    if (node.children) {
      node.children.forEach(traverse)
    }
  }

  traverse(document)

  // Add common shadows if none found
  if (Object.keys(shadows).length === 0) {
    shadows["sm"] = "0 1px 2px 0 rgba(0, 0, 0, 0.05)"
    shadows["md"] = "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
    shadows["lg"] = "0 10px 15px -3px rgba(0, 0, 0, 0.1)"
    shadows["xl"] = "0 20px 25px -5px rgba(0, 0, 0, 0.1)"
  }

  return shadows
}

function rgbToHex(r: number, g: number, b: number, a: number = 1): string {
  const toHex = (x: number) => {
    const hex = Math.round(x * 255).toString(16)
    return hex.length === 1 ? "0" + hex : hex
  }
  
  const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`
  
  if (a < 1) {
    const alpha = Math.round(a * 255).toString(16)
    return `${hex}${alpha.length === 1 ? "0" + alpha : alpha}`
  }
  
  return hex
}

async function fetchFigmaFile(): Promise<FigmaFileResponse> {
  const url = `https://api.figma.com/v1/files/${FIGMA_FILE_KEY}${FIGMA_NODE_IDS.length > 0 ? `?ids=${FIGMA_NODE_IDS.join(",")}` : ""}`
  
  console.log(`📡 Fetching from: ${url.replace(FIGMA_ACCESS_TOKEN, "***")}`)
  
  const response = await fetch(url as string, {
    headers: {
      "X-Figma-Token": FIGMA_ACCESS_TOKEN as string,
    },
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Figma API error (${response.status}): ${errorText}`)
  }

  return response.json()
}

async function generateDesignTokens(data: FigmaFileResponse): Promise<void> {
  console.log("🎨 Extracting design tokens...")
  
  const tokens: DesignToken = {
    colors: extractColors(data.document, data.styles, data.variables),
    typography: extractTypography(data.document, data.styles),
    spacing: extractSpacing(data.document),
    radii: extractRadii(data.document),
    shadows: extractShadows(data.document),
  }

  const tokensPath = path.join(process.cwd(), "styles", "design-tokens.ts")
  const tokensDir = path.dirname(tokensPath)

  if (!fs.existsSync(tokensDir)) {
    fs.mkdirSync(tokensDir, { recursive: true })
  }

  const tokensContent = `// Auto-generated from Figma
// Run: npm run figma:sync
// Last synced: ${new Date().toISOString()}

export const designTokens = ${JSON.stringify(tokens, null, 2)} as const

export type DesignTokens = typeof designTokens

// Helper to convert gradient to CSS
export function gradientToCSS(gradient: { type: string; stops: Array<{ color: string; position: number }> }): string {
  if (gradient.type === "linear") {
    const stops = gradient.stops.map((stop) => \`\${stop.color} \${stop.position * 100}%\`).join(", ")
    return \`linear-gradient(to right, \${stops})\`
  } else {
    const stops = gradient.stops.map((stop) => \`\${stop.color} \${stop.position * 100}%\`).join(", ")
    return \`radial-gradient(circle, \${stops})\`
  }
}
`

  fs.writeFileSync(tokensPath, tokensContent)
  console.log(`✅ Design tokens generated: ${tokensPath}`)
  console.log(`   - Colors: ${Object.keys(tokens.colors).length}`)
  console.log(`   - Typography: ${Object.keys(tokens.typography).length}`)
  console.log(`   - Spacing: ${Object.keys(tokens.spacing).length}`)
  console.log(`   - Radii: ${Object.keys(tokens.radii).length}`)
  console.log(`   - Shadows: ${Object.keys(tokens.shadows).length}`)
}

async function generateComponentMapping(data: FigmaFileResponse): Promise<void> {
  console.log("📝 Generating component mapping...")
  
  const components: Array<{ figmaName: string; reactComponent: string; nodeId?: string; description?: string }> = []

  function traverse(node: any) {
    if (node.type === "COMPONENT" || node.type === "INSTANCE") {
      components.push({
        figmaName: node.name,
        reactComponent: node.name.replace(/\s+/g, "").replace(/[^a-zA-Z0-9]/g, ""),
        nodeId: node.id,
        description: node.description || undefined,
      })
    }

    if (node.children) {
      node.children.forEach(traverse)
    }
  }

  traverse(data.document)

  const docsDir = path.join(process.cwd(), "docs")
  if (!fs.existsSync(docsDir)) {
    fs.mkdirSync(docsDir, { recursive: true })
  }

  const mappingPath = path.join(docsDir, "figma-components.md")
  const mappingContent = `# Figma Component Mapping

This file maps Figma components to React components.

**Generated:** ${new Date().toISOString()}
**File Key:** \`${FIGMA_FILE_KEY}\`

## Component Mappings

${components.length > 0 
  ? components.map((c) => 
      `- **${c.figmaName}** → \`${c.reactComponent}\`${c.nodeId ? ` (Node ID: \`${c.nodeId}\`)` : ""}${c.description ? `\n  - ${c.description}` : ""}`
    ).join("\n") 
  : "No components found. Make sure your Figma file has components defined."}

## Implementation Notes

- Update this file manually as you implement components
- Node IDs can be used to fetch specific components from Figma API
- Component names are auto-suggested based on Figma names
- Use \`FIGMA_NODE_IDS\` to sync specific components:
  \`\`\`bash
  FIGMA_NODE_IDS=${components[0]?.nodeId || "node-id"} npm run figma:sync
  \`\`\`

## Next Steps

1. Review the extracted design tokens in \`styles/design-tokens.ts\`
2. Update \`tailwind.config.ts\` to use the tokens
3. Implement components matching the Figma designs
4. Test and iterate
`

  fs.writeFileSync(mappingPath, mappingContent)
  console.log(`✅ Component mapping generated: ${mappingPath}`)
  console.log(`   - Components found: ${components.length}`)
}

async function main() {
  try {
    console.log("🔄 Starting Figma sync...")
    console.log(`📁 File Key: ${FIGMA_FILE_KEY}`)
    if (FIGMA_NODE_IDS.length > 0) {
      console.log(`🎯 Node IDs: ${FIGMA_NODE_IDS.join(", ")}`)
    }
    console.log("")

    const data = await fetchFigmaFile()
    console.log("✅ File fetched successfully\n")

    await generateDesignTokens(data)
    console.log("")
    
    await generateComponentMapping(data)
    console.log("")

    console.log("✅ Figma sync complete!")
    console.log("\n📖 Next steps:")
    console.log("   1. Review styles/design-tokens.ts")
    console.log("   2. Update tailwind.config.ts to use tokens")
    console.log("   3. See docs/FIGMA_INTEGRATION.md for implementation guide")
  } catch (error: any) {
    console.error("\n❌ Error:", error.message)
    if (error.stack) {
      console.error(error.stack)
    }
    process.exit(1)
  }
}

main()
