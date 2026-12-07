import { Button } from './ui/button';
import { Sparkles } from 'lucide-react';

interface QuickChipsProps {
  chips: string[];
  onChipClick: (chip: string) => void;
}

export function QuickChips({ chips, onChipClick }: QuickChipsProps) {
  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 mb-4">
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <Sparkles className="w-3 h-3" />
        <span>Quick actions:</span>
      </div>
      {chips.map((chip, index) => (
        <Button
          key={index}
          variant="outline"
          size="sm"
          onClick={() => onChipClick(chip)}
          className="text-xs h-7 rounded-full hover:bg-primary hover:text-primary-foreground transition-smooth"
        >
          {chip}
        </Button>
      ))}
    </div>
  );
}
