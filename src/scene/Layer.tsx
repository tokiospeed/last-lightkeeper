import type { CSSProperties, ReactNode } from 'react';

export function Layer({
  depth,
  children,
  className = '',
}: {
  depth: number;
  children: ReactNode;
  className?: string;
}) {
  const style = { '--d': depth } as CSSProperties;
  return (
    <div className={`layer ${className}`} style={style}>
      {children}
    </div>
  );
}
