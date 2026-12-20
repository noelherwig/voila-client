import { type GroupBy, type Metric } from '@open-api/voila-server';

/**
 * The Dutch UI text of each metric. The answer card and the chart build their texts from the
 * metric of the answer, so this text is not in a template. The drawn chart also needs its accessible
 * name as a string.
 */
export const METRIC_TEXTS: Record<
  Metric,
  { valueName: string; valueColumnHeader: string; choiceName: string }
> = {
  late_count: {
    valueName: 'Aantal te late orders',
    valueColumnHeader: 'Aantal te laat',
    choiceName: 'aantal te laat',
  },
  late_percentage: {
    valueName: 'Percentage te late orders',
    valueColumnHeader: 'Percentage te laat',
    choiceName: 'percentage te laat',
  },
};

/**
 * The Dutch UI text of each grouping. The API values only look like the UI text.
 */
export const GROUPING_TEXTS: Record<GroupBy, { groupName: string; columnHeader: string }> = {
  vestiging: { groupName: 'vestiging', columnHeader: 'Vestiging' },
  vervoerder: { groupName: 'vervoerder', columnHeader: 'Vervoerder' },
};
