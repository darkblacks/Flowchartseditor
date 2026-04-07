export type SectionType = 'header' | 'analytics' | 'tables';

export interface BlockNode {
  id: string;
  type: string;
  props: Record<string, any>;
  children?: BlockNode[];
}

export interface PageSection {
  id: string;
  type: SectionType;
  name: string;
  blocks: BlockNode[];
}

export interface PageDocument {
  id: string;
  name: string;
  type: 'page';
  title: string;
  subtitle: string;
  backgroundColor: string;
  textColor: string;
  sections: PageSection[];
}

export interface ProjectDocument {
  id: string;
  name: string;
  pages: PageDocument[];
  activePageId: string;
  logoUrl: string;
  logoWidth: string;
  logoHeight: string;
  logoPosition: 'left' | 'center' | 'right';
  logoBoxEnabled: boolean;
  logoBoxColor: string;
  logoBoxBorderColor: string;
  logoBoxBorderRadius: string;
  themeColor: string;
  headerOpacity: number;
  headerTitleColor: string;
  headerSubtitleColor: string;
  headerNavBoxColor: string;
  headerNavBoxOpacity: number;
  headerNavTextColor: string;
  headerButtonColor: string;
  headerButtonTextColor: string;
  headerButtonOpacity: number;
}

export interface BlockDefinition {
  type: string;
  name: string;
  icon: string; // Lucide icon name
  defaultProps: Record<string, any>;
  category: 'filter' | 'analytics' | 'table' | 'layout' | 'filter-section';
}

export interface EditorField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'color' | 'boolean';
  options?: { label: string; value: any }[];
}
