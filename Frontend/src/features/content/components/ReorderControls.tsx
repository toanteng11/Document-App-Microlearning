import { Button } from "../../../shared/components/Button";

type ReorderControlsProps = {
  label: string;
  index: number;
  total: number;
  disabled?: boolean;
  onMove: (direction: "up" | "down") => void;
};

export function ReorderControls({
  label,
  index,
  total,
  disabled = false,
  onMove
}: ReorderControlsProps) {
  return (
    <div className="reorder-controls" aria-label={`${label} reorder controls`}>
      <Button
        type="button"
        variant="ghost"
        aria-label={`Move ${label} up`}
        disabled={disabled || index === 0}
        onClick={() => onMove("up")}
      >
        ↑
      </Button>
      <Button
        type="button"
        variant="ghost"
        aria-label={`Move ${label} down`}
        disabled={disabled || index >= total - 1}
        onClick={() => onMove("down")}
      >
        ↓
      </Button>
    </div>
  );
}
