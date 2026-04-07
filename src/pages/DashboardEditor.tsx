import React, { useState } from 'react';
import { SidebarLeft } from '../components/editor/SidebarLeft';
import { SidebarRight } from '../components/editor/SidebarRight';
import { Canvas } from '../components/editor/Canvas';
import { INITIAL_PROJECT, createNewPage } from '../mocks/initialPage';
import { PageDocument, BlockNode, ProjectDocument } from '../types';
import { BLOCK_REGISTRY } from '../registry/blockRegistry';
import { DndContext, DragEndEvent, DragStartEvent, DragOverlay, MouseSensor, TouchSensor, useSensor, useSensors, defaultDropAnimationSideEffects } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import * as Icons from 'lucide-react';
import { cn } from '../lib/utils';

export const DashboardEditor: React.FC = () => {
  const [project, setProject] = useState<ProjectDocument>(INITIAL_PROJECT);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [activeDragItem, setActiveDragItem] = useState<any>(null);
  const [isPreview, setIsPreview] = useState(false);
  const [isSidebarLeftMinimized, setIsSidebarLeftMinimized] = useState(false);

  // UI State for Preview/Dashboard functionality
  const [uiState, setUiState] = useState({
    focusMode: false,
    filtersCollapsed: false,
    kpisCollapsed: false,
    showFiltersInFocus: true,
    showKPIsInFocus: false,
  });

  const toggleFilters = () => {
    setUiState(prev => {
      if (prev.focusMode) {
        return { ...prev, showFiltersInFocus: !prev.showFiltersInFocus };
      }
      return { ...prev, filtersCollapsed: !prev.filtersCollapsed };
    });
  };

  const toggleKPIs = () => {
    setUiState(prev => {
      if (prev.focusMode) {
        return { ...prev, showKPIsInFocus: !prev.showKPIsInFocus };
      }
      return { ...prev, kpisCollapsed: !prev.kpisCollapsed };
    });
  };

  const setFocusMode = (on: boolean) => {
    setUiState(prev => ({
      ...prev,
      focusMode: on,
      showFiltersInFocus: on ? true : prev.showFiltersInFocus,
      showKPIsInFocus: on ? false : prev.showKPIsInFocus,
    }));
  };

  const reloadDashboard = () => {
    // Re-trigger render by slightly updating a dummy state or just re-setting project
    setProject({ ...project });
    console.log('Dashboard reloaded');
  };

  const activePage = project.pages.find(p => p.id === project.activePageId) || project.pages[0];

  const findBlockById = (blocks: BlockNode[], id: string): BlockNode | null => {
    for (const block of blocks) {
      if (block.id === id) return block;
      if (block.children) {
        const found = findBlockById(block.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 10 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragItem(event.active.data.current);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragItem(null);
    
    if (!over) return;

    const data = active.data.current;
    const overData = over.data.current;

    // Handle new block from sidebar
    if (data?.isSidebarItem) {
      const blockType = data.type;
      const blockDef = BLOCK_REGISTRY[blockType];
      if (!blockDef) return;

      const newBlock: BlockNode = {
        id: `${blockType}-${Date.now()}`,
        type: blockType,
        props: { ...blockDef.defaultProps },
        children: blockType === 'filter-section' ? [] : undefined
      };

      const updatePage = (page: PageDocument): PageDocument => {
        const isFilter = blockDef.category === 'filter';
        const isFilterSection = blockDef.category === 'filter-section';
        
        // Find parent block if dropping into a group
        const parentBlock = overData?.parentId ? findBlockById(page.sections.flatMap(s => s.blocks), overData.parentId) : null;
        const isDroppingIntoFilterSection = parentBlock?.type === 'filter-section';

        // Enforce filters must be in filter-section
        if (isFilter && !isDroppingIntoFilterSection) {
          return page; // Ignore drop if not into a filter section
        }

        // Recursive function to add block to a specific parent
        const addBlockToParent = (blocks: BlockNode[], parentId: string): BlockNode[] => {
          return blocks.map(block => {
            if (block.id === parentId) {
              return { ...block, children: [...(block.children || []), newBlock] };
            }
            if (block.children) {
              return { ...block, children: addBlockToParent(block.children, parentId) };
            }
            return block;
          });
        };

        // Drop into a group/section (nested)
        if (overData?.parentId) {
          const parentId = overData.parentId;
          return {
            ...page,
            sections: page.sections.map(section => ({
              ...section,
              blocks: addBlockToParent(section.blocks, parentId)
            }))
          };
        } 
        
        // Drop into a section (top level)
        if (overData?.sectionId) {
          const sectionId = overData.sectionId;
          return {
            ...page,
            sections: page.sections.map(section => 
              section.id === sectionId 
                ? { ...section, blocks: [...section.blocks, newBlock] }
                : section
            )
          };
        }
        return page;
      };

      setProject(prev => ({
        ...prev,
        pages: prev.pages.map(p => p.id === prev.activePageId ? updatePage(p) : p)
      }));

      setSelectedBlockId(newBlock.id);
    } 
    // Handle reordering
    else if (active.id !== over.id) {
      const activeId = active.id as string;
      const overId = over.id as string;

      // Check if we are reordering sections
      if (data?.type === 'section') {
        setProject(prev => ({
          ...prev,
          pages: prev.pages.map(p => {
            if (p.id !== prev.activePageId) return p;
            
            const activeIndex = p.sections.findIndex(s => s.id === activeId);
            const overIndex = p.sections.findIndex(s => s.id === overId);
            
            if (activeIndex !== -1 && overIndex !== -1) {
              return {
                ...p,
                sections: arrayMove(p.sections, activeIndex, overIndex)
              };
            }
            return p;
          })
        }));
        return;
      }

      const reorderBlocks = (blocks: BlockNode[]): BlockNode[] => {
        const activeIndex = blocks.findIndex(b => b.id === activeId);
        const overIndex = blocks.findIndex(b => b.id === overId);

        if (activeIndex !== -1 && overIndex !== -1) {
          return arrayMove(blocks, activeIndex, overIndex);
        }

        return blocks.map(block => ({
          ...block,
          children: block.children ? reorderBlocks(block.children) : undefined
        }));
      };

      setProject(prev => ({
        ...prev,
        pages: prev.pages.map(p => {
          if (p.id !== prev.activePageId) return p;
          
          return {
            ...p,
            sections: p.sections.map(section => ({
              ...section,
              blocks: reorderBlocks(section.blocks)
            }))
          };
        })
      }));
    }
  };

  const updateBlockProps = (blockId: string, newProps: Record<string, any>) => {
    const updateInBlocks = (blocks: BlockNode[]): BlockNode[] => {
      return blocks.map(block => {
        if (block.id === blockId) {
          return { ...block, props: newProps };
        }
        if (block.children) {
          return { ...block, children: updateInBlocks(block.children) };
        }
        return block;
      });
    };

    setProject(prev => ({
      ...prev,
      pages: prev.pages.map(p => {
        if (p.id !== prev.activePageId) return p;
        return {
          ...p,
          sections: p.sections.map(section => ({
            ...section,
            blocks: updateInBlocks(section.blocks)
          }))
        };
      })
    }));
  };

  const deleteBlock = (blockId: string) => {
    const deleteFromBlocks = (blocks: BlockNode[]): BlockNode[] => {
      return blocks
        .filter(block => block.id !== blockId)
        .map(block => ({
          ...block,
          children: block.children ? deleteFromBlocks(block.children) : undefined
        }));
    };

    setProject(prev => ({
      ...prev,
      pages: prev.pages.map(p => {
        if (p.id !== prev.activePageId) return p;
        return {
          ...p,
          sections: p.sections.map(section => ({
            ...section,
            blocks: deleteFromBlocks(section.blocks)
          }))
        };
      })
    }));
    setSelectedBlockId(null);
  };

  const updatePage = (updates: Partial<PageDocument>) => {
    setProject(prev => ({
      ...prev,
      pages: prev.pages.map(p => p.id === prev.activePageId ? { ...p, ...updates } : p)
    }));
  };

  const updateProject = (updates: Partial<ProjectDocument>) => {
    setProject(prev => ({ ...prev, ...updates }));
  };

  const addPage = () => {
    const newId = `page-${Date.now()}`;
    const newPage = createNewPage(newId, `Nova Página ${project.pages.length + 1}`);
    setProject(prev => ({
      ...prev,
      pages: [...prev.pages, newPage],
      activePageId: newId
    }));
  };

  const removePage = (id: string) => {
    if (project.pages.length <= 1) return;
    setProject(prev => {
      const newPages = prev.pages.filter(p => p.id !== id);
      const newActiveId = prev.activePageId === id ? newPages[0].id : prev.activePageId;
      return {
        ...prev,
        pages: newPages,
        activePageId: newActiveId
      };
    });
  };

  const selectPage = (id: string) => {
    setProject(prev => ({ ...prev, activePageId: id }));
    setSelectedBlockId(null);
  };

  const resetPage = () => {
    if (confirm('Tem certeza que deseja resetar o projeto?')) {
      setProject(INITIAL_PROJECT);
      setSelectedBlockId(null);
    }
  };

  const exportJson = () => {
    const dataStr = JSON.stringify(project, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `flowcharts-${project.name.toLowerCase().replace(/\s+/g, '-')}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importJson = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const importedProject = JSON.parse(content) as ProjectDocument;
        
        // Basic validation
        if (importedProject.id && importedProject.pages && Array.isArray(importedProject.pages)) {
          setProject(importedProject);
          setSelectedBlockId(null);
        } else {
          alert('Arquivo JSON inválido para este projeto.');
        }
      } catch (err) {
        console.error('Erro ao importar JSON:', err);
        alert('Erro ao processar o arquivo JSON.');
      }
    };
    reader.readAsText(file);
    // Reset input
    event.target.value = '';
  };

  const findSelectedBlock = (): BlockNode | null => {
    if (!selectedBlockId) return null;
    
    const search = (blocks: BlockNode[]): BlockNode | null => {
      for (const block of blocks) {
        if (block.id === selectedBlockId) return block;
        if (block.children) {
          const found = search(block.children);
          if (found) return found;
        }
      }
      return null;
    };

    const p = activePage;

    for (const section of p.sections) {
      const found = search(section.blocks);
      if (found) return found;
    }
    return null;
  };

  const selectedBlock = findSelectedBlock();

  return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Top Header */}
      <header className="h-14 border-b border-slate-200 bg-white flex items-center justify-between px-6 z-20">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsSidebarLeftMinimized(!isSidebarLeftMinimized)}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-500"
            title={isSidebarLeftMinimized ? "Expandir Sidebar" : "Minimizar Sidebar"}
          >
            {isSidebarLeftMinimized ? <Icons.PanelLeftOpen className="w-5 h-5" /> : <Icons.PanelLeftClose className="w-5 h-5" />}
          </button>
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-200">
            <Icons.Zap className="w-5 h-5 text-white fill-current" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-slate-800">{project.name}</h1>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider -mt-0.5">
              {isPreview ? 'Visualização Final' : 'Project Editor'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {isPreview ? (
            <button 
              onClick={() => {
                setIsPreview(false);
                setFocusMode(false);
              }}
              className="flex items-center gap-2 px-4 py-1.5 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-all"
            >
              <Icons.ArrowLeft className="w-3.5 h-3.5" />
              Voltar para Editar
            </button>
          ) : (
            <>
              <button 
                onClick={() => setIsPreview(true)}
                className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
              >
                <Icons.Eye className="w-3.5 h-3.5" />
                Visualizar
              </button>
              <div className="h-6 w-[1px] bg-slate-200 mx-2" />
              <button 
                onClick={resetPage}
                className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
              >
                <Icons.RotateCcw className="w-3.5 h-3.5" />
                Resetar Projeto
              </button>
              <div className="h-6 w-[1px] bg-slate-200 mx-1" />
              <label className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all cursor-pointer">
                <Icons.Upload className="w-3.5 h-3.5" />
                Importar JSON
                <input 
                  type="file" 
                  accept=".json" 
                  onChange={importJson} 
                  className="hidden" 
                />
              </label>
              <button 
                onClick={exportJson}
                className="flex items-center gap-2 px-4 py-1.5 text-xs font-bold text-white bg-slate-800 hover:bg-slate-900 rounded-lg shadow-md shadow-slate-200 transition-all active:scale-95"
              >
                <Icons.Download className="w-3.5 h-3.5" />
                Exportar Projeto JSON
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main Editor Area */}
      <DndContext 
        sensors={sensors} 
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex flex-1 overflow-hidden">
          {!isPreview && !isSidebarLeftMinimized && (
            <SidebarLeft 
              project={project}
              activePage={activePage}
              onUpdateProject={updateProject}
              onUpdatePage={updatePage}
              onAddPage={addPage}
              onRemovePage={removePage}
            />
          )}
          
          <Canvas 
            project={project} 
            selectedBlockId={selectedBlockId} 
            onSelectBlock={setSelectedBlockId} 
            onSelectPage={selectPage}
            onUpdateBlockProps={updateBlockProps}
            onUpdatePage={updatePage}
            isPreview={isPreview}
            uiState={uiState}
            onToggleFilters={toggleFilters}
            onToggleKPIs={toggleKPIs}
            onSetFocusMode={setFocusMode}
            onReload={reloadDashboard}
          />

          {!isPreview && selectedBlock && (
            <SidebarRight 
              page={activePage}
              selectedBlock={selectedBlock} 
              onUpdateProps={updateBlockProps}
              onDeleteBlock={deleteBlock}
              onUpdatePage={updatePage}
            />
          )}
        </div>

        <DragOverlay dropAnimation={{
          sideEffects: defaultDropAnimationSideEffects({
            styles: {
              active: {
                opacity: '0.4',
              },
            },
          }),
        }}>
          {activeDragItem ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-blue-400 bg-white shadow-2xl opacity-90 cursor-grabbing scale-90 origin-top-left ring-2 ring-blue-500/20">
              <div className="w-5 h-5 rounded bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                {activeDragItem.type === 'filter-section' ? <Icons.Filter className="w-3 h-3" /> : 
                 activeDragItem.type === 'logo' ? <Icons.Image className="w-3 h-3" /> :
                 <Icons.Box className="w-3 h-3" />}
              </div>
              <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">
                {BLOCK_REGISTRY[activeDragItem.type]?.name || 'Componente'}
              </span>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Footer / Status Bar */}
      <footer className="h-8 border-t border-slate-200 bg-white flex items-center justify-between px-4 z-20">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Editor Ativo</span>
          </div>
          <span className="text-[10px] text-slate-300">|</span>
          <span className="text-[10px] font-medium text-slate-400">Página: {activePage.name}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-medium text-slate-400">v1.0.0</span>
        </div>
      </footer>
    </div>
  );
};
