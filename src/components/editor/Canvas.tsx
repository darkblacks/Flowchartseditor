import React from 'react';
import { ProjectDocument, PageDocument, BlockNode, PageSection } from '../../types';
import { BLOCK_REGISTRY } from '../../registry/blockRegistry';
import { cn } from '../../lib/utils';
import * as Icons from 'lucide-react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, horizontalListSortingStrategy, rectSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ActionButtonsBlock } from '../blocks/Actions';

interface CanvasProps {
  project: ProjectDocument;
  selectedBlockId: string | null;
  onSelectBlock: (id: string) => void;
  onSelectPage: (id: string) => void;
  onUpdateBlockProps: (id: string, props: Record<string, any>) => void;
  onUpdatePage: (updates: Partial<PageDocument>) => void;
  isPreview?: boolean;
  uiState: {
    focusMode: boolean;
    filtersCollapsed: boolean;
    kpisCollapsed: boolean;
    showFiltersInFocus: boolean;
    showKPIsInFocus: boolean;
  };
  onToggleFilters: () => void;
  onToggleKPIs: () => void;
  onSetFocusMode: (on: boolean) => void;
  onReload: () => void;
}

export const Canvas: React.FC<CanvasProps> = ({ 
  project, 
  selectedBlockId, 
  onSelectBlock, 
  onSelectPage, 
  onUpdateBlockProps, 
  onUpdatePage,
  isPreview,
  uiState,
  onToggleFilters,
  onToggleKPIs,
  onSetFocusMode,
  onReload
}) => {
  const page = project.pages.find(p => p.id === project.activePageId) || project.pages[0];

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && uiState.focusMode) {
        onSetFocusMode(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [uiState.focusMode, onSetFocusMode]);

  const headerBgColor = project.themeColor || '#ffffff';
  const headerOpacity = project.headerOpacity ?? 1;
  const textColor = page.textColor || '#000000';
  const pageBgColor = page.backgroundColor || '#ffffff';

  return (
    <main 
      className={cn(
        "flex-1 overflow-y-auto flex flex-col items-center transition-all relative",
        isPreview ? "p-0" : "p-8 bg-slate-100"
      )}
      style={{ backgroundColor: isPreview ? pageBgColor : undefined }}
    >
      {/* Focus Mode Bar */}
      {uiState.focusMode && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-2 p-2 bg-slate-900/90 backdrop-blur-md rounded-full border border-white/10 shadow-2xl animate-in fade-in slide-in-from-top-4 duration-500">
          <button 
            onClick={() => onSetFocusMode(false)}
            className="px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-wider bg-white text-slate-900 hover:bg-slate-200 transition-all"
          >
            Sair do modo foco
          </button>
          <button 
            onClick={onToggleFilters}
            className="px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-wider border border-white/20 text-white hover:bg-white/10 transition-all"
          >
            {uiState.showFiltersInFocus ? 'Ocultar filtros' : 'Mostrar filtros'}
          </button>
          <button 
            onClick={onToggleKPIs}
            className="px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-wider border border-white/20 text-white hover:bg-white/10 transition-all"
          >
            {uiState.showKPIsInFocus ? 'Ocultar KPIs' : 'Mostrar KPIs'}
          </button>
        </div>
      )}

      <div className={cn(
        "w-full max-w-6xl min-h-[1000px] flex flex-col overflow-visible transition-all",
        isPreview ? "max-w-none" : "bg-white shadow-2xl shadow-slate-200/50 rounded-2xl border border-slate-200"
      )}
      style={{ backgroundColor: pageBgColor }}
      >
        
        {/* Page Header Area - Sticky */}
        {!uiState.focusMode && (
          <div className={cn(
            "p-4 z-50 transition-all duration-300",
            isPreview && "sticky top-0"
          )}>
            <div 
              className="relative rounded-3xl overflow-hidden shadow-lg transition-all duration-300"
              style={{ minHeight: isPreview && uiState.filtersCollapsed ? 'auto' : '200px' }}
            >
              {/* Header Background with Opacity */}
              <div 
                className="absolute inset-0 transition-all"
                style={{ 
                  backgroundColor: headerBgColor,
                  opacity: headerOpacity
                }}
              />
              
              <div className={cn(
                "relative p-6 flex flex-col md:flex-row justify-between h-full z-20 gap-6 md:gap-8 transition-all duration-300",
                isPreview && uiState.filtersCollapsed && "pb-0"
              )}>
                {/* Left Side: Navigation & Page Info */}
                <div className="flex flex-col flex-1">
                  {/* Navigation Pills */}
                  <div className="flex items-start mb-4 md:mb-6 overflow-x-auto no-scrollbar">
                    <div 
                      className="flex items-center rounded-full p-1 border border-white/10 whitespace-nowrap"
                      style={{ 
                        backgroundColor: project.headerNavBoxColor,
                        opacity: project.headerNavBoxOpacity
                      }}
                    >
                      <span 
                        className="text-[10px] font-black uppercase tracking-widest px-4 py-1.5 opacity-60"
                        style={{ color: project.headerNavTextColor }}
                      >
                        Início
                      </span>
                      <span className="opacity-20 mx-1" style={{ color: project.headerNavTextColor }}>/</span>
                      <div className="flex items-center gap-1">
                        {project.pages.map(p => (
                          <button 
                            key={p.id}
                            onClick={() => onSelectPage(p.id)}
                            className={cn(
                              "text-[10px] font-black uppercase tracking-wider px-4 py-1.5 rounded-full transition-all",
                              p.id === page.id 
                                ? "bg-white/20 shadow-sm" 
                                : "hover:bg-white/10"
                            )}
                            style={{ color: project.headerNavTextColor }}
                          >
                            {p.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Title & Subtitle */}
                  <div className="mt-2">
                    <h1 
                      className="text-2xl md:text-3xl font-black tracking-tight leading-tight mb-2 whitespace-pre-wrap break-words"
                      style={{ color: project.headerTitleColor }}
                    >
                      {page.title}
                    </h1>
                    <p 
                      className="text-xs md:text-sm font-bold opacity-70 max-w-md leading-tight whitespace-pre-wrap break-words"
                      style={{ color: project.headerSubtitleColor }}
                    >
                      {page.subtitle}
                    </p>
                  </div>
                </div>

                {/* Right Side: Logo & Action Buttons */}
                <div className="flex flex-col items-start md:items-end shrink-0 gap-4">
                  {/* Logo Container */}
                  <div 
                    className={cn(
                      "flex items-center",
                      project.logoPosition === 'left' ? "justify-start" : 
                      project.logoPosition === 'center' ? "justify-center" : "justify-end"
                    )}
                  >
                    <div 
                      className={cn(
                        "overflow-hidden flex items-center justify-center transition-all",
                        project.logoBoxEnabled ? "p-2 shadow-xl border" : "p-0"
                      )}
                      style={{ 
                        width: project.logoWidth, 
                        height: project.logoHeight,
                        backgroundColor: project.logoBoxEnabled ? project.logoBoxColor : 'transparent',
                        borderColor: project.logoBoxEnabled ? project.logoBoxBorderColor : 'transparent',
                        borderRadius: project.logoBoxEnabled ? project.logoBoxBorderRadius : '0px'
                      }}
                    >
                      <img 
                        src={project.logoUrl} 
                        alt="Logo" 
                        className="max-w-full max-h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-auto w-full md:w-auto">
                    {isPreview && (
                      <ActionButtonsBlock 
                        buttonColor={project.headerButtonColor}
                        buttonTextColor={project.headerButtonTextColor}
                        buttonOpacity={project.headerButtonOpacity}
                        onToggleFilters={onToggleFilters}
                        onToggleKPIs={onToggleKPIs}
                        onFocusMode={() => onSetFocusMode(true)}
                        onReload={onReload}
                        filtersHidden={uiState.filtersCollapsed}
                        kpisHidden={uiState.kpisCollapsed}
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Header Droppable Section (for additional filters if needed) */}
              <div className={cn("px-6 relative z-10 transition-all duration-300", isPreview && uiState.filtersCollapsed ? "pb-[3px]" : "pb-4")}>
                <CanvasSection 
                  section={page.sections.find(s => s.type === 'header')!} 
                  selectedBlockId={selectedBlockId}
                  onSelectBlock={onSelectBlock}
                  onUpdateBlockProps={onUpdateBlockProps}
                  isHeader
                  isPreview={isPreview}
                  uiState={uiState}
                />
              </div>
            </div>
          </div>
        )}

        {/* Other Sections */}
        <div className={cn("flex-1 flex flex-col p-4 gap-6", uiState.focusMode && "pt-20")} style={{ backgroundColor: pageBgColor }}>
          <SortableContext 
            items={page.sections.filter(s => s.type !== 'header').map(s => s.id)}
            strategy={verticalListSortingStrategy}
            disabled={isPreview}
          >
            {page.sections.filter(s => s.type !== 'header').map(section => {
              const sectionTitle = section.name?.toLowerCase() || '';
              const isFilters = sectionTitle.includes('filtro');
              const isKPIs = sectionTitle.includes('kpi');

              let isVisible = true;
              if (uiState.focusMode) {
                if (isFilters) isVisible = uiState.showFiltersInFocus;
                else if (isKPIs) isVisible = uiState.showKPIsInFocus;
                else isVisible = true; // Show other sections in focus mode?
              } else {
                if (isFilters) isVisible = !uiState.filtersCollapsed;
                else if (isKPIs) isVisible = !uiState.kpisCollapsed;
              }

              if (!isVisible) return null;

              return (
                <CanvasSection 
                  key={section.id} 
                  section={section} 
                  selectedBlockId={selectedBlockId}
                  onSelectBlock={onSelectBlock}
                  onUpdateBlockProps={onUpdateBlockProps}
                  onUpdatePage={(updates) => onUpdatePage(updates)}
                  pageSections={page.sections}
                  isPreview={isPreview}
                  pageTextColor={textColor}
                  uiState={uiState}
                />
              );
            })}
          </SortableContext>
        </div>
      </div>
    </main>
  );
};

interface CanvasSectionProps {
  section: PageSection;
  selectedBlockId: string | null;
  onSelectBlock: (id: string) => void;
  onUpdateBlockProps: (id: string, props: Record<string, any>) => void;
  onUpdatePage?: (updates: Partial<PageDocument>) => void;
  pageSections?: PageSection[];
  isHeader?: boolean;
  isPreview?: boolean;
  pageTextColor?: string;
  uiState: {
    focusMode: boolean;
    filtersCollapsed: boolean;
    kpisCollapsed: boolean;
    showFiltersInFocus: boolean;
    showKPIsInFocus: boolean;
  };
}

const CanvasSection: React.FC<CanvasSectionProps> = ({ 
  section, 
  selectedBlockId, 
  onSelectBlock, 
  onUpdateBlockProps, 
  onUpdatePage,
  pageSections,
  isHeader, 
  isPreview, 
  pageTextColor,
  uiState
}) => {
  const { setNodeRef: setDroppableRef, isOver } = useDroppable({
    id: section.id,
    disabled: isPreview,
    data: {
      sectionId: section.id,
      sectionType: section.type,
    }
  });

  const {
    attributes,
    listeners,
    setNodeRef: setSortableRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: section.id,
    disabled: isPreview || isHeader,
    data: {
      type: 'section',
      sectionId: section.id,
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <div 
      ref={(node) => {
        setDroppableRef(node);
        setSortableRef(node);
      }}
      style={{ ...style, borderColor: !isPreview ? undefined : 'transparent' }}
      {...attributes}
      {...listeners}
      className={cn(
        "transition-all relative group",
        isHeader ? (isPreview && uiState.filtersCollapsed ? "min-h-0" : "min-h-[40px]") : "p-6 rounded-2xl border border-slate-200 shadow-sm min-h-[150px]",
        !isPreview && isOver && "ring-2 ring-blue-400 ring-inset bg-blue-50/10",
        isPreview && !isHeader && "border-none shadow-none bg-transparent"
      )}
    >
      {!isPreview && !isHeader && (
        <div className="absolute -top-3 left-6 flex items-center gap-2 px-2 bg-white text-[10px] font-bold text-slate-400 uppercase tracking-widest border border-slate-100 rounded shadow-sm z-10">
          <Icons.GripVertical className="w-3 h-3 opacity-40" />
          {section.name}
          {onUpdatePage && pageSections && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                if (confirm('Deseja excluir esta seção?')) {
                  onUpdatePage({
                    sections: pageSections.filter(s => s.id !== section.id)
                  });
                }
              }}
              className="ml-2 p-0.5 hover:text-red-500 transition-colors"
            >
              <Icons.X className="w-3 h-3" />
            </button>
          )}
        </div>
      )}

      <SortableContext 
        items={section.blocks.map(b => b.id)} 
        strategy={isHeader ? horizontalListSortingStrategy : verticalListSortingStrategy}
      >
        <div className={cn(
          "flex flex-wrap gap-4",
          section.type === 'header' ? "flex-row items-center" : "flex-row"
        )}>
          {!isPreview && section.blocks.length === 0 ? (
            <div className={cn(
              "w-full py-8 flex flex-col items-center justify-center border-2 border-dashed rounded-xl",
              isHeader ? "border-white/10 text-white/20" : "border-slate-100 text-slate-300"
            )}>
              <Icons.Layout className="w-6 h-6 mb-2 opacity-20" />
              <p className="text-xs italic">Arraste componentes para {section.name}</p>
            </div>
          ) : (
            section.blocks.filter(block => {
              if (isPreview && block.type === 'filter-section') {
                if (uiState.focusMode) return uiState.showFiltersInFocus;
                return !uiState.filtersCollapsed;
              }
              return true;
            }).map(block => (
              <CanvasBlock 
                key={block.id} 
                block={block} 
                selectedBlockId={selectedBlockId}
                onSelectBlock={onSelectBlock}
                onUpdateBlockProps={onUpdateBlockProps}
                onUpdatePage={onUpdatePage}
                pageSections={pageSections}
                isHeader={isHeader}
                isPreview={isPreview}
                textColor={pageTextColor}
                uiState={uiState}
              />
            ))
          )}
        </div>
      </SortableContext>
    </div>
  );
};

interface CanvasBlockProps {
  block: BlockNode;
  selectedBlockId: string | null;
  onSelectBlock: (id: string) => void;
  onUpdateBlockProps: (id: string, props: Record<string, any>) => void;
  onUpdatePage?: (updates: Partial<PageDocument>) => void;
  pageSections?: PageSection[];
  parentId?: string;
  isHeader?: boolean;
  isPreview?: boolean;
  textColor?: string;
  uiState: {
    focusMode: boolean;
    filtersCollapsed: boolean;
    kpisCollapsed: boolean;
    showFiltersInFocus: boolean;
    showKPIsInFocus: boolean;
  };
}

const CanvasBlock: React.FC<CanvasBlockProps> = ({ 
  block, 
  selectedBlockId, 
  onSelectBlock, 
  onUpdateBlockProps, 
  onUpdatePage,
  pageSections,
  parentId,
  isHeader, 
  isPreview, 
  textColor,
  uiState
}) => {
  const isSelected = selectedBlockId === block.id && !isPreview;
  const blockDef = BLOCK_REGISTRY[block.type];
  if (!blockDef) return null;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: block.id,
    disabled: isPreview,
    data: {
      type: block.type,
      blockId: block.id,
      parentId: parentId
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
    color: textColor,
    gridColumnStart: block.props.column || undefined,
    gridColumnEnd: (block.props.column && block.props.colSpan && block.props.colSpan !== 'auto') 
      ? `span ${block.props.colSpan}` 
      : undefined,
  };

  const Component = blockDef.component;

  const { setNodeRef: setDroppableRef, isOver } = useDroppable({
    id: `droppable-${block.id}`,
    disabled: block.type !== 'filter-section' || isPreview,
    data: {
      parentId: block.id,
      sectionType: 'header'
    }
  });

  const handleResize = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    
    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = parseInt(block.props.width) || 200;
    const startHeight = parseInt(block.props.height) || 60;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;
      
      const newWidth = Math.max(50, startWidth + deltaX);
      const newHeight = Math.max(20, startHeight + deltaY);
      
      // Calculate a proportional font size (e.g., 25% of height)
      // We use a base scale to make it feel natural
      const newFontSize = Math.round(newHeight * 0.28);

      onUpdateBlockProps(block.id, {
        ...block.props,
        width: `${newWidth}px`,
        height: `${newHeight}px`,
        fontSize: `${newFontSize}`
      });
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  return (
    <div 
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={(e) => {
        if (isPreview) return;
        e.stopPropagation();
        onSelectBlock(block.id);
      }}
      className={cn(
        "relative transition-all group/block overflow-visible",
        !isPreview && "cursor-pointer",
        // Grid layout classes
        block.props.colSpan && block.props.colSpan !== 'auto' ? `col-span-${block.props.colSpan}` : "col-span-1",
        isSelected ? "border-blue-500 bg-blue-50/30 ring-4 ring-blue-500/10 z-10" : "border-transparent",
        !isPreview && !isSelected && "hover:border-slate-200",
        !isPreview && isOver && block.type === 'filter-section' && "ring-4 ring-blue-400 bg-blue-50/40 scale-[1.01] z-50 shadow-xl",
        // Padding and rounding based on context
        (block.type === 'filter-select' || block.type === 'filter-search') ? "p-0 rounded-none border-0" : "p-2 rounded-xl border-2"
      )}
    >
      <div ref={setDroppableRef} className={cn(!isPreview && "pointer-events-none")}>
        {block.type === 'filter-section' ? (
          <Component {...block.props} isEditor={!isPreview}>
            <SortableContext 
              items={block.children?.filter(child => {
                if (isPreview && child.type === 'filter-section') {
                  if (uiState.focusMode) return uiState.showFiltersInFocus;
                  return !uiState.filtersCollapsed;
                }
                return true;
              }).map(b => b.id) || []} 
              strategy={
                block.props.layout === 'vertical' 
                  ? verticalListSortingStrategy 
                  : (block.props.layout === 'grid' ? rectSortingStrategy : horizontalListSortingStrategy)
              }
            >
              <div 
                className={cn(
                  "w-full",
                  block.props.layout === 'grid' && "grid",
                  block.props.layout === 'horizontal' && "flex flex-wrap items-end",
                  block.props.layout === 'vertical' && "flex flex-col items-stretch",
                  !isPreview && "pointer-events-auto"
                )}
                style={{ 
                  gap: block.props.gap || '0px',
                  gridTemplateColumns: block.props.layout === 'grid' 
                    ? (block.props.columns > 0 ? `repeat(${block.props.columns}, minmax(0, 1fr))` : `repeat(auto-fit, minmax(150px, 1fr))`)
                    : undefined,
                  gridAutoFlow: block.props.layout === 'grid' ? (block.props.gridFlow || 'row') : undefined
                }}
              >
                {block.children?.filter(child => {
                  if (isPreview && child.type === 'filter-section') {
                    if (uiState.focusMode) return uiState.showFiltersInFocus;
                    return !uiState.filtersCollapsed;
                  }
                  return true;
                }).map(child => (
                  <CanvasBlock 
                    key={child.id} 
                    block={child} 
                    selectedBlockId={selectedBlockId} 
                    onSelectBlock={onSelectBlock}
                    onUpdateBlockProps={onUpdateBlockProps}
                    onUpdatePage={onUpdatePage}
                    pageSections={pageSections}
                    parentId={block.id}
                    isHeader={isHeader}
                    isPreview={isPreview}
                    uiState={uiState}
                  />
                ))}
                
                {/* Drop Placeholder */}
                {!isPreview && isOver && (
                  <div className={cn(
                    "h-[60px] border-2 border-dashed border-blue-400 bg-blue-50/50 rounded-xl flex items-center justify-center animate-pulse transition-all",
                    block.props.layout === 'grid' && block.props.columns > 0 ? "col-span-1" : "flex-1 min-w-[150px]"
                  )}>
                    <div className="flex flex-col items-center gap-1">
                      <Icons.Plus className="w-4 h-4 text-blue-500" />
                      <span className="text-[8px] font-bold text-blue-500 uppercase tracking-tighter">Soltar aqui</span>
                    </div>
                  </div>
                )}
              </div>
            </SortableContext>
          </Component>
        ) : (
          <Component {...block.props} />
        )}
      </div>
      
      {isSelected && (
        <>
          <div className="absolute -top-3 -right-3 bg-blue-500 text-white p-1 rounded-lg shadow-lg z-20">
            <Icons.MousePointer2 className="w-3 h-3" />
          </div>
          <div 
            onMouseDown={handleResize}
            className="absolute -bottom-1 -right-1 w-4 h-4 bg-blue-500 rounded-full border-2 border-white cursor-nwse-resize z-30 shadow-md hover:scale-125 transition-transform"
          />
        </>
      )}
    </div>
  );
};
