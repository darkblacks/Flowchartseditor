import React from 'react';
import * as Icons from 'lucide-react';
import { cn } from '../../lib/utils';

interface ActionButtonsProps {
  width?: string;
  height?: string;
  buttonColor?: string;
  buttonTextColor?: string;
  buttonOpacity?: number;
  onToggleFilters?: () => void;
  onToggleKPIs?: () => void;
  onFocusMode?: () => void;
  onReload?: () => void;
  filtersHidden?: boolean;
  kpisHidden?: boolean;
}

const hexToRgba = (hex: string, opacity: number) => {
  let r = 0, g = 0, b = 0;
  if (hex.length === 4) {
    r = parseInt(hex[1] + hex[1], 16);
    g = parseInt(hex[2] + hex[2], 16);
    b = parseInt(hex[3] + hex[3], 16);
  } else if (hex.length === 7) {
    r = parseInt(hex.slice(1, 3), 16);
    g = parseInt(hex.slice(3, 5), 16);
    b = parseInt(hex.slice(5, 7), 16);
  }
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

export const ActionButtonsBlock: React.FC<ActionButtonsProps> = ({ 
  width = 'auto', 
  height = 'auto',
  buttonColor = '#ffffff',
  buttonTextColor = '#ffffff',
  buttonOpacity = 0.1,
  onToggleFilters,
  onToggleKPIs,
  onFocusMode,
  onReload,
  filtersHidden = false,
  kpisHidden = false
}) => {
  const buttons = [
    { label: filtersHidden ? 'Mostrar filtros' : 'Ocultar filtros', action: onToggleFilters },
    { label: kpisHidden ? 'Mostrar KPIs' : 'Ocultar KPIs', action: onToggleKPIs },
    { label: 'Modo foco', action: onFocusMode, className: "hidden md:block" },
    { label: 'Recarregar', action: onReload },
  ];

  const bgColor = buttonColor.startsWith('#') ? hexToRgba(buttonColor, buttonOpacity) : buttonColor;

  return (
    <div 
      className="flex flex-wrap gap-2 justify-end overflow-hidden"
      style={{ width, height }}
    >
      {buttons.map((btn: any, i) => (
        <button 
          key={i}
          onClick={btn.action}
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          disabled={!btn.action}
          className={cn(
            "px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-wider border transition-all whitespace-nowrap",
            btn.action ? "hover:scale-105 active:scale-95 cursor-pointer" : "opacity-40 cursor-not-allowed",
            btn.className
          )}
          style={{ 
            backgroundColor: bgColor,
            color: buttonTextColor,
            borderColor: buttonTextColor
          }}
        >
          {btn.label}
        </button>
      ))}
    </div>
  );
};
