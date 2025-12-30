# Clear Chrome Cache - Quick Guide

## Method 1: DevTools (Fastest)

1. **Open Chrome DevTools** (Press `F12` or `Cmd+Option+I` on Mac)
2. **Right-click the refresh button** (while DevTools is open)
3. Select **"Empty Cache and Hard Reload"**

## Method 2: Application Tab

1. Open DevTools (`F12`)
2. Go to **"Application"** tab
3. In left sidebar:
   - Click **"Service Workers"** → Click **"Unregister"** for any listed
   - Click **"Storage"** → Click **"Clear site data"**
   - Check all boxes → Click **"Clear site data"**
4. **Hard refresh**: `Cmd+Shift+R` (Mac) or `Ctrl+Shift+R` (Windows)

## Method 3: Console Command

1. Open DevTools Console (`F12`)
2. Paste this and press Enter:
   ```javascript
   caches.keys().then(keys => keys.forEach(key => caches.delete(key))).then(() => location.reload(true))
   ```

## Method 4: Chrome Settings

1. Go to `chrome://settings/clearBrowserData`
2. Select **"Cached images and files"**
3. Time range: **"All time"**
4. Click **"Clear data"**

## After Clearing

- Close and reopen Chrome
- Visit `localhost:3000` again
- You should see the updated design!


