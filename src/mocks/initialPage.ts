import { ProjectDocument, PageDocument } from '../types';

const createBlankPage = (id: string, name: string): PageDocument => ({
  id,
  name,
  type: 'page',
  title: 'Novo Dashboard',
  subtitle: 'Análise de dados e indicadores',
  backgroundColor: '#ffffff',
  textColor: '#000000',
  sections: [
    { id: `header-${id}`, type: 'header', name: 'Cabeçalho e Filtros', blocks: [] },
    { id: `analytics-${id}`, type: 'analytics', name: 'KPIs e Gráficos', blocks: [] },
    { id: `tables-${id}`, type: 'tables', name: 'Tabelas', blocks: [] },
  ]
});

export const INITIAL_PROJECT: ProjectDocument = {
  id: 'project-1',
  name: 'Meu Projeto FlowCharts',
  activePageId: 'page-1',
  logoUrl: 'https://picsum.photos/seed/flow/200/60',
  logoWidth: '150px',
  logoHeight: '60px',
  logoPosition: 'right',
  logoBoxEnabled: true,
  logoBoxColor: '#ffffff',
  logoBoxBorderColor: '#e2e8f0',
  logoBoxBorderRadius: '12px',
  themeColor: '#ffffff',
  headerOpacity: 1,
  headerTitleColor: '#000000',
  headerSubtitleColor: '#64748b',
  headerNavBoxColor: '#000000',
  headerNavBoxOpacity: 0.1,
  headerNavTextColor: '#000000',
  headerButtonColor: '#ffffff',
  headerButtonTextColor: '#000000',
  headerButtonOpacity: 0.1,
  pages: [
    createBlankPage('page-1', 'Dashboard Principal')
  ]
};

export const createNewPage = (id: string, name: string) => createBlankPage(id, name);
