import React from 'react';
import { Avatar, AvatarImage, AvatarFallback, AvatarGroup } from './avatar';

const AvatarDemo = () => {
  const users = [
    { name: "John Doe", email: "john@example.com", status: "online", image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face" },
    { name: "Jane Smith", email: "jane@example.com", status: "away", image: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face" },
    { name: "Mike Johnson", email: "mike@example.com", status: "busy", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face" },
    { name: "Sarah Wilson", email: "sarah@example.com", status: "offline", image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face" },
    { name: "David Brown", email: "david@example.com", status: "online", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face" },
    { name: "Lisa Davis", email: "lisa@example.com", status: "away", image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face" },
    { name: "Tom Miller", email: "tom@example.com", status: "online", image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face" },
  ];

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="p-8 space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-4">Enhanced Avatar Component</h1>
        <p className="text-muted-foreground">A modern, accessible avatar component with status indicators and group support</p>
      </div>

      {/* Size Variants */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Size Variants</h2>
        <div className="flex items-center space-x-4">
          <div className="text-center">
            <Avatar size="sm" className="mb-2">
              <AvatarImage src={users[0].image} alt={users[0].name} />
              <AvatarFallback>{getInitials(users[0].name)}</AvatarFallback>
            </Avatar>
            <p className="text-sm text-muted-foreground">Small</p>
          </div>
          <div className="text-center">
            <Avatar size="default" className="mb-2">
              <AvatarImage src={users[1].image} alt={users[1].name} />
              <AvatarFallback>{getInitials(users[1].name)}</AvatarFallback>
            </Avatar>
            <p className="text-sm text-muted-foreground">Default</p>
          </div>
          <div className="text-center">
            <Avatar size="lg" className="mb-2">
              <AvatarImage src={users[2].image} alt={users[2].name} />
              <AvatarFallback>{getInitials(users[2].name)}</AvatarFallback>
            </Avatar>
            <p className="text-sm text-muted-foreground">Large</p>
          </div>
          <div className="text-center">
            <Avatar size="xl" className="mb-2">
              <AvatarImage src={users[3].image} alt={users[3].name} />
              <AvatarFallback>{getInitials(users[3].name)}</AvatarFallback>
            </Avatar>
            <p className="text-sm text-muted-foreground">Extra Large</p>
          </div>
        </div>
      </section>

      {/* Status Indicators */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Status Indicators</h2>
        <div className="flex items-center space-x-4">
          {users.slice(0, 4).map((user, index) => (
            <div key={index} className="text-center">
              <Avatar status={user.status} className="mb-2">
                <AvatarImage src={user.image} alt={user.name} />
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-muted-foreground capitalize">{user.status}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Loading State */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Loading State</h2>
        <div className="flex items-center space-x-4">
          <Avatar loading>
            <AvatarFallback>JD</AvatarFallback>
          </Avatar>
          <Avatar loading size="lg">
            <AvatarFallback>JS</AvatarFallback>
          </Avatar>
          <Avatar loading size="xl">
            <AvatarFallback>MJ</AvatarFallback>
          </Avatar>
        </div>
      </section>

      {/* Fallback Only */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Fallback Avatars</h2>
        <div className="flex items-center space-x-4">
          {users.slice(0, 4).map((user, index) => (
            <div key={index} className="text-center">
              <Avatar className="mb-2">
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>
              <p className="text-sm font-medium">{user.name}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Group Avatars */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Group Avatars</h2>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground mb-2">Small group (showing all)</p>
            <AvatarGroup max={5}>
              {users.slice(0, 3).map((user, index) => (
                <Avatar key={index} status={user.status}>
                  <AvatarImage src={user.image} alt={user.name} />
                  <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                </Avatar>
              ))}
            </AvatarGroup>
          </div>
          
          <div>
            <p className="text-sm text-muted-foreground mb-2">Large group (with overflow indicator)</p>
            <AvatarGroup max={4}>
              {users.map((user, index) => (
                <Avatar key={index} status={user.status}>
                  <AvatarImage src={user.image} alt={user.name} />
                  <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                </Avatar>
              ))}
            </AvatarGroup>
          </div>
        </div>
      </section>

      {/* Interactive Demo */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Interactive Demo</h2>
        <p className="text-sm text-muted-foreground">Hover over avatars to see animations and effects</p>
        <div className="flex items-center space-x-4">
          {users.slice(0, 5).map((user, index) => (
            <div key={index} className="text-center">
              <Avatar 
                status={user.status} 
                size={index % 2 === 0 ? "lg" : "default"}
                className="mb-2 cursor-pointer"
                onClick={() => alert(`Clicked on ${user.name}`)}
              >
                <AvatarImage src={user.image} alt={user.name} />
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>
              <p className="text-sm font-medium">{user.name}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Usage Examples */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Usage Examples</h2>
        <div className="bg-muted p-4 rounded-lg">
          <pre className="text-sm overflow-x-auto">
{`// Basic usage
<Avatar>
  <AvatarImage src="/path/to/image.jpg" alt="User name" />
  <AvatarFallback>UN</AvatarFallback>
</Avatar>

// With status indicator
<Avatar status="online">
  <AvatarImage src="/path/to/image.jpg" alt="User name" />
  <AvatarFallback>UN</AvatarFallback>
</Avatar>

// Different sizes
<Avatar size="sm">...</Avatar>
<Avatar size="lg">...</Avatar>
<Avatar size="xl">...</Avatar>

// Loading state
<Avatar loading>
  <AvatarFallback>UN</AvatarFallback>
</Avatar>

// Group avatars
<AvatarGroup max={5}>
  <Avatar>...</Avatar>
  <Avatar>...</Avatar>
  <Avatar>...</Avatar>
</AvatarGroup>`}
          </pre>
        </div>
      </section>
    </div>
  );
};

export default AvatarDemo; 