import type { KeyboardEvent, ReactNode } from 'react';

export function Hit({
  id,
  label,
  pressed,
  onClick,
  children,
}: {
  id: string;
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  const onKey = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick();
    }
  };
  return (
    <g
      className="hit"
      data-hit={id}
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={pressed}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      onKeyDown={onKey}
    >
      {children}
    </g>
  );
}
