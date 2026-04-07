import React from 'react';
import { BLOCK_REGISTRY } from '../../registry/blockRegistry';
import * as Icons from 'lucide-react';
import { useDraggable } from '@dnd-kit/core';
import { ProjectDocument, PageDocument } from '../../types';
import { cn } from '../../lib/utils';

interface SidebarLeftProps {
  project: ProjectDocument;
  activePage: PageDocument;
  onUpdateProject: (updates: Partial<ProjectDocument>) => void;
  onUpdatePage: (updates: Partial<PageDocument>) => void;
  onAddPage: () => void;
  onRemovePage: (id: string) => void;
}

export const SidebarLeft: React.FC<SidebarLeftProps> = ({ 
  project, 
  activePage, 
  onUpdateProject, 
  onUpdatePage,
  onAddPage,
  onRemovePage
}) => {
  const blocks = Object.values(BLOCK_REGISTRY);
  const [openSections, setOpenSections] = React.useState<Record<string, boolean>>({
    project: true,
    page: true,
    filters: true,
    components: true
  });

  const toggleSection = (id: string) => {
    setOpenSections(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const SectionHeader: React.FC<{ id: string; title: string; icon: React.ReactNode }> = ({ id, title, icon }) => (
    <button 
      onClick={() => toggleSection(id)}
      className="w-full flex items-center justify-between py-2 group"
    >
      <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 group-hover:text-slate-600 transition-colors">
        {icon}
        {title}
      </h2>
      <span className="text-slate-300 group-hover:text-slate-500 transition-colors">
        {openSections[id] ? <Icons.ChevronDown className="w-3 h-3" /> : <Icons.Plus className="w-3 h-3" />}
      </span>
    </button>
  );

  return (
    <aside className="w-72 border-r border-slate-200 bg-white flex flex-col h-full overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        
        {/* 1. Configurações do Projeto */}
        <section className="border-b border-slate-100 pb-4">
          <SectionHeader id="project" title="1. Configurações do Projeto" icon={<Icons.Settings className="w-3 h-3" />} />
          
          {openSections.project && (
            <div className="space-y-4 mt-4 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Nome do Projeto</label>
                <input 
                  type="text"
                  value={project.name}
                  onChange={(e) => onUpdateProject({ name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                />
              </div>

              {/* Header & Logo Settings */}
              <div className="space-y-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <h3 className="text-[9px] font-bold text-slate-400 uppercase">Configuração do Header</h3>
                
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Logo URL</label>
                  <input 
                    type="text"
                    value={project.logoUrl}
                    onChange={(e) => onUpdateProject({ logoUrl: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase">Largura Logo</label>
                    <input 
                      type="text"
                      value={project.logoWidth}
                      onChange={(e) => onUpdateProject({ logoWidth: e.target.value })}
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase">Altura Logo</label>
                    <input 
                      type="text"
                      value={project.logoHeight}
                      onChange={(e) => onUpdateProject({ logoHeight: e.target.value })}
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Caixa da Logo</label>
                    <input 
                      type="checkbox"
                      checked={project.logoBoxEnabled}
                      onChange={(e) => onUpdateProject({ logoBoxEnabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                  </div>
                  {project.logoBoxEnabled && (
                    <div className="space-y-2 pt-2">
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase">Fundo</label>
                          <input 
                            type="color"
                            value={project.logoBoxColor}
                            onChange={(e) => onUpdateProject({ logoBoxColor: e.target.value })}
                            className="w-full h-6 p-0.5 bg-white border border-slate-200 rounded"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase">Borda</label>
                          <input 
                            type="color"
                            value={project.logoBoxBorderColor}
                            onChange={(e) => onUpdateProject({ logoBoxBorderColor: e.target.value })}
                            className="w-full h-6 p-0.5 bg-white border border-slate-200 rounded"
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase">Arredondamento</label>
                        <input 
                          type="text"
                          value={project.logoBoxBorderRadius}
                          onChange={(e) => onUpdateProject({ logoBoxBorderRadius: e.target.value })}
                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Alinhamento Logo</label>
                  <div className="flex bg-slate-200 p-1 rounded-lg">
                    {(['left', 'center', 'right'] as const).map(pos => (
                      <button
                        key={pos}
                        onClick={() => onUpdateProject({ logoPosition: pos })}
                        className={cn(
                          "flex-1 py-1 text-[9px] font-bold uppercase rounded transition-all",
                          project.logoPosition === pos 
                            ? "bg-white text-blue-600 shadow-sm" 
                            : "text-slate-500 hover:text-slate-700"
                        )}
                      >
                        {pos === 'left' ? 'Esq' : pos === 'center' ? 'Cen' : 'Dir'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase">Cor Header</label>
                    <input 
                      type="color"
                      value={project.themeColor}
                      onChange={(e) => onUpdateProject({ themeColor: e.target.value })}
                      className="w-full h-6 p-0.5 bg-white border border-slate-200 rounded"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase">Opacidade</label>
                    <input 
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={project.headerOpacity}
                      onChange={(e) => onUpdateProject({ headerOpacity: parseFloat(e.target.value) })}
                      className="w-full h-1 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-200">
                  <h4 className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Cores dos Textos</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase">Título</label>
                      <input 
                        type="color"
                        value={project.headerTitleColor}
                        onChange={(e) => onUpdateProject({ headerTitleColor: e.target.value })}
                        className="w-full h-6 p-0.5 bg-white border border-slate-200 rounded"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase">Subtítulo</label>
                      <input 
                        type="color"
                        value={project.headerSubtitleColor}
                        onChange={(e) => onUpdateProject({ headerSubtitleColor: e.target.value })}
                        className="w-full h-6 p-0.5 bg-white border border-slate-200 rounded"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-200">
                  <h4 className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Estilo da Nav (Pílulas)</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase">Cor Caixa</label>
                      <input 
                        type="color"
                        value={project.headerNavBoxColor}
                        onChange={(e) => onUpdateProject({ headerNavBoxColor: e.target.value })}
                        className="w-full h-6 p-0.5 bg-white border border-slate-200 rounded"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase">Opacidade</label>
                      <input 
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={project.headerNavBoxOpacity}
                        onChange={(e) => onUpdateProject({ headerNavBoxOpacity: parseFloat(e.target.value) })}
                        className="w-full h-1 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase">Cor Texto Nav</label>
                    <input 
                      type="color"
                      value={project.headerNavTextColor}
                      onChange={(e) => onUpdateProject({ headerNavTextColor: e.target.value })}
                      className="w-full h-6 p-0.5 bg-white border border-slate-200 rounded"
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-200">
                  <h4 className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Estilo dos Botões</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase">Cor Botão</label>
                      <input 
                        type="color"
                        value={project.headerButtonColor}
                        onChange={(e) => onUpdateProject({ headerButtonColor: e.target.value })}
                        className="w-full h-6 p-0.5 bg-white border border-slate-200 rounded"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase">Cor Texto</label>
                      <input 
                        type="color"
                        value={project.headerButtonTextColor}
                        onChange={(e) => onUpdateProject({ headerButtonTextColor: e.target.value })}
                        className="w-full h-6 p-0.5 bg-white border border-slate-200 rounded"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase">Opacidade Fundo</label>
                    <input 
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={project.headerButtonOpacity}
                      onChange={(e) => onUpdateProject({ headerButtonOpacity: parseFloat(e.target.value) })}
                      className="w-full h-1 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Páginas ({project.pages.length})</label>
                  <button 
                    onClick={onAddPage}
                    className="p-1 hover:bg-blue-50 text-blue-600 rounded transition-colors"
                  >
                    <Icons.Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-1">
                  {project.pages.map(p => (
                    <div key={p.id} className="flex items-center gap-1 group">
                      <button 
                        onClick={() => onUpdateProject({ activePageId: p.id })}
                        className={cn(
                          "flex-1 text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                          p.id === project.activePageId 
                            ? "bg-blue-600 text-white shadow-sm" 
                            : "text-slate-600 hover:bg-slate-100"
                        )}
                      >
                        {p.name}
                      </button>
                      {project.pages.length > 1 && (
                        <button 
                          onClick={() => onRemovePage(p.id)}
                          className="p-1.5 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <Icons.Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 2. Configurações da Página */}
        <section className="border-b border-slate-100 pb-4">
          <SectionHeader id="page" title="2. Configurações da Página" icon={<Icons.FileText className="w-3 h-3" />} />
          
          {openSections.page && (
            <div className="space-y-4 mt-4 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Nome da Página (Nav)</label>
                <input 
                  type="text"
                  value={activePage.name}
                  onChange={(e) => onUpdatePage({ name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Título</label>
                <input 
                  type="text"
                  value={activePage.title}
                  onChange={(e) => onUpdatePage({ title: e.target.value })}
                  maxLength={100}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  placeholder="Máx 100 caracteres"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Descrição</label>
                <textarea 
                  value={activePage.subtitle}
                  onChange={(e) => onUpdatePage({ subtitle: e.target.value })}
                  maxLength={300}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm min-h-[60px] resize-none"
                  placeholder="Máx 300 caracteres"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Fundo Página</label>
                  <input 
                    type="color"
                    value={activePage.backgroundColor}
                    onChange={(e) => onUpdatePage({ backgroundColor: e.target.value })}
                    className="w-full h-8 p-0.5 bg-white border border-slate-200 rounded cursor-pointer"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Cor Texto</label>
                  <input 
                    type="color"
                    value={activePage.textColor}
                    onChange={(e) => onUpdatePage({ textColor: e.target.value })}
                    className="w-full h-8 p-0.5 bg-white border border-slate-200 rounded cursor-pointer"
                  />
                </div>
              </div>

              <button 
                onClick={() => {
                  const newSection = {
                    id: `section-${Date.now()}`,
                    type: 'analytics' as any,
                    name: 'Nova Seção',
                    blocks: []
                  };
                  onUpdatePage({
                    sections: [...activePage.sections, newSection]
                  });
                }}
                className="w-full py-2 flex items-center justify-center gap-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-bold uppercase tracking-wider hover:bg-blue-100 transition-all border border-blue-100"
              >
                <Icons.PlusSquare className="w-3.5 h-3.5" />
                Adicionar Seção
              </button>
            </div>
          )}
        </section>

        {/* 3. Filtros & Layout */}
        <section className="border-b border-slate-100 pb-4">
          <SectionHeader id="filters" title="3. Filtros & Layout" icon={<Icons.Filter className="w-3 h-3" />} />
          
          {openSections.filters && (
            <div className="space-y-6 mt-4 animate-in fade-in slide-in-from-top-1 duration-200">
              <div>
                <h3 className="text-[9px] font-bold text-slate-400 uppercase mb-2">Estrutura</h3>
                <div className="grid grid-cols-1 gap-2">
                  {blocks.filter(b => b.type === 'filter-section').map(block => (
                    <DraggableSidebarItem key={block.type} block={block} />
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-[9px] font-bold text-slate-400 uppercase mb-2">Componentes de Filtro</h3>
                <div className="grid grid-cols-1 gap-2">
                  {blocks.filter(b => b.category === 'filter').map(block => (
                    <DraggableSidebarItem key={block.type} block={block} />
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 4. Outros Componentes */}
        <section className="pb-4">
          <SectionHeader id="components" title="4. Outros Componentes" icon={<Icons.Layers className="w-3 h-3" />} />
          
          {openSections.components && (
            <div className="space-y-6 mt-4 animate-in fade-in slide-in-from-top-1 duration-200">
              <div>
                <h3 className="text-[9px] font-bold text-slate-400 uppercase mb-2">Layout & Geral</h3>
                <div className="grid grid-cols-1 gap-2">
                  {blocks.filter(b => b.category === 'layout' && b.type !== 'filter-section' && b.type !== 'logo' && b.type !== 'action-buttons').map(block => (
                    <DraggableSidebarItem key={block.type} block={block} />
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </aside>
  );
};

const DraggableSidebarItem: React.FC<{ block: any }> = ({ block }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `sidebar-${block.type}`,
    data: {
      type: block.type,
      isSidebarItem: true,
    }
  });

  const Icon = (Icons as any)[block.icon] || Icons.Box;

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={cn(
        "flex items-center gap-3 p-2.5 rounded-xl border border-slate-100 bg-slate-50/50 transition-all cursor-grab active:cursor-grabbing group",
        isDragging ? "opacity-50 ring-2 ring-blue-500" : "hover:border-blue-200 hover:bg-blue-50"
      )}
    >
      <div className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 group-hover:text-blue-600 group-hover:border-blue-200 shadow-sm">
        <Icon className="w-3.5 h-3.5" />
      </div>
      <span className="text-xs font-semibold text-slate-700 group-hover:text-blue-700">{block.name}</span>
    </div>
  );
};
