import * as TabsPrimitive from '@radix-ui/react-tabs';

export function Tabs({ className = '', ...props }) {
  return <TabsPrimitive.Root className={`pk-tabs ${className}`.trim()} {...props} />;
}

export function TabsList({ className = '', ...props }) {
  return <TabsPrimitive.List className={`pk-tabs-list ${className}`.trim()} {...props} />;
}

export function TabsTrigger({ className = '', ...props }) {
  return <TabsPrimitive.Trigger className={`pk-tabs-trigger ${className}`.trim()} {...props} />;
}

export function TabsContent({ className = '', ...props }) {
  return <TabsPrimitive.Content className={`pk-tabs-content ${className}`.trim()} {...props} />;
}
