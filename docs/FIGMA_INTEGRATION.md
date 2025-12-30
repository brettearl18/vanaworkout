# Figma Design Integration Guide

This guide explains how to properly implement Figma designs into the Vana Workout App.

## Overview

The Figma integration workflow consists of:
1. **Extracting design tokens** from Figma (colors, typography, spacing, shadows)
2. **Syncing assets** (images, icons) from Figma
3. **Mapping components** from Figma to React components
4. **Applying tokens** to the codebase

## Prerequisites

1. **Figma Access Token**
   - Go to [Figma Settings > Personal Access Tokens](https://www.figma.com/settings)
   - Create a new token with read access
   - Copy the token

2. **Figma File Key**
   - Open your Figma file
   - The URL format is: `https://www.figma.com/file/[FILE_KEY]/...`
   - Copy the `FILE_KEY` from the URL

3. **Node IDs (Optional)**
   - Right-click a frame/component in Figma
   - Select "Copy link"
   - The URL contains `node-id=XXXX-XXXX`
   - Extract the node ID (e.g., `11356-2443`)

## Setup

1. Add to `.env.local`:
```env
FIGMA_FILE_KEY=your_file_key_here
FIGMA_ACCESS_TOKEN=your_access_token_here
FIGMA_NODE_IDS=node1,node2,node3  # Optional: specific frames to sync
```

2. Run the sync:
```bash
npm run figma:sync
```

This will generate:
- `styles/design-tokens.ts` - All design tokens
- `docs/figma-components.md` - Component mappings
- `public/figma-assets/` - Exported images and icons

## Design Token Structure

The sync extracts:

### Colors
- **Primary colors** (brand colors)
- **Semantic colors** (success, error, warning, info)
- **Neutral colors** (grays, backgrounds)
- **Gradients** (if defined in Figma)

### Typography
- **Font families** (from text styles)
- **Font sizes** (all text sizes used)
- **Font weights** (regular, medium, bold, etc.)
- **Line heights** (from text styles)
- **Letter spacing** (if defined)

### Spacing
- **Padding values** (from frames/components)
- **Margin values** (from layouts)
- **Gap values** (from auto-layout)

### Shadows
- **Box shadows** (from layer effects)
- **Drop shadows** (from effects)

### Border Radius
- **Corner radius** (from frames/components)

## Using Design Tokens

### In CSS/Tailwind

The tokens are exported from `styles/design-tokens.ts`:

```typescript
import { designTokens } from '@/styles/design-tokens'

// Access colors
const primaryColor = designTokens.colors.primary

// Access typography
const headingStyle = designTokens.typography.heading
```

### In Tailwind Config

Update `tailwind.config.ts` to use tokens:

```typescript
import { designTokens } from './styles/design-tokens'

export default {
  theme: {
    extend: {
      colors: designTokens.colors,
      fontSize: designTokens.typography,
      spacing: designTokens.spacing,
      borderRadius: designTokens.radii,
      boxShadow: designTokens.shadows,
    },
  },
}
```

### In Components

Use tokens directly:

```tsx
import { designTokens } from '@/styles/design-tokens'

export function Button() {
  return (
    <button
      style={{
        backgroundColor: designTokens.colors.primary,
        fontSize: designTokens.typography.button.fontSize,
        padding: designTokens.spacing.md,
      }}
    >
      Click me
    </button>
  )
}
```

## Component Mapping

The sync generates a component mapping in `docs/figma-components.md`:

```
- **Button Primary** → `ButtonPrimary` (Node ID: 1234-5678)
- **Card Elevated** → `CardElevated` (Node ID: 1234-5679)
```

### Implementation Workflow

1. **Identify Figma Component**
   - Find the component in Figma
   - Note the component name and node ID

2. **Create React Component**
   - Create component file: `components/app/[ComponentName].tsx`
   - Use the design tokens for styling
   - Match spacing, colors, typography exactly

3. **Extract Specific Frame**
   - If you need a specific frame, use its node ID:
   ```bash
   FIGMA_NODE_IDS=1234-5678 npm run figma:sync
   ```

4. **Export Assets**
   - Images and icons are exported to `public/figma-assets/`
   - Use them in your components:
   ```tsx
   <img src="/figma-assets/hero-image.png" alt="Hero" />
   ```

## Best Practices

### 1. Use Figma Variables (Recommended)

If your Figma file uses **Variables** (Design Tokens):
- The sync will automatically extract them
- They'll be organized by variable collections
- Use them as the source of truth

### 2. Match Spacing Exactly

- Use the exact spacing values from Figma
- Don't round or approximate
- Use the spacing tokens in your components

### 3. Typography Hierarchy

- Match font sizes exactly
- Use the same font weights
- Preserve line heights

### 4. Color Usage

- Use semantic color names (not hex codes)
- Reference tokens, not hardcoded values
- Support dark mode if defined in Figma

### 5. Component Structure

- Match the component hierarchy from Figma
- Use the same nesting structure
- Preserve auto-layout spacing

## Troubleshooting

### Tokens Not Extracting

1. **Check Figma file permissions**
   - Ensure the access token has read access
   - Verify the file key is correct

2. **Check node IDs**
   - Verify node IDs are correct
   - Some nodes may be nested

3. **Check Figma structure**
   - Ensure components are properly named
   - Use consistent naming conventions

### Assets Not Exporting

1. **Check export settings**
   - Ensure images are marked as exportable in Figma
   - Use PNG or SVG format

2. **Check file permissions**
   - Ensure the script has write access to `public/figma-assets/`

### Design Mismatches

1. **Verify tokens are applied**
   - Check that tokens are imported correctly
   - Verify Tailwind config is updated

2. **Check browser cache**
   - Clear browser cache
   - Hard refresh (Cmd+Shift+R)

3. **Verify measurements**
   - Use browser dev tools to measure
   - Compare with Figma measurements

## Advanced: Custom Extraction

You can extend the sync script to extract:

- **Animations** (if defined in Figma)
- **Interactions** (hover states, etc.)
- **Responsive breakpoints**
- **Component variants**

See `scripts/figma-sync.ts` for the extraction logic.

## Next Steps

1. Run `npm run figma:sync` to extract tokens
2. Review `styles/design-tokens.ts` for extracted values
3. Update `tailwind.config.ts` to use tokens
4. Implement components using the tokens
5. Test and iterate

## Resources

- [Figma API Documentation](https://www.figma.com/developers/api)
- [Figma Variables](https://help.figma.com/hc/en-us/articles/15339657135383)
- [Design Tokens](https://www.designtokens.org/)


