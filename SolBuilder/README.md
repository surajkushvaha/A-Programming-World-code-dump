# SolBuilder

A modern, production-ready Angular application built with Tauri for cross-platform desktop development.

## 🚀 Features

- **Modern UI/UX**: Clean, responsive design with Material Design principles
- **Cross-Platform**: Built with Tauri for Windows, macOS, and Linux support
- **Production Ready**: Optimized builds, linting, and code quality tools
- **Standardized Design System**: Consistent SCSS variables, colors, and spacing
- **Accessibility**: WCAG compliant with proper ARIA labels and keyboard navigation

## 🛠️ Development Setup

### Prerequisites

- Node.js 18+ and npm/bun
- Rust (for Tauri development)
- Angular CLI

### Installation

```bash
# Install dependencies
npm install
# or
bun install

# Install Tauri dependencies
npm run tauri install
```

### Development Commands

```bash
# Start development server
npm start

# Build for development
npm run build

# Build for production
npm run build:prod

# Lint code
npm run lint

# Format code
npm run format

# Run tests
npm test

# Run e2e tests
npm run e2e
```

## 🎨 Design System

### SCSS Variables

The project uses a comprehensive design system with standardized variables:

- **Colors**: Primary, secondary, accent, and semantic color palettes
- **Spacing**: Consistent spacing scale (4px, 8px, 16px, 24px, 32px, 48px, 64px)
- **Typography**: Font families, sizes, weights, and line heights
- **Layout**: Component dimensions, border radius, and z-index scale
- **Transitions**: Standardized animation durations and easing functions

### CSS Custom Properties

All SCSS variables are also available as CSS custom properties for runtime theming:

```scss
// Use SCSS variables
background-color: $color-primary;

// Use CSS custom properties
background-color: var(--color-primary);
```

### Mixins

Reusable SCSS mixins for common patterns:

```scss
@include glass-effect();           // Glass morphism effect
@include focus-ring();             // Accessible focus outline
@include hover-lift();             // Hover lift animation
@include responsive(md);           // Responsive breakpoints
```

## 🏗️ Production Build

### Build Configurations

- **Development**: Unoptimized with source maps
- **Staging**: Optimized with source maps for debugging
- **Production**: Fully optimized, minified, and tree-shaken

### Build Optimization

- Tree shaking and dead code elimination
- CSS and JavaScript minification
- Asset optimization and compression
- Bundle analysis with webpack-bundle-analyzer

### Performance Budgets

- Initial bundle: 2MB warning, 5MB error
- Component styles: 6kB warning, 10kB error

## 📋 Code Quality

### ESLint Configuration

- Angular-specific rules and best practices
- TypeScript strict mode enforcement
- Accessibility guidelines
- Consistent code style

### Prettier Configuration

- Consistent code formatting
- Angular template support
- SCSS formatting rules

### Pre-commit Hooks

- Automatic code formatting
- Linting on staged files
- Git hooks with Husky

## 🧪 Testing

### Unit Tests

- Karma test runner
- Jasmine testing framework
- Component and service testing
- Code coverage reporting

### E2E Tests

- Protractor for end-to-end testing
- Cross-browser compatibility
- User workflow validation

## 🌐 Environment Configuration

### Development

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  enableDebug: true
};
```

### Production

```typescript
// src/environments/environment.prod.ts
export const environment = {
  production: true,
  apiUrl: 'https://api.solbuilder.com/api',
  enableDebug: false
};
```

## 📱 Tauri Integration

### Desktop Features

- Native system integration
- Cross-platform compatibility
- Optimized bundle sizes
- Secure permissions system

### Build Commands

```bash
# Build for current platform
npm run tauri build

# Build for specific platform
npm run tauri build -- --target x86_64-pc-windows-msvc
```

## 🚀 Deployment

### Production Checklist

- [ ] Environment variables configured
- [ ] Build optimization enabled
- [ ] Code quality checks passed
- [ ] Tests passing
- [ ] Bundle size within budgets
- [ ] Accessibility audit completed
- [ ] Performance testing completed

### Build Commands

```bash
# Production build
npm run build:prod

# Bundle analysis
npm run build:analyze

# Staging build
npm run build:staging
```

## 📚 Additional Resources

- [Angular Documentation](https://angular.dev/)
- [Tauri Documentation](https://tauri.app/)
- [Material Design Guidelines](https://material.io/design)
- [WCAG Accessibility Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

## 🤝 Contributing

1. Follow the established code style
2. Write tests for new features
3. Ensure accessibility compliance
4. Update documentation as needed
5. Run linting and formatting before committing

## 📄 License

This project is licensed under the MIT License.
