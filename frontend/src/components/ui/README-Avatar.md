# Enhanced Avatar Component

A modern, accessible avatar component built with React and Radix UI, featuring status indicators, size variants, loading states, and group support.

## Features

- ✅ **Multiple Size Variants**: Small, Default, Large, Extra Large
- ✅ **Status Indicators**: Online, Offline, Away, Busy
- ✅ **Loading States**: Animated loading indicator
- ✅ **Group Support**: Display multiple avatars with overflow handling
- ✅ **Hover Effects**: Smooth animations and visual feedback
- ✅ **Accessibility**: Built on Radix UI primitives
- ✅ **Dark Mode Support**: Automatic theme adaptation
- ✅ **Custom CSS**: Modern styling with gradients and shadows
- ✅ **TypeScript Ready**: Full type support

## Installation

The component is already included in the project. It uses the following dependencies:

```bash
npm install @radix-ui/react-avatar
```

## Basic Usage

```jsx
import { Avatar, AvatarImage, AvatarFallback } from './avatar';

// Basic avatar with image
<Avatar>
  <AvatarImage src="/path/to/image.jpg" alt="User name" />
  <AvatarFallback>UN</AvatarFallback>
</Avatar>

// Avatar with fallback only
<Avatar>
  <AvatarFallback>JD</AvatarFallback>
</Avatar>
```

## Size Variants

```jsx
// Small (32px)
<Avatar size="sm">
  <AvatarImage src="/path/to/image.jpg" alt="User name" />
  <AvatarFallback>UN</AvatarFallback>
</Avatar>

// Default (40px)
<Avatar size="default">
  <AvatarImage src="/path/to/image.jpg" alt="User name" />
  <AvatarFallback>UN</AvatarFallback>
</Avatar>

// Large (48px)
<Avatar size="lg">
  <AvatarImage src="/path/to/image.jpg" alt="User name" />
  <AvatarFallback>UN</AvatarFallback>
</Avatar>

// Extra Large (64px)
<Avatar size="xl">
  <AvatarImage src="/path/to/image.jpg" alt="User name" />
  <AvatarFallback>UN</AvatarFallback>
</Avatar>
```

## Status Indicators

```jsx
// Online status (green)
<Avatar status="online">
  <AvatarImage src="/path/to/image.jpg" alt="User name" />
  <AvatarFallback>UN</AvatarFallback>
</Avatar>

// Away status (yellow)
<Avatar status="away">
  <AvatarImage src="/path/to/image.jpg" alt="User name" />
  <AvatarFallback>UN</AvatarFallback>
</Avatar>

// Busy status (red)
<Avatar status="busy">
  <AvatarImage src="/path/to/image.jpg" alt="User name" />
  <AvatarFallback>UN</AvatarFallback>
</Avatar>

// Offline status (gray)
<Avatar status="offline">
  <AvatarImage src="/path/to/image.jpg" alt="User name" />
  <AvatarFallback>UN</AvatarFallback>
</Avatar>
```

## Loading State

```jsx
// Loading avatar with pulse animation
<Avatar loading>
  <AvatarFallback>UN</AvatarFallback>
</Avatar>

// Loading with different sizes
<Avatar loading size="lg">
  <AvatarFallback>UN</AvatarFallback>
</Avatar>
```

## Group Avatars

```jsx
import { AvatarGroup } from './avatar';

// Basic group
<AvatarGroup max={5}>
  <Avatar>
    <AvatarImage src="/user1.jpg" alt="User 1" />
    <AvatarFallback>U1</AvatarFallback>
  </Avatar>
  <Avatar>
    <AvatarImage src="/user2.jpg" alt="User 2" />
    <AvatarFallback>U2</AvatarFallback>
  </Avatar>
  <Avatar>
    <AvatarImage src="/user3.jpg" alt="User 3" />
    <AvatarFallback>U3</AvatarFallback>
  </Avatar>
</AvatarGroup>

// Group with overflow indicator
<AvatarGroup max={3}>
  {/* 5 avatars, only 3 shown + "+2" indicator */}
  {users.map((user, index) => (
    <Avatar key={index}>
      <AvatarImage src={user.image} alt={user.name} />
      <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
    </Avatar>
  ))}
</AvatarGroup>
```

## Props

### Avatar

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `size` | `"sm" \| "default" \| "lg" \| "xl"` | `"default"` | Size variant |
| `status` | `"online" \| "offline" \| "away" \| "busy"` | `undefined` | Status indicator |
| `loading` | `boolean` | `false` | Show loading animation |
| `className` | `string` | `undefined` | Additional CSS classes |

### AvatarImage

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `src` | `string` | `undefined` | Image source URL |
| `alt` | `string` | `undefined` | Alt text for accessibility |
| `className` | `string` | `undefined` | Additional CSS classes |

### AvatarFallback

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `className` | `string` | `undefined` | Additional CSS classes |

### AvatarGroup

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `max` | `number` | `5` | Maximum number of avatars to show |
| `className` | `string` | `undefined` | Additional CSS classes |

## CSS Customization

The component includes comprehensive CSS styling with the following features:

### Base Styles
- Circular design with smooth transitions
- Box shadows and hover effects
- Gradient backgrounds for fallbacks
- Responsive sizing

### Status Colors
- **Online**: Green (`hsl(142, 76%, 36%)`)
- **Away**: Yellow (`hsl(38, 92%, 50%)`)
- **Busy**: Red (`hsl(var(--destructive))`)
- **Offline**: Gray (`hsl(var(--muted-foreground))`)

### Animations
- Hover scale effect (1.05x)
- Loading pulse animation
- Smooth transitions (0.2s ease-in-out)

### Dark Mode
- Automatic theme adaptation
- Adjusted shadows and colors
- Maintained contrast ratios

## Accessibility

- Built on Radix UI primitives for full accessibility
- Proper ARIA labels and roles
- Keyboard navigation support
- Screen reader friendly
- Focus indicators

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- IE11+ with polyfills
- Mobile browsers

## Examples

See the `/avatar-demo` route for a comprehensive demonstration of all features.

## Contributing

When modifying the avatar component:

1. Maintain accessibility standards
2. Test with different screen sizes
3. Verify dark mode compatibility
4. Update this documentation
5. Add new features to the demo

## License

This component is part of the Cyber Career Guide project. 