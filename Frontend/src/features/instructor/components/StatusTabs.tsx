import type { CourseStatus } from "../../catalog/course.types";
import { courseStatuses } from "../../catalog/courseFilters";

type StatusTabsProps = {
  value: CourseStatus | "all";
  onChange: (status: CourseStatus | "all") => void;
};

export function StatusTabs({ value, onChange }: StatusTabsProps) {
  return (
    <div className="status-tabs" role="tablist" aria-label="Course status">
      {courseStatuses.map((status) => (
        <button
          key={status.value}
          type="button"
          role="tab"
          aria-selected={value === status.value}
          className={value === status.value ? "status-tabs__item is-active" : "status-tabs__item"}
          onClick={() => onChange(status.value)}
        >
          {status.label}
        </button>
      ))}
    </div>
  );
}
