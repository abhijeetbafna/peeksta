import { createContext, useContext } from 'react';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';

const TooltipContext = createContext(false);

export function TooltipProvider({ delayDuration = 200, children, ...props }) {
  return (
    <TooltipContext.Provider value={true}>
      <TooltipPrimitive.Provider delayDuration={delayDuration} {...props}>
        {children}
      </TooltipPrimitive.Provider>
    </TooltipContext.Provider>
  );
}

export function Tooltip({
  content,
  children,
  side = 'top',
  align = 'center',
  sideOffset = 6
}) {
  const hasRootProvider = useContext(TooltipContext);

  if (!content) {
    return children;
  }

  const node = (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>
        {children}
      </TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          align={align}
          sideOffset={sideOffset}
          className="pk-tooltip-content"
        >
          {content}
          <TooltipPrimitive.Arrow className="pk-tooltip-arrow" width={8} height={4} />
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );

  if (!hasRootProvider) {
    return (
      <TooltipPrimitive.Provider delayDuration={200}>
        {node}
      </TooltipPrimitive.Provider>
    );
  }

  return node;
}
