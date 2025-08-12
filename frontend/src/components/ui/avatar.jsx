import * as React from "react"
import * as AvatarPrimitive from "@radix-ui/react-avatar"

import { cn } from "@/lib/utils"

// CSS styles for the avatar component
const avatarStyles = `
  .avatar-root {
    position: relative;
    display: flex;
    height: 2.5rem;
    width: 2.5rem;
    flex-shrink: 0;
    overflow: hidden;
    border-radius: 50%;
    transition: all 0.2s ease-in-out;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    border: 2px solid transparent;
  }

  .avatar-root:hover {
    transform: scale(1.05);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    border-color: hsl(var(--primary));
  }

  .avatar-root:focus {
    outline: 2px solid hsl(var(--ring));
    outline-offset: 2px;
  }

  .avatar-image {
    aspect-ratio: 1;
    height: 100%;
    width: 100%;
    object-fit: cover;
    transition: filter 0.2s ease-in-out;
  }

  .avatar-image:hover {
    filter: brightness(1.1);
  }

  .avatar-fallback {
    display: flex;
    height: 100%;
    width: 100%;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: linear-gradient(135deg, hsl(var(--muted)), hsl(var(--muted-foreground)));
    color: hsl(var(--muted-foreground));
    font-weight: 600;
    font-size: 0.875rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    transition: all 0.2s ease-in-out;
  }

  .avatar-fallback:hover {
    background: linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary-foreground)));
    color: hsl(var(--primary-foreground));
  }

  /* Size variants */
  .avatar-sm {
    height: 2rem;
    width: 2rem;
  }

  .avatar-sm .avatar-fallback {
    font-size: 0.75rem;
  }

  .avatar-lg {
    height: 3rem;
    width: 3rem;
  }

  .avatar-lg .avatar-fallback {
    font-size: 1rem;
  }

  .avatar-xl {
    height: 4rem;
    width: 4rem;
  }

  .avatar-xl .avatar-fallback {
    font-size: 1.25rem;
  }

  /* Status indicators */
  .avatar-status {
    position: absolute;
    bottom: 0;
    right: 0;
    width: 0.75rem;
    height: 0.75rem;
    border-radius: 50%;
    border: 2px solid hsl(var(--background));
    transition: all 0.2s ease-in-out;
  }

  .avatar-status.online {
    background-color: hsl(142, 76%, 36%);
  }

  .avatar-status.offline {
    background-color: hsl(var(--muted-foreground));
  }

  .avatar-status.away {
    background-color: hsl(38, 92%, 50%);
  }

  .avatar-status.busy {
    background-color: hsl(var(--destructive));
  }

  /* Loading animation */
  .avatar-loading {
    animation: avatar-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }

  @keyframes avatar-pulse {
    0%, 100% {
      opacity: 1;
    }
    50% {
      opacity: 0.5;
    }
  }

  /* Group avatars */
  .avatar-group {
    display: flex;
    align-items: center;
  }

  .avatar-group .avatar-root {
    margin-left: -0.5rem;
    border: 2px solid hsl(var(--background));
  }

  .avatar-group .avatar-root:first-child {
    margin-left: 0;
  }

  .avatar-group .avatar-root:hover {
    z-index: 10;
    transform: scale(1.1);
  }

  /* Dark mode adjustments */
  @media (prefers-color-scheme: dark) {
    .avatar-root {
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    }
    
    .avatar-root:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
    }
  }
`;

// Inject styles into the document
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = avatarStyles;
  if (!document.head.querySelector('#avatar-styles')) {
    styleElement.id = 'avatar-styles';
    document.head.appendChild(styleElement);
  }
}

const Avatar = React.forwardRef(({ className, size = "default", status, loading, ...props }, ref) => {
  const sizeClasses = {
    sm: "avatar-sm",
    default: "",
    lg: "avatar-lg",
    xl: "avatar-xl"
  };

  const statusClasses = {
    online: "online",
    offline: "offline",
    away: "away",
    busy: "busy"
  };

  return (
    <AvatarPrimitive.Root
      ref={ref}
      className={cn(
        "avatar-root",
        sizeClasses[size],
        loading && "avatar-loading",
        className
      )}
      {...props}
    >
      {status && (
        <div className={cn("avatar-status", statusClasses[status])} />
      )}
    </AvatarPrimitive.Root>
  );
});
Avatar.displayName = AvatarPrimitive.Root.displayName;

const AvatarImage = React.forwardRef(({ className, ...props }, ref) => (
  <AvatarPrimitive.Image
    ref={ref}
    className={cn("avatar-image", className)}
    {...props}
  />
));
AvatarImage.displayName = AvatarPrimitive.Image.displayName;

const AvatarFallback = React.forwardRef(({ className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn("avatar-fallback", className)}
    {...props}
  />
));
AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName;

// Avatar Group component
const AvatarGroup = React.forwardRef(({ className, children, max = 5, ...props }, ref) => {
  const avatars = React.Children.toArray(children);
  const visibleAvatars = avatars.slice(0, max);
  const hiddenCount = avatars.length - max;

  return (
    <div ref={ref} className={cn("avatar-group", className)} {...props}>
      {visibleAvatars}
      {hiddenCount > 0 && (
        <Avatar className="avatar-root">
          <AvatarFallback className="avatar-fallback">
            +{hiddenCount}
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
});
AvatarGroup.displayName = "AvatarGroup";

export { Avatar, AvatarImage, AvatarFallback, AvatarGroup } 