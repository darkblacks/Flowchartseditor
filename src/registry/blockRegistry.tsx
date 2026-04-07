import React from 'react';
import { BlockDefinition, EditorField } from '../types';
import { FilterSelect, FilterSearch } from '../components/blocks/Filters';
import { FilterGroup, LogoBlock } from '../components/blocks/Layout';
import { ActionButtonsBlock } from '../components/blocks/Actions';

const commonFilterFields: EditorField[] = [
  { name: 'label', label: 'Label', type: 'text' },
  { name: 'placeholder', label: 'Placeholder', type: 'text' },
  { name: 'field', label: 'Campo (ID)', type: 'text' },
  { 
    name: 'colSpan', 
    label: 'Tamanho (Grid 1/12)', 
    type: 'select',
    options: [
      { label: 'Automático (Flex)', value: 'auto' },
      { label: 'Inteiro (1/1)', value: '12' },
      { label: 'Metade (1/2)', value: '6' },
      { label: 'Um Terço (1/3)', value: '4' },
      { label: 'Dois Terços (2/3)', value: '8' },
      { label: 'Um Quarto (1/4)', value: '3' },
      { label: 'Três Quartos (3/4)', value: '9' },
      { label: 'Um Sexto (1/6)', value: '2' },
      { label: 'Um Doze avos (1/12)', value: '1' }
    ]
  },
  { 
    name: 'column', 
    label: 'Posição na Coluna', 
    type: 'select',
    options: [] // Will be populated dynamically in SidebarRight
  },
  { 
    name: 'labelStyle', 
    label: 'Estilo da Label', 
    type: 'select',
    options: [
      { label: 'Padrão (Acima)', value: 'standard' },
      { label: 'Integrada (Borda)', value: 'fieldset' },
      { label: 'Oculta', value: 'hidden' }
    ]
  },
  { name: 'width', label: 'Largura (px ou %)', type: 'text' },
  { name: 'backgroundColor', label: 'Cor de Fundo', type: 'color' },
  { name: 'borderColor', label: 'Cor da Borda', type: 'color' },
  { name: 'textColor', label: 'Cor do Texto', type: 'color' },
  { name: 'fontSize', label: 'Tamanho da Fonte (px)', type: 'text' },
  { name: 'borderRadius', label: 'Border Radius', type: 'text' },
  { name: 'padding', label: 'Padding', type: 'text' },
];

export const BLOCK_REGISTRY: Record<string, BlockDefinition & { component: React.ComponentType<any>, editorFields: EditorField[] }> = {
  'filter-section': {
    type: 'filter-section',
    name: 'Seção de Filtros',
    icon: 'Filter',
    category: 'filter-section',
    component: FilterGroup,
    defaultProps: {
      title: 'Filtros',
      layout: 'flex',
      columns: 0, // 0 means auto-distribute
      showBorder: true,
      borderStyle: 'solid',
      showLabel: false,
      labelStyle: 'fieldset',
      padding: '10px',
      gap: '0px',
      gridFlow: 'row',
      borderRadius: '12px',
      width: '100%',
      backgroundColor: 'rgba(255,255,255,0.05)',
      borderColor: 'rgba(255,255,255,0.1)',
    },
    editorFields: [
      { name: 'title', label: 'Título da Seção', type: 'text' },
      { 
        name: 'layout', 
        label: 'Organização', 
        type: 'select', 
        options: [
          { label: 'Grade Flexível (Grid)', value: 'grid' },
          { label: 'Automático (Fluido)', value: 'flex' },
          { label: 'Vertical', value: 'vertical' }
        ] 
      },
      { 
        name: 'gridFlow', 
        label: 'Direção do Fluxo', 
        type: 'select', 
        options: [
          { label: 'Horizontal (Linhas)', value: 'row' },
          { label: 'Vertical (Colunas)', value: 'column' }
        ] 
      },
      { 
        name: 'columns', 
        label: 'Colunas (Grade)', 
        type: 'select',
        options: [
          { label: 'Automático', value: 0 },
          { label: '2 Colunas', value: 2 },
          { label: '3 Colunas', value: 3 },
          { label: '4 Colunas', value: 4 },
          { label: '6 Colunas', value: 6 },
          { label: '12 Colunas', value: 12 }
        ]
      },
      { name: 'gap', label: 'Espaçamento (Gap)', type: 'text' },
      { name: 'showBorder', label: 'Exibir Borda', type: 'boolean' },
      { 
        name: 'borderStyle', 
        label: 'Estilo da Borda', 
        type: 'select',
        options: [
          { label: 'Sólida', value: 'solid' },
          { label: 'Tracejada', value: 'dashed' },
          { label: 'Pontilhada', value: 'dotted' },
          { label: 'Sem Borda', value: 'none' }
        ]
      },
      { name: 'showLabel', label: 'Exibir Label', type: 'boolean' },
      { 
        name: 'labelStyle', 
        label: 'Estilo da Label', 
        type: 'select',
        options: [
          { label: 'Padrão', value: 'standard' },
          { label: 'Integrada (Borda)', value: 'fieldset' }
        ]
      },
      { name: 'width', label: 'Largura', type: 'text' },
      { name: 'padding', label: 'Padding', type: 'text' },
      { name: 'gap', label: 'Espaçamento (Gap)', type: 'text' },
      { name: 'borderRadius', label: 'Border Radius', type: 'text' },
      { name: 'backgroundColor', label: 'Cor de Fundo', type: 'color' },
      { name: 'borderColor', label: 'Cor da Borda', type: 'color' },
    ],
  },
  'logo': {
    type: 'logo',
    name: 'Logo',
    icon: 'Image',
    category: 'layout',
    component: LogoBlock,
    defaultProps: {
      url: 'https://img.logo.dev/google.com?token=pk_S8_v-v_v_v_v_v_v_v_v_v',
      height: '40px',
    },
    editorFields: [
      { name: 'url', label: 'URL da Logo', type: 'text' },
      { name: 'height', label: 'Altura', type: 'text' },
      { name: 'width', label: 'Largura', type: 'text' },
    ],
  },
  'action-buttons': {
    type: 'action-buttons',
    name: 'Botões de Ação',
    icon: 'MousePointerClick',
    category: 'layout',
    component: ActionButtonsBlock,
    defaultProps: {},
    editorFields: [],
  },
  'filter-select': {
    type: 'filter-select',
    name: 'Filtro Select',
    icon: 'ListFilter',
    category: 'filter',
    component: FilterSelect,
    defaultProps: {
      label: '',
      placeholder: 'Selecione uma opção',
      field: 'filter_id',
      colSpan: 'auto',
      width: '100%',
      labelStyle: 'hidden',
      backgroundColor: 'rgba(255,255,255,0.08)',
      borderColor: 'rgba(255,255,255,0.15)',
      textColor: '#ffffff',
      fontSize: '14',
      borderRadius: '10px',
      padding: '10px 14px'
    },
    editorFields: commonFilterFields,
  },
  'filter-search': {
    type: 'filter-search',
    name: 'Filtro Pesquisa',
    icon: 'Search',
    category: 'filter',
    component: FilterSearch,
    defaultProps: {
      label: '',
      placeholder: 'Pesquisar...',
      field: 'search_id',
      colSpan: 'auto',
      width: '100%',
      labelStyle: 'hidden',
      backgroundColor: 'rgba(255,255,255,0.08)',
      borderColor: 'rgba(255,255,255,0.15)',
      textColor: '#ffffff',
      fontSize: '14',
      borderRadius: '10px',
      padding: '10px 14px'
    },
    editorFields: commonFilterFields,
  }
};
