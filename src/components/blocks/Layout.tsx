import React from 'react';
import { BlockNode } from '../../types';
import { cn } from '../../lib/utils';

interface FilterGroupProps {
  title: string;
  children?: React.ReactNode;
  isEditor?: boolean;
  width?: string;
  height?: string;
  layout?: 'horizontal' | 'vertical' | 'grid';
  columns?: number;
  showBorder?: boolean;
  borderStyle?: 'solid' | 'dashed' | 'dotted' | 'none';
  showLabel?: boolean;
  labelStyle?: 'standard' | 'fieldset';
  padding?: string;
  gap?: string;
  borderRadius?: string;
  backgroundColor?: string;
  borderColor?: string;
}

export const FilterGroup: React.FC<FilterGroupProps> = ({ 
  title, 
  children, 
  isEditor, 
  width = '100%', 
  height = 'auto',
  layout = 'grid',
  columns = 0,
  showBorder = true,
  borderStyle = 'solid',
  showLabel = false,
  labelStyle = 'fieldset',
  padding = '20px',
  gap = '16px',
  borderRadius = '12px',
  backgroundColor = 'rgba(255,255,255,0.05)',
  borderColor = 'rgba(255,255,255,0.1)'
}) => {
  const isFieldset = showLabel && labelStyle === 'fieldset';
  
  const containerClasses = cn(
    "relative transition-all duration-300 overflow-visible",
    showBorder && borderStyle !== 'none' ? "border" : "border-transparent",
    borderStyle === 'dashed' && "border-dashed",
    borderStyle === 'dotted' && "border-dotted",
    !isFieldset && "flex flex-col"
  );

  const containerStyle = {
    width,
    height,
    padding: isFieldset ? `0 ${padding} ${padding} ${padding}` : padding,
    borderRadius,
    backgroundColor: showBorder ? backgroundColor : 'transparent',
    borderColor: showBorder ? borderColor : 'transparent',
  };

  const content = (
    <>
      {showLabel && title && labelStyle === 'standard' && (
        <h4 className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-4 px-1">
          {title}
        </h4>
      )}
      
      <div 
        className={cn(
          "w-full overflow-visible min-h-min",
          layout === 'grid' && "grid",
          layout === 'flex' && "flex flex-wrap items-end",
          layout === 'vertical' && "flex flex-col items-stretch"
        )}
        style={{ 
          gap: gap || '0px',
          gridTemplateColumns: layout === 'grid' && columns > 0 
            ? `repeat(${columns}, minmax(0, 1fr))` 
            : undefined,
          gridAutoFlow: layout === 'grid' ? 'row' : undefined
        }}
      >
        {children}
        {isEditor && React.Children.count(children) === 0 && (
          <div className="col-span-full text-[10px] text-white/20 font-bold uppercase tracking-widest p-8 border border-dashed border-white/10 rounded-xl text-center w-full bg-white/[0.02]">
            Arraste filtros ou seções para cá
          </div>
        )}
      </div>
    </>
  );

  if (isFieldset) {
    return (
      <fieldset className={containerClasses} style={containerStyle}>
        <legend className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em] px-3 ml-2">
          {title}
        </legend>
        {content}
      </fieldset>
    );
  }

  return (
    <div className={containerClasses} style={containerStyle}>
      {content}
    </div>
  );
};

export const LogoBlock: React.FC<{ url: string; height?: string; width?: string }> = ({ url, height = '40px', width = 'auto' }) => {
  return (
    <div 
      className="flex items-center justify-center p-2 bg-white rounded-xl shadow-lg border border-white/10 overflow-hidden"
      style={{ height, width }}
    >
      <img 
        src={url} 
        alt="Logo" 
        style={{ maxHeight: '100%', maxWidth: '100%' }} 
        referrerPolicy="no-referrer"
        className="object-contain"
      />
    </div>
  );
};
