import React from 'react';
import { BlockNode, EditorField, PageDocument } from '../../types';
import { BLOCK_REGISTRY } from '../../registry/blockRegistry';
import * as Icons from 'lucide-react';
import { cn } from '../../lib/utils';

interface SidebarRightProps {
  page: PageDocument;
  selectedBlock: BlockNode | null;
  onUpdateProps: (id: string, props: Record<string, any>) => void;
  onDeleteBlock: (id: string) => void;
  onUpdatePage: (updates: Partial<PageDocument>) => void;
}

export const SidebarRight: React.FC<SidebarRightProps> = ({ page, selectedBlock, onUpdateProps, onDeleteBlock, onUpdatePage }) => {
  if (!selectedBlock) {
    return (
      <aside className="w-72 border-l border-slate-200 bg-white flex flex-col h-full overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800 flex items-center gap-2">
            <Icons.MousePointer2 className="w-4 h-4 text-blue-600" />
            Propriedades
          </h2>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mb-4">
            <Icons.Info className="w-6 h-6 text-slate-300" />
          </div>
          <h3 className="text-sm font-semibold text-slate-800 mb-1">Nenhum componente selecionado</h3>
          <p className="text-xs text-slate-400">Selecione um componente no canvas para editar suas propriedades específicas.</p>
        </div>
      </aside>
    );
  }

  const blockDef = BLOCK_REGISTRY[selectedBlock.type];
  
  // Find parent to determine available columns
  const findParent = (blocks: BlockNode[], targetId: string): BlockNode | null => {
    for (const block of blocks) {
      if (block.children?.some(child => child.id === targetId)) {
        return block;
      }
      if (block.children) {
        const found = findParent(block.children, targetId);
        if (found) return found;
      }
    }
    return null;
  };

  const parentBlock = findParent(page.sections.flatMap(s => s.blocks), selectedBlock.id);
  const parentColumns = parentBlock?.props?.columns || 0;

  const fields = blockDef?.editorFields || [];

  const handleChange = (name: string, value: any) => {
    // Try to parse number if it's a string that looks like a number
    let finalValue = value;
    if (typeof value === 'string' && value !== '' && !isNaN(Number(value)) && (name === 'columns' || name === 'column')) {
      finalValue = Number(value);
    }
    
    onUpdateProps(selectedBlock.id, {
      ...selectedBlock.props,
      [name]: finalValue
    });
  };

  return (
    <aside className="w-72 border-l border-slate-200 bg-white flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <h2 className="font-semibold text-slate-800 flex items-center gap-2">
          <Icons.Settings2 className="w-4 h-4 text-blue-600" />
          Propriedades
        </h2>
        <button 
          onClick={() => onDeleteBlock(selectedBlock.id)}
          className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
          title="Excluir componente"
        >
          <Icons.Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
          <div className="flex items-center gap-2 mb-1">
             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tipo</span>
          </div>
          <p className="text-sm font-semibold text-slate-700">{blockDef?.name}</p>
          <p className="text-[10px] text-slate-400 font-mono mt-1">{selectedBlock.id}</p>
        </div>

        <div className="space-y-4">
          {fields.map(field => {
            // Special handling for dynamic column field
            if (field.name === 'column') {
              if (!parentBlock || parentBlock.props?.layout !== 'grid' || parentColumns <= 0) {
                return null; // Don't show column position if not in a grid section
              }
              
              const columnOptions = [
                { label: 'Automático', value: '' },
                ...Array.from({ length: parentColumns }, (_, i) => ({
                  label: `Coluna ${i + 1}`,
                  value: i + 1
                }))
              ];

              return (
                <div key={field.name} className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 ml-1">{field.label}</label>
                  <select 
                    value={selectedBlock.props[field.name] || ''}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                  >
                    {columnOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              );
            }

            return (
              <div key={field.name} className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 ml-1">{field.label}</label>
                
                {field.type === 'text' && (
                <div className="space-y-2">
                  <input 
                    type="text"
                    value={selectedBlock.props[field.name] || ''}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                  />
                  { (field.name === 'width' || field.name === 'height') && (
                    <input 
                      type="range"
                      min="20"
                      max="800"
                      step="5"
                      value={parseInt(selectedBlock.props[field.name]) || (field.name === 'width' ? 200 : 60)}
                      onChange={(e) => handleChange(field.name, `${e.target.value}px`)}
                      className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  )}
                </div>
              )}

              {field.type === 'color' && (
                <div className="flex gap-2">
                  <input 
                    type="color"
                    value={selectedBlock.props[field.name] || '#000000'}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    className="w-10 h-10 p-0.5 bg-white border border-slate-200 rounded-lg cursor-pointer"
                  />
                  <input 
                    type="text"
                    value={selectedBlock.props[field.name] || ''}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-mono"
                  />
                </div>
              )}

              {field.type === 'number' && (
                <input 
                  type="number"
                  value={selectedBlock.props[field.name] || 0}
                  onChange={(e) => handleChange(field.name, parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                />
              )}

              {field.type === 'select' && (
                <select 
                  value={selectedBlock.props[field.name] || ''}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                >
                  {field.options?.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              )}

              {field.type === 'boolean' && (
                <div className="flex items-center gap-3 p-2 bg-slate-50 rounded-lg border border-slate-100">
                  <button
                    onClick={() => handleChange(field.name, !selectedBlock.props[field.name])}
                    className={cn(
                      "w-10 h-5 rounded-full relative transition-colors duration-200 ease-in-out",
                      selectedBlock.props[field.name] ? "bg-blue-500" : "bg-slate-300"
                    )}
                  >
                    <div className={cn(
                      "absolute top-1 left-1 bg-white w-3 h-3 rounded-full transition-transform duration-200 ease-in-out",
                      selectedBlock.props[field.name] ? "translate-x-5" : "translate-x-0"
                    )} />
                  </button>
                  <span className="text-xs text-slate-500">{selectedBlock.props[field.name] ? 'Ativado' : 'Desativado'}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

        <div className="pt-4 border-t border-slate-100">
           <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Comportamento (Breve)</h3>
           <div className="p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-center">
              <p className="text-[10px] text-slate-400 italic">Regras e datasets em breve...</p>
           </div>
        </div>
      </div>
    </aside>
  );
};
