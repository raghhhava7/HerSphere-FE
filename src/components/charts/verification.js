// Verification script to ensure all chart components are properly implemented
import { TrendChart, ComparisonChart, DistributionChart, ProgressChart } from './index';

// Verify all components are exported
const components = {
  TrendChart,
  ComparisonChart, 
  DistributionChart,
  ProgressChart
};

// Check that all components exist
Object.entries(components).forEach(([name, component]) => {
  if (!component) {
    throw new Error(`${name} component is not properly exported`);
  }
  console.log(`✅ ${name} component verified`);
});

console.log('✅ All chart components verified successfully');

export default components;