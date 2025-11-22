import { Features } from '../Features';
import { ThemeProvider } from '../ThemeProvider';

export default function FeaturesExample() {
  return (
    <ThemeProvider>
      <div className="bg-background min-h-screen">
        <Features />
      </div>
    </ThemeProvider>
  );
}
