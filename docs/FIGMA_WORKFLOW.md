# Figma Design Implementation Workflow

This document outlines the complete workflow for implementing Figma designs into the Vana Workout App.

## Overview

The workflow consists of three main phases:

1. **Extract** - Pull design tokens and component data from Figma
2. **Apply** - Integrate tokens into your codebase (Tailwind, CSS, components)
3. **Implement** - Build React components matching the Figma designs

## Phase 1: Extract Design Tokens

### Setup

1. Get your Figma credentials:
   - **File Key**: From the Figma file URL
   - **Access Token**: From [Figma Settings](https://www.figma.com/settings)

2. Add to `.env.local`:
   ```env
   FIGMA_FILE_KEY=your_file_key
   FIGMA_ACCESS_TOKEN=your_access_token
   ```

### Run Sync

```bash
npm run figma:sync
```

This extracts:
- ✅ Colors (including gradients and variables)
- ✅ Typography (font sizes, weights, line heights)
- ✅ Spacing (padding, margins, gaps)
- ✅ Border radius
- ✅ Shadows and effects
- ✅ Component mappings

### Output Files

- `styles/design-tokens.ts` - All extracted design tokens
- `docs/figma-components.md` - Component name mappings

## Phase 2: Apply Tokens

### Option A: Automatic (Recommended)

```bash
npm run figma:apply
```

This automatically merges tokens into `tailwind.config.ts`.

### Option B: Manual

1. Review `styles/design-tokens.ts`
2. Manually add tokens to `tailwind.config.ts`:

```typescript
// tailwind.config.ts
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

## Phase 3: Implement Components

### Step 1: Identify Component

1. Open your Figma file
2. Find the component you want to implement
3. Note the component name and node ID (from "Copy link")

### Step 2: Extract Component Details

For specific components, sync only those:

```bash
FIGMA_NODE_IDS=1234-5678 npm run figma:sync
```

### Step 3: Create React Component

1. Create component file: `components/app/[ComponentName].tsx`

2. Match Figma structure:
   ```tsx
   // Match the exact structure from Figma
   export function ButtonPrimary() {
     return (
       <button className="...">
         {/* Match spacing, colors, typography exactly */}
       </button>
     )
   }
   ```

3. Use design tokens:
   ```tsx
   import { designTokens } from '@/styles/design-tokens'
   
   export function Card() {
     return (
       <div
         style={{
           padding: designTokens.spacing.md,
           borderRadius: designTokens.radii.lg,
           backgroundColor: designTokens.colors.card,
         }}
       >
         {/* Content */}
       </div>
     )
   }
   ```

4. Or use Tailwind classes (after applying tokens):
   ```tsx
   export function Card() {
     return (
       <div className="p-spacing-md rounded-radius-lg bg-card">
         {/* Content */}
       </div>
     )
   }
   ```

### Step 4: Verify Match

1. Open Figma and your app side-by-side
2. Use browser dev tools to measure spacing
3. Compare colors using a color picker
4. Verify typography matches exactly
5. Check shadows and effects

### Step 5: Test and Iterate

1. Test component in isolation
2. Test in context (within pages)
3. Test responsive behavior
4. Adjust as needed
5. Update component mapping in `docs/figma-components.md`

## Best Practices

### 1. Design Token Organization

- Use semantic names: `primary`, `success`, `error` (not `blue-500`, `red-500`)
- Group related tokens together
- Document token usage in comments

### 2. Component Structure

- Match Figma hierarchy exactly
- Use the same nesting structure
- Preserve auto-layout spacing

### 3. Spacing

- Use exact spacing values from Figma
- Don't round or approximate
- Use spacing tokens consistently

### 4. Typography

- Match font sizes exactly
- Use the same font weights
- Preserve line heights

### 5. Colors

- Use semantic color names
- Reference tokens, not hardcoded values
- Support dark mode if defined

### 6. Responsive Design

- Check Figma for responsive variants
- Use Tailwind breakpoints
- Test on multiple screen sizes

## Common Patterns

### Button Component

```tsx
import { designTokens } from '@/styles/design-tokens'
import { cn } from '@/lib/utils'

interface ButtonProps {
  variant?: 'primary' | 'secondary'
  size?: 'sm' | 'md' | 'lg'
  children: React.ReactNode
}

export function Button({ variant = 'primary', size = 'md', children }: ButtonProps) {
  return (
    <button
      className={cn(
        // Base styles
        "rounded-radius-md font-medium transition-colors",
        // Variant styles
        variant === 'primary' && "bg-primary-500 text-white hover:bg-primary-600",
        variant === 'secondary' && "bg-gray-200 text-gray-900 hover:bg-gray-300",
        // Size styles
        size === 'sm' && "px-spacing-3 py-spacing-2 text-body-sm",
        size === 'md' && "px-spacing-4 py-spacing-3 text-body",
        size === 'lg' && "px-spacing-6 py-spacing-4 text-body-lg",
      )}
    >
      {children}
    </button>
  )
}
```

### Card Component

```tsx
import { designTokens } from '@/styles/design-tokens'

export function Card({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="rounded-radius-lg shadow-md"
      style={{
        padding: designTokens.spacing.lg,
        backgroundColor: designTokens.colors.card || '#ffffff',
      }}
    >
      {children}
    </div>
  )
}
```

## Troubleshooting

### Tokens Not Matching

1. **Check token extraction**: Review `styles/design-tokens.ts`
2. **Verify Figma structure**: Ensure components are properly named
3. **Check Tailwind config**: Ensure tokens are applied correctly
4. **Clear cache**: Restart dev server, clear browser cache

### Components Look Different

1. **Measure in browser**: Use dev tools to check spacing
2. **Compare colors**: Use color picker to verify
3. **Check typography**: Verify font sizes and weights
4. **Review shadows**: Check box-shadow values

### Sync Issues

1. **Check credentials**: Verify file key and access token
2. **Check permissions**: Ensure token has read access
3. **Check file access**: Ensure file is not private/restricted
4. **Review API errors**: Check console for detailed errors

## Workflow Checklist

- [ ] Figma credentials configured in `.env.local`
- [ ] Design tokens extracted (`npm run figma:sync`)
- [ ] Tokens reviewed in `styles/design-tokens.ts`
- [ ] Tokens applied to Tailwind config (`npm run figma:apply`)
- [ ] Component mappings reviewed (`docs/figma-components.md`)
- [ ] Components implemented matching Figma designs
- [ ] Components tested and verified
- [ ] Responsive behavior tested
- [ ] Documentation updated

## Next Steps

1. **Start with one component**: Pick a simple component to start
2. **Build incrementally**: Add components one at a time
3. **Test thoroughly**: Verify each component matches Figma
4. **Iterate**: Refine as needed
5. **Document**: Update component mappings as you go

## Resources

- [Quick Start Guide](./FIGMA_QUICKSTART.md) - Get started in 5 minutes
- [Integration Guide](./FIGMA_INTEGRATION.md) - Detailed documentation
- [Figma API Docs](https://www.figma.com/developers/api) - Official API reference
- [Design Tokens](https://www.designtokens.org/) - Design token standards


