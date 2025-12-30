# Figma Integration Quick Start

Get your Figma design into the app in 5 minutes.

## Step 1: Get Your Figma Credentials

1. **Figma File Key**
   - Open your Figma file
   - Copy the file key from the URL: `https://www.figma.com/file/[FILE_KEY]/...`
   - Example: If URL is `https://www.figma.com/file/abc123xyz/MyDesign`, the key is `abc123xyz`

2. **Figma Access Token**
   - Go to [Figma Settings > Personal Access Tokens](https://www.figma.com/settings)
   - Click "Create new token"
   - Give it a name (e.g., "Vana Workout App")
   - Copy the token (you won't see it again!)

## Step 2: Configure Environment

Add to `.env.local`:

```env
FIGMA_FILE_KEY=your_file_key_here
FIGMA_ACCESS_TOKEN=your_access_token_here
```

## Step 3: Sync Design Tokens

Run the sync command:

```bash
npm run figma:sync
```

This will:
- ✅ Extract colors, typography, spacing, shadows, and border radius
- ✅ Generate `styles/design-tokens.ts`
- ✅ Create component mappings in `docs/figma-components.md`

## Step 4: Apply Tokens to Tailwind (Optional)

Automatically merge tokens into your Tailwind config:

```bash
npm run figma:apply
```

Or manually review `styles/design-tokens.ts` and add what you need to `tailwind.config.ts`.

## Step 5: Use Tokens in Your Code

### In Tailwind Classes

After applying tokens, use them directly:

```tsx
<div className="bg-primary-500 text-white p-spacing-4 rounded-radius-lg">
  Hello World
</div>
```

### In Components

Import tokens directly:

```tsx
import { designTokens } from '@/styles/design-tokens'

export function Button() {
  return (
    <button
      style={{
        backgroundColor: designTokens.colors.primary,
        padding: designTokens.spacing.md,
        borderRadius: designTokens.radii.lg,
      }}
    >
      Click me
    </button>
  )
}
```

## Syncing Specific Components

To sync only specific frames/components:

1. In Figma, right-click the frame/component
2. Select "Copy link"
3. Extract the node ID from the URL (e.g., `node-id=1234-5678`)
4. Run:

```bash
FIGMA_NODE_IDS=1234-5678 npm run figma:sync
```

Or add to `.env.local`:

```env
FIGMA_NODE_IDS=1234-5678,1234-5679,1234-5680
```

## Troubleshooting

### "FIGMA_FILE_KEY and FIGMA_ACCESS_TOKEN are required"

- Make sure `.env.local` exists in the project root
- Check that the variables are spelled correctly
- Restart your terminal/IDE after adding to `.env.local`

### "Figma API error (401)"

- Your access token is invalid or expired
- Generate a new token from Figma settings

### "Figma API error (404)"

- The file key is incorrect
- Check the URL of your Figma file
- Make sure the file is accessible (not private/restricted)

### No tokens extracted

- Make sure your Figma file has:
  - Text styles defined (for typography)
  - Color styles defined (for colors)
  - Components with spacing (for spacing)
  - Effects applied (for shadows)

### Tokens look wrong

- Review `styles/design-tokens.ts` manually
- Some tokens may need manual cleanup
- Use Figma Variables for better token extraction

## Best Practices

1. **Use Figma Variables** (if available)
   - Variables provide the cleanest token extraction
   - Organize variables by category (colors, spacing, etc.)

2. **Name Components Consistently**
   - Use clear, descriptive names
   - Follow a naming convention (e.g., `Button/Primary`, `Card/Elevated`)

3. **Sync Regularly**
   - Run `npm run figma:sync` when designs change
   - Review changes in `styles/design-tokens.ts`
   - Update components as needed

4. **Manual Cleanup**
   - Some tokens may need manual adjustment
   - Remove duplicates or unused tokens
   - Organize tokens logically

## Next Steps

- Read [FIGMA_INTEGRATION.md](./FIGMA_INTEGRATION.md) for detailed documentation
- Review `docs/figma-components.md` for component mappings
- Check `styles/design-tokens.ts` for all extracted tokens

## Need Help?

- Check the [Figma API docs](https://www.figma.com/developers/api)
- Review the sync script: `scripts/figma-sync.ts`
- See example usage in existing components


