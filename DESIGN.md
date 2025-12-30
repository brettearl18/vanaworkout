# Vana Workout App - Design System

## Design Philosophy

Inspired by Apple's Human Interface Guidelines and modern fitness apps, this design system emphasizes:
- **Clarity**: Clean, uncluttered interfaces that prioritize content
- **Depth**: Subtle shadows, gradients, and layering create visual hierarchy
- **Delight**: Smooth animations and thoughtful micro-interactions
- **Accessibility**: High contrast, readable typography, and touch-friendly targets

---

## Color Palette

### Primary Colors

```css
/* Primary Purple - Main brand color */
--purple-50: #f5f3ff
--purple-100: #ede9fe
--purple-200: #ddd6fe
--purple-300: #c4b5fd
--purple-400: #a78bfa
--purple-500: #8b5cf6  /* Primary */
--purple-600: #7c3aed
--purple-700: #6d28d9
--purple-800: #5b21b6
--purple-900: #4c1d95

/* Accent Colors */
--accent-blue: #3b82f6
--accent-green: #10b981
--accent-orange: #f59e0b
--accent-red: #ef4444
--accent-pink: #ec4899
```

### Gradients

```css
/* Primary Gradient - Purple to Pink */
--gradient-primary: linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)

/* Hero Gradient - Dark Purple */
--gradient-hero: linear-gradient(135deg, #4c1d95 0%, #6d28d9 50%, #8b5cf6 100%)

/* Card Gradient - Subtle */
--gradient-card: linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(236, 72, 153, 0.1) 100%)

/* Success Gradient */
--gradient-success: linear-gradient(135deg, #10b981 0%, #059669 100%)

/* Energy Gradient - For calories/workouts */
--gradient-energy: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)

/* Background Gradients */
--gradient-bg-light: linear-gradient(180deg, #fafafa 0%, #ffffff 100%)
--gradient-bg-dark: linear-gradient(180deg, #1a1a1a 0%, #2d2d2d 100%)
```

### Neutral Colors

```css
--gray-50: #fafafa
--gray-100: #f5f5f5
--gray-200: #e5e5e5
--gray-300: #d4d4d4
--gray-400: #a3a3a3
--gray-500: #737373
--gray-600: #525252
--gray-700: #404040
--gray-800: #262626
--gray-900: #171717
```

### Semantic Colors

```css
--success: #10b981
--warning: #f59e0b
--error: #ef4444
--info: #3b82f6
```

---

## Typography

### Font Families

```css
/* Primary Font - SF Pro (Apple's system font) */
font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 
             'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;

/* Monospace - For numbers/metrics */
font-family: 'SF Mono', 'Monaco', 'Menlo', 'Courier New', monospace;
```

### Type Scale

```css
/* Display - Hero titles */
--text-display: 3.5rem (56px) / 1.1 / 700

/* H1 - Page titles */
--text-h1: 2.5rem (40px) / 1.2 / 700

/* H2 - Section titles */
--text-h2: 2rem (32px) / 1.3 / 600

/* H3 - Card titles */
--text-h3: 1.5rem (24px) / 1.4 / 600

/* H4 - Subsection titles */
--text-h4: 1.25rem (20px) / 1.4 / 600

/* Body Large */
--text-body-lg: 1.125rem (18px) / 1.6 / 400

/* Body - Default */
--text-body: 1rem (16px) / 1.6 / 400

/* Body Small */
--text-body-sm: 0.875rem (14px) / 1.5 / 400

/* Caption */
--text-caption: 0.75rem (12px) / 1.4 / 400

/* Label - Form labels, buttons */
--text-label: 0.875rem (14px) / 1.4 / 500
```

### Typography Styles

```css
/* Hero Text - Large, bold, with gradient */
.hero-text {
  font-size: var(--text-display);
  font-weight: 700;
  background: var(--gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* Metric Numbers - Large, monospace */
.metric-number {
  font-family: 'SF Mono', monospace;
  font-size: 2rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}
```

---

## Spacing System

```css
--space-1: 0.25rem (4px)
--space-2: 0.5rem (8px)
--space-3: 0.75rem (12px)
--space-4: 1rem (16px)
--space-5: 1.25rem (20px)
--space-6: 1.5rem (24px)
--space-8: 2rem (32px)
--space-10: 2.5rem (40px)
--space-12: 3rem (48px)
--space-16: 4rem (64px)
--space-20: 5rem (80px)
--space-24: 6rem (96px)
```

---

## Component Styles

### Cards

#### Standard Card
```css
.card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
```

#### Hero Card (Workout/Meal)
```css
.hero-card {
  position: relative;
  border-radius: 20px;
  overflow: hidden;
  min-height: 200px;
  background: var(--gradient-hero);
}

.hero-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.6) 100%);
  z-index: 1;
}

.hero-card-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.8;
}

.hero-card-content {
  position: relative;
  z-index: 2;
  padding: 1.5rem;
  color: white;
}
```

#### Gradient Card
```css
.gradient-card {
  background: var(--gradient-card);
  border-radius: 16px;
  padding: 1.5rem;
  border: 1px solid rgba(139, 92, 246, 0.2);
}
```

### Buttons

#### Primary Button
```css
.btn-primary {
  background: var(--gradient-primary);
  color: white;
  border: none;
  border-radius: 12px;
  padding: 0.875rem 1.5rem;
  font-weight: 600;
  font-size: var(--text-label);
  box-shadow: 0 4px 12px rgba(139, 92, 246, 0.4);
  transition: transform 0.2s, box-shadow 0.2s;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(139, 92, 246, 0.5);
}

.btn-primary:active {
  transform: translateY(0);
}
```

#### Secondary Button
```css
.btn-secondary {
  background: white;
  color: var(--purple-600);
  border: 2px solid var(--purple-200);
  border-radius: 12px;
  padding: 0.875rem 1.5rem;
  font-weight: 600;
}
```

#### Ghost Button
```css
.btn-ghost {
  background: transparent;
  color: var(--purple-600);
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  transition: background 0.2s;
}

.btn-ghost:hover {
  background: var(--purple-50);
}
```

### Inputs

```css
.input {
  background: white;
  border: 2px solid var(--gray-200);
  border-radius: 12px;
  padding: 0.875rem 1rem;
  font-size: var(--text-body);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.input:focus {
  outline: none;
  border-color: var(--purple-500);
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
}
```

---

## Layout Patterns

### Container

```css
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

@media (min-width: 640px) {
  .container {
    padding: 0 1.5rem;
  }
}

@media (min-width: 1024px) {
  .container {
    padding: 0 2rem;
  }
}
```

### Grid System

```css
.grid {
  display: grid;
  gap: 1.5rem;
}

.grid-2 {
  grid-template-columns: repeat(2, 1fr);
}

.grid-3 {
  grid-template-columns: repeat(3, 1fr);
}

.grid-4 {
  grid-template-columns: repeat(4, 1fr);
}

@media (max-width: 768px) {
  .grid-2, .grid-3, .grid-4 {
    grid-template-columns: 1fr;
  }
}
```

### Section Spacing

```css
.section {
  padding: 3rem 0;
}

.section-sm {
  padding: 2rem 0;
}

.section-lg {
  padding: 4rem 0;
}
```

---

## Hero Images & Media

### Hero Image Guidelines

1. **Workout Hero Images**
   - Aspect ratio: 16:9 or 4:3
   - Minimum resolution: 1200x800px
   - Subject: Person performing the workout
   - Style: Bright, energetic, high contrast
   - Overlay: Dark gradient from bottom (60% opacity)

2. **Meal Hero Images**
   - Aspect ratio: 1:1 or 4:3
   - Minimum resolution: 800x800px
   - Style: Food photography, well-lit
   - Overlay: Subtle dark gradient if needed

3. **Exercise Images**
   - Aspect ratio: 1:1
   - Minimum resolution: 400x400px
   - Style: Clear demonstration of exercise form

### Image Treatment

```css
.hero-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.hero-image-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    transparent 0%,
    rgba(0, 0, 0, 0.3) 50%,
    rgba(0, 0, 0, 0.7) 100%
  );
}
```

---

## Progress Indicators

### Circular Progress

```css
.progress-circle {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: conic-gradient(
    var(--purple-500) 0deg,
    var(--purple-500) var(--progress),
    var(--gray-200) var(--progress),
    var(--gray-200) 360deg
  );
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.progress-circle::before {
  content: '';
  position: absolute;
  inset: 8px;
  background: white;
  border-radius: 50%;
}
```

### Linear Progress Bar

```css
.progress-bar {
  height: 8px;
  background: var(--gray-200);
  border-radius: 4px;
  overflow: hidden;
}

.progress-bar-fill {
  height: 100%;
  background: var(--gradient-primary);
  border-radius: 4px;
  transition: width 0.3s ease;
}
```

---

## Calendar Component

```css
.calendar {
  display: flex;
  gap: 0.5rem;
  overflow-x: auto;
  padding: 1rem 0;
  scrollbar-width: none;
}

.calendar-day {
  min-width: 60px;
  padding: 0.75rem;
  text-align: center;
  border-radius: 12px;
  background: white;
  border: 2px solid var(--gray-200);
  transition: all 0.2s;
}

.calendar-day.active {
  background: var(--gradient-primary);
  color: white;
  border-color: var(--purple-500);
  box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
}

.calendar-day-name {
  font-size: var(--text-caption);
  font-weight: 600;
  text-transform: uppercase;
  opacity: 0.7;
}

.calendar-day-number {
  font-size: var(--text-body);
  font-weight: 700;
  margin-top: 0.25rem;
}
```

---

## Workout Session Card

```css
.workout-card {
  position: relative;
  border-radius: 20px;
  overflow: hidden;
  background: var(--gradient-hero);
  min-height: 180px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  color: white;
}

.workout-card-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.7;
}

.workout-card-content {
  position: relative;
  z-index: 2;
  padding: 1.5rem;
}

.workout-card-title {
  font-size: var(--text-h3);
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.workout-card-meta {
  display: flex;
  gap: 1rem;
  font-size: var(--text-body-sm);
  opacity: 0.9;
}
```

---

## Meal Plan Card

```css
.meal-card {
  border-radius: 16px;
  overflow: hidden;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s;
}

.meal-card:hover {
  transform: translateY(-4px);
}

.meal-card-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.meal-card-content {
  padding: 1.25rem;
}

.meal-card-title {
  font-size: var(--text-h4);
  font-weight: 600;
  margin-bottom: 0.75rem;
}

.meal-card-nutrition {
  display: flex;
  gap: 1rem;
  margin-top: 0.75rem;
}

.nutrition-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: var(--text-body-sm);
}

.nutrition-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.nutrition-dot.protein {
  background: var(--accent-blue);
}

.nutrition-dot.fat {
  background: var(--accent-orange);
}

.nutrition-dot.carbs {
  background: var(--accent-green);
}
```

---

## Stats & Metrics Cards

```css
.stat-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stat-value {
  font-size: 2.5rem;
  font-weight: 700;
  font-family: 'SF Mono', monospace;
  background: var(--gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 0.5rem;
}

.stat-label {
  font-size: var(--text-body-sm);
  color: var(--gray-600);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
```

---

## Active Workout Timer

```css
.workout-timer {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  background: var(--gradient-hero);
  color: white;
  position: relative;
  overflow: hidden;
}

.workout-timer::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at center, transparent 0%, rgba(0,0,0,0.3) 100%);
}

.timer-display {
  font-size: 4rem;
  font-weight: 700;
  font-family: 'SF Mono', monospace;
  z-index: 1;
  margin-bottom: 1rem;
}

.exercise-name {
  font-size: var(--text-h2);
  font-weight: 600;
  z-index: 1;
  text-align: center;
}

.exercise-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.3;
}
```

---

## Navigation

### Bottom Navigation

```css
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  border-top: 1px solid var(--gray-200);
  padding: 0.75rem 0;
  display: flex;
  justify-content: space-around;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.05);
  z-index: 100;
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem;
  color: var(--gray-500);
  transition: color 0.2s;
}

.nav-item.active {
  color: var(--purple-600);
}

.nav-icon {
  width: 24px;
  height: 24px;
}

.nav-label {
  font-size: var(--text-caption);
  font-weight: 500;
}
```

### Top Navigation

```css
.top-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  background: white;
  border-bottom: 1px solid var(--gray-200);
}

.nav-title {
  font-size: var(--text-h3);
  font-weight: 700;
}

.nav-actions {
  display: flex;
  gap: 1rem;
  align-items: center;
}
```

---

## Forms & Settings

### Slider

```css
.slider {
  -webkit-appearance: none;
  width: 100%;
  height: 8px;
  border-radius: 4px;
  background: var(--gray-200);
  outline: none;
}

.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--gradient-primary);
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(139, 92, 246, 0.4);
}

.slider::-moz-range-thumb {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--gradient-primary);
  cursor: pointer;
  border: none;
  box-shadow: 0 2px 8px rgba(139, 92, 246, 0.4);
}
```

### Toggle Switch

```css
.toggle {
  position: relative;
  width: 52px;
  height: 32px;
  background: var(--gray-300);
  border-radius: 16px;
  transition: background 0.3s;
  cursor: pointer;
}

.toggle.active {
  background: var(--gradient-primary);
}

.toggle-thumb {
  position: absolute;
  top: 4px;
  left: 4px;
  width: 24px;
  height: 24px;
  background: white;
  border-radius: 50%;
  transition: transform 0.3s;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.toggle.active .toggle-thumb {
  transform: translateX(20px);
}
```

---

## Animations & Transitions

### Fade In

```css
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-in {
  animation: fadeIn 0.3s ease-out;
}
```

### Slide In

```css
@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
```

### Pulse (for active states)

```css
@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.pulse {
  animation: pulse 2s ease-in-out infinite;
}
```

### Standard Transitions

```css
/* Standard transition for interactive elements */
.transition {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Smooth transition for colors */
.transition-colors {
  transition: color 0.2s, background-color 0.2s, border-color 0.2s;
}

/* Transform transition */
.transition-transform {
  transition: transform 0.2s;
}
```

---

## Shadows & Elevation

```css
--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05)
--shadow: 0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)
--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06)
--shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)
--shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04)

/* Colored shadows for primary elements */
--shadow-purple: 0 4px 12px rgba(139, 92, 246, 0.3)
--shadow-purple-lg: 0 10px 25px rgba(139, 92, 246, 0.4)
```

---

## Responsive Breakpoints

```css
/* Mobile First Approach */
--breakpoint-sm: 640px   /* Small tablets */
--breakpoint-md: 768px   /* Tablets */
--breakpoint-lg: 1024px  /* Laptops */
--breakpoint-xl: 1280px  /* Desktops */
--breakpoint-2xl: 1536px /* Large desktops */
```

---

## Dark Mode Support (Future)

```css
@media (prefers-color-scheme: dark) {
  :root {
    --bg-primary: var(--gray-900);
    --bg-secondary: var(--gray-800);
    --text-primary: var(--gray-50);
    --text-secondary: var(--gray-400);
  }
}
```

---

## Implementation Priority

### Phase 1: Foundation
1. ✅ Update color palette with gradients
2. ✅ Implement hero image components
3. ✅ Update card styles with gradients
4. ✅ Add shadow system
5. ✅ Update typography scale

    ### Phase 2: Components
    1. ✅ Redesign workout cards with hero images
    2. ✅ Update buttons with gradients
    3. ✅ Create progress indicators
    4. ✅ Redesign calendar component
    5. ✅ Update form inputs

### Phase 3: Pages
1. ✅ Client home page redesign
2. ✅ Workout session page with timer
3. ✅ Progress page with charts
4. ✅ Program detail pages
5. ✅ Admin dashboard

### Phase 4: Polish
1. ✅ Add animations
2. ✅ Micro-interactions
3. ✅ Loading states
4. ✅ Error states
5. ✅ Empty states

---

## Design Resources

### Image Requirements

**Workout Hero Images:**
- Format: JPG or WebP
- Dimensions: 1200x800px minimum
- Style: High-quality fitness photography
- Subjects: Diverse, inclusive representation
- License: Stock photos or custom photography

**Exercise Images:**
- Format: PNG with transparent background or JPG
- Dimensions: 400x400px minimum
- Style: Clear exercise demonstrations
- Can use illustrations or photos

**Meal Images:**
- Format: JPG or WebP
- Dimensions: 800x800px minimum
- Style: Professional food photography
- Bright, appetizing presentation

### Icon Library
- **Recommended**: Lucide Icons (already in use)
- **Alternative**: Heroicons, Phosphor Icons
- **Style**: Outlined for most, filled for active states

---

## Accessibility Guidelines

1. **Color Contrast**: Minimum 4.5:1 for text
2. **Touch Targets**: Minimum 44x44px
3. **Focus States**: Clear, visible focus indicators
4. **Screen Readers**: Proper ARIA labels
5. **Font Sizing**: Respect user's font size preferences

---

## Notes

- All gradients should have fallback solid colors for older browsers
- Use CSS custom properties for easy theming
- Maintain consistency with Apple's design language
- Test on real devices for touch interactions
- Optimize images for web (WebP format preferred)
- Consider lazy loading for hero images


