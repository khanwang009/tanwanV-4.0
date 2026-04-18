export type InteractionType = 
  | 'task_judger'
  | 'surface_selector'
  | 'water_container'
  | 'grouping_station'
  | 'box_builder';

export interface StepConfig {
  stepId: string;
  title: string;
  goal: string;
  interactionType: InteractionType;
  payload: any;
}

export interface StepRendererProps {
  step: StepConfig;
  onSuccess: () => void;
  onFail: () => void;
}
