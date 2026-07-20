
export interface RichSlide {
  title: string;
  subtitle?: string;
  content: string[];
  layout: 'split' | 'hero' | 'grid';
  visualPrompt: string;
  chartData?: ChartData;
}

export interface PerformanceMetrics {
  dataProcessingSpeed: number; // 1-100
  accuracyScore: number; // 1-100
  systemReliability: number; // 1-100
  resourceUtilization: number; // 1-100
}

export interface DataQuality {
  rating: number; // 1-5
  genuineness: string;
  recommendations: string[];
  performanceMetrics: PerformanceMetrics;
}

export interface LiteratureEntry {
  theme: string;
  correlation: string;
  citation: string;
}

export interface ChartDataPoint {
  label: string;
  value: number;
}

export interface HeatmapPoint {
  x: string;
  y: string;
  value: number;
}

export interface ChartData {
  title: string;
  type: 'bar' | 'donut' | 'pie' | 'heatmap' | 'line' | 'histogram';
  data?: ChartDataPoint[];
  heatmapData?: HeatmapPoint[];
  insight: string;
}

export interface SystemDiagram {
  name: string;
  type: 'ERD' | 'DFD' | 'Flowchart' | 'Sequence' | 'Architecture' | 'State';
  description: string;
  prompt: string;
}

export interface BasePaper {
  title: string;
  abstract: string;
  sections: {
    heading: string;
    content: string;
  }[];
}

export interface DatasetHealth {
  score: number;
  missingValues: number;
  duplicateRows: number;
  outliers: number;
  completeness: number;
}

export interface FeatureImportance {
  feature: string;
  importance: number;
}

export interface DataStory {
  distributions: string;
  trends: string;
  correlations: string;
  survivalPatterns: string;
}

export interface AIInsight {
  type: 'trend' | 'pattern' | 'correlation' | 'anomaly';
  title: string;
  observation: string;
  impact: string;
  action: string;
}

export interface RecommendedAction {
  category: 'business' | 'optimization' | 'risk';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
}

export interface AnalysisReport {
  executiveSummary: string;
  ppt: RichSlide[];
  dataQuality: DataQuality;
  literatureSurvey: LiteratureEntry[];
  charts: ChartData[];
  basePaper: BasePaper;
  systemModel: SystemDiagram[];
  funFact: string;
  datasetHealth?: DatasetHealth;
  featureImportance?: FeatureImportance[];
  dataStory?: DataStory;
  aiInsights?: AIInsight[];
  recommendedActions?: RecommendedAction[];
}

export type ViewState = 'intro' | 'upload' | 'dashboard';
export type DashboardSection = 
  | 'summary' | 'paper' | 'story' 
  | 'charts' | 'ppt' 
  | 'insights' | 'decisions' 
  | 'modeling' 
  | 'quality' | 'health';

export type ColumnType = 'numerical' | 'categorical';

export interface ColumnMapping {
  original: string;
  normalized: string;
  type: ColumnType;
  sampleValues: any[];
  missingCount: number;
}

export interface DataState {
  raw: any[];
  columns: ColumnMapping[];
  first5Rows: any[];
  errors: string[];
  isParsed: boolean;
}

export const DEFAULT_CONTEXT = `**Data Context (Structural Summary):**
* **Records Analyzed:** ~54,000
* **Total Columns:** 20
* **Missing Data Rate:** ~1.5%
* **Key Columns & Types:** [NUMERIC] votes, [NUMERIC] aggregate_rating, [NUMERIC] average_cost_for_two, [CATEGORICAL] city, [CATEGORICAL] cuisines, [CATEGORICAL] price_range.`;
