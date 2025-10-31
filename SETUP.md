# Scan Food App - Foundation Setup

This is an Expo app foundation with **React Native Reanimated** and **React Native Skia** pre-configured and ready to use.

## What's Included

- **Expo 52+** - Modern React Native framework with easy deployment
- **React Native Reanimated** - High-performance animations and gesture handling
- **React Native Skia** - Hardware-accelerated 2D graphics library
- **TypeScript** - Full type safety support
- **Example Components** - Ready-to-use components and hooks

## Project Structure

```
app/
├── index.tsx                 # Main home screen with tab navigation
├── reanimated-example.tsx    # Reanimated animation examples
├── skia-example.tsx          # Skia drawing examples
├── components/
│   ├── AnimatedButton.tsx    # Reusable animated button
│   └── SkiaGradient.tsx      # Skia gradient component
├── hooks/
│   └── useAnimation.ts       # Custom animation hooks
└── constants/
    └── theme.ts             # Centralized theme configuration

babel.config.js              # Babel configuration with Reanimated plugin
```

## Getting Started

### 1. Install Dependencies

Dependencies are already installed. If you need to reinstall:

```bash
npm install
```

### 2. Run the App

**Development mode:**
```bash
npm run web      # Web
npm run ios      # iOS
npm run android  # Android
```

**Build for production:**
```bash
npm run build    # Web build
```

## Key Files Explained

### `babel.config.js`
Configured to use the Reanimated Babel plugin for proper compilation of animated components.

### `app/index.tsx`
Main home screen with tabbed interface showcasing:
- Home information
- Reanimated animation example
- Skia drawing example

### `app/hooks/useAnimation.ts`
Custom React hooks for common animation patterns:
- `useScaleAnimation()` - Scale animations with spring or timing
- `useOpacityAnimation()` - Opacity fading
- `useTranslationAnimation()` - Moving elements around the screen

### `app/components/AnimatedButton.tsx`
A production-ready button component featuring:
- Spring animations on press
- Customizable variants (primary, secondary, danger)
- Multiple size options
- Disabled state support

### `app/constants/theme.ts`
Centralized design system with:
- Color palette
- Spacing scale
- Border radius values
- Typography styles
- Animation durations

## Reanimated Quick Start

```typescript
import Animated, { useSharedValue, withSpring } from 'react-native-reanimated';

export function MyComponent() {
  const scale = useSharedValue(1);

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      {/* Content */}
    </Animated.View>
  );
}
```

## Skia Quick Start

```typescript
import { Canvas, Circle, Rect } from '@react-native-skia/web';

export function MyDrawing() {
  return (
    <Canvas style={{ width: 300, height: 300 }}>
      <Circle cx={100} cy={100} r={50} color="#6366F1" />
      <Rect x={150} y={50} width={100} height={100} color="#EC4899" />
    </Canvas>
  );
}
```

## Resources

### React Native Reanimated
- [Official Documentation](https://docs.swmansion.com/react-native-reanimated/)
- [GitHub Repository](https://github.com/software-mansion/react-native-reanimated)
- [Animation Examples](https://docs.swmansion.com/react-native-reanimated/docs/fundamentals/getting-started)

### React Native Skia
- [Official Documentation](https://shopify.github.io/react-native-skia/)
- [GitHub Repository](https://github.com/shopify/react-native-skia)
- [API Reference](https://shopify.github.io/react-native-skia/docs/)

### Expo
- [Official Documentation](https://docs.expo.dev/)
- [Expo Router](https://docs.expo.dev/routing/introduction/)
- [Publishing Your App](https://docs.expo.dev/build/introduction/)

## Next Steps

1. **Customize the theme** in `app/constants/theme.ts` to match your branding
2. **Create new screens** using Expo Router in the `app/` directory
3. **Build custom animated components** using the hooks and patterns provided
4. **Add your app logic** and replace example screens with your features

## Development Tips

- Use Reanimated for smooth animations and gesture interactions
- Use Skia for complex graphics, charts, and visual effects
- Refer to the example components for patterns and best practices
- Keep animations performant by avoiding JavaScript operations in animation loops
- Test on real devices for best animation performance

## Troubleshooting

### Metro bundler not recognizing changes
```bash
npm start -- --reset-cache
```

### Build issues with Reanimated
Make sure `babel.config.js` includes the Reanimated plugin:
```javascript
plugins: ['react-native-reanimated/plugin']
```

### Skia not rendering
Ensure you're using the correct Canvas component from `@react-native-skia/web` for web or the main export for native.

## License

This foundation is ready for your project!
