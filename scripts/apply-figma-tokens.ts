#!/usr/bin/env tsx
/**
 * Apply Figma Design Tokens to Tailwind Config
 * 
 * This script merges extracted Figma tokens into tailwind.config.ts
 * 
 * Usage:
 *   npm run figma:apply
 * 
 * Make sure to run `npm run figma:sync` first to extract tokens.
 */

import * as fs from "fs"
import * as path from "path"

const tokensPath = path.join(process.cwd(), "styles", "design-tokens.ts")
const tailwindConfigPath = path.join(process.cwd(), "tailwind.config.ts")

if (!fs.existsSync(tokensPath)) {
  console.error("❌ Error: Design tokens not found!")
  console.error(`   Run 'npm run figma:sync' first to extract tokens from Figma`)
  console.error(`   Expected file: ${tokensPath}`)
  process.exit(1)
}

// Read design tokens
const tokensContent = fs.readFileSync(tokensPath, "utf-8")
const tokensMatch = tokensContent.match(/export const designTokens = ({[\s\S]*?}) as const/)

if (!tokensMatch) {
  console.error("❌ Error: Could not parse design tokens")
  process.exit(1)
}

const tokens = eval(`(${tokensMatch[1]})`)

// Read Tailwind config
const tailwindConfig = fs.readFileSync(tailwindConfigPath, "utf-8")

console.log("🔄 Applying Figma tokens to Tailwind config...")
console.log(`   Colors: ${Object.keys(tokens.colors || {}).length}`)
console.log(`   Typography: ${Object.keys(tokens.typography || {}).length}`)
console.log(`   Spacing: ${Object.keys(tokens.spacing || {}).length}`)
console.log(`   Radii: ${Object.keys(tokens.radii || {}).length}`)
console.log(`   Shadows: ${Object.keys(tokens.shadows || {}).length}`)

// Generate Tailwind config extensions
const extensions: string[] = []

// Colors
if (tokens.colors && Object.keys(tokens.colors).length > 0) {
  const colorEntries = Object.entries(tokens.colors)
    .map(([key, value]) => {
      if (typeof value === "string") {
        return `        "${key}": "${value}",`
      } else if (value && typeof value === "object" && "type" in value) {
        // Gradient - convert to CSS
        const gradient = value as { type: string; stops: Array<{ color: string; position: number }> }
        const stops = gradient.stops.map((stop) => `${stop.color} ${stop.position * 100}%`).join(", ")
        const gradientType = gradient.type === "linear" ? "linear-gradient(to right" : "radial-gradient(circle"
        return `        "${key}": "${gradientType}, ${stops})",`
      }
      return null
    })
    .filter(Boolean)
  
  if (colorEntries.length > 0) {
    extensions.push(`      // Figma Colors`)
    extensions.push(...colorEntries)
  }
}

// Typography
if (tokens.typography && Object.keys(tokens.typography).length > 0) {
  const typoEntries = Object.entries(tokens.typography)
    .map(([key, value]: [string, any]) => {
      const parts = [
        `"${value.fontSize || "1rem"}"`,
        value.lineHeight ? `{ lineHeight: "${value.lineHeight}", fontWeight: ${value.fontWeight || 400} }` : undefined
      ].filter(Boolean)
      return `        "${key}": [${parts.join(", ")}],`
    })
  
  if (typoEntries.length > 0) {
    extensions.push(`      // Figma Typography`)
    extensions.push(...typoEntries)
  }
}

// Spacing
if (tokens.spacing && Object.keys(tokens.spacing).length > 0) {
  const spacingEntries = Object.entries(tokens.spacing)
    .map(([key, value]) => `        "${key}": "${value}",`)
  
  if (spacingEntries.length > 0) {
    extensions.push(`      // Figma Spacing`)
    extensions.push(...spacingEntries)
  }
}

// Border Radius
if (tokens.radii && Object.keys(tokens.radii).length > 0) {
  const radiiEntries = Object.entries(tokens.radii)
    .map(([key, value]) => `        "${key}": "${value}",`)
  
  if (radiiEntries.length > 0) {
    extensions.push(`      // Figma Border Radius`)
    extensions.push(...radiiEntries)
  }
}

// Shadows
if (tokens.shadows && Object.keys(tokens.shadows).length > 0) {
  const shadowEntries = Object.entries(tokens.shadows)
    .map(([key, value]) => `        "${key}": "${value}",`)
  
  if (shadowEntries.length > 0) {
    extensions.push(`      // Figma Shadows`)
    extensions.push(...shadowEntries)
  }
}

if (extensions.length === 0) {
  console.log("⚠️  No tokens to apply. Make sure Figma sync extracted tokens.")
  process.exit(0)
}

// Create a backup
const backupPath = `${tailwindConfigPath}.backup`
fs.copyFileSync(tailwindConfigPath, backupPath)
console.log(`\n📦 Backup created: ${backupPath}`)

// Generate the new config section
const newSection = `
      // ============================================
      // Figma Design Tokens (Auto-generated)
      // Run 'npm run figma:sync' to update
      // ============================================
${extensions.join("\n")}
`

// Find the extend section and add tokens
// This is a simple approach - for production, use a proper parser
const extendMatch = tailwindConfig.match(/(extend:\s*{)([\s\S]*?)(},\s*plugins)/)

if (extendMatch) {
  const beforeExtend = extendMatch[1]
  const existingExtend = extendMatch[2]
  const afterExtend = extendMatch[3]
  
  // Check if Figma tokens already exist
  if (existingExtend.includes("Figma Design Tokens")) {
    console.log("⚠️  Figma tokens already exist in config. Skipping...")
    console.log("   Remove the existing Figma section and run again to re-apply")
    process.exit(0)
  }
  
  const newConfig = tailwindConfig.replace(
    extendMatch[0],
    `${beforeExtend}${existingExtend}${newSection}      ${afterExtend}`
  )
  
  fs.writeFileSync(tailwindConfigPath, newConfig)
  console.log("✅ Tokens applied to tailwind.config.ts")
  console.log("\n📖 Next steps:")
  console.log("   1. Review tailwind.config.ts")
  console.log("   2. Test your app to ensure tokens work correctly")
  console.log("   3. If issues occur, restore from backup:")
  console.log(`      cp ${backupPath} ${tailwindConfigPath}`)
} else {
  console.error("❌ Error: Could not find 'extend' section in tailwind.config.ts")
  console.error("   Please manually add the tokens to your config")
  console.log("\nSuggested addition:")
  console.log(newSection)
  process.exit(1)
}


