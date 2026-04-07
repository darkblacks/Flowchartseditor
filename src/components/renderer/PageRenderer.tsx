import React from 'react';
import { PageDocument } from '../../types';
import { BLOCK_REGISTRY } from '../../registry/blockRegistry';
import { cn } from '../../lib/utils';

interface PageRendererProps {
  page: PageDocument;
  className?: string;
}

export const PageRenderer: React.FC<PageRendererProps> = ({ page, className }) => {
  return (
    <div className={cn("w-full flex flex-col", className)}>
      {page.sections.map(section => (
        <div 
          key={section.id}
          className={cn(
            "p-6 border-b border-slate-50 last:border-b-0",
            section.type === 'header' && "bg-white",
            section.type === 'analytics' && "bg-slate-50/20",
            section.type === 'tables' && "bg-white"
          )}
        >
          <div className={cn(
            "flex flex-wrap gap-4",
            section.type === 'header' ? "flex-row items-end" : "flex-col"
          )}>
            {section.blocks.map(block => {
              const blockDef = BLOCK_REGISTRY[block.type];
              if (!blockDef) return null;
              const Component = blockDef.component;
              return <Component key={block.id} {...block.props} />;
            })}
          </div>
        </div>
      ))}
    </div>
  );
};
