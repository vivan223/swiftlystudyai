import { HowItWorks } from '../HowItWorks';
import { ThemeProvider } from '../ThemeProvider';

export default function HowItWorksExample() {
  return (
    <ThemeProvider>
      <div className="bg-background min-h-screen">
        <HowItWorks />
      </div>
    </ThemeProvider>
  );
}
