import React from 'react';
import { InteractionType, StepRendererProps } from '../types/engine';
import { TaskJudger } from '../renderers/TaskJudger';
import { SurfaceSelector } from '../renderers/SurfaceSelector';
import { WaterContainer } from '../renderers/WaterContainer';
import { GroupingStation } from '../renderers/GroupingStation';

import { BoxBuilder } from '../renderers/BoxBuilder';

export const RendererRegistry: Record<InteractionType, React.FC<StepRendererProps>> = {
  'task_judger': TaskJudger,
  'surface_selector': SurfaceSelector,
  'water_container': WaterContainer,
  'grouping_station': GroupingStation,
  'box_builder': BoxBuilder
};
