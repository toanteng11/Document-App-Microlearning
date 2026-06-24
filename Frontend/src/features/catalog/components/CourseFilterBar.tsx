import type { FormEvent } from "react";
import type { CourseCategory, CourseLevel, PriceType } from "../course.types";
import { courseCategories, courseLevels, priceTypes } from "../courseFilters";
import { Button } from "../../../shared/components/Button";

export type CourseFilterValues = {
  search: string;
  category: CourseCategory | "";
  level: CourseLevel | "";
  priceType: PriceType;
};

type CourseFilterBarProps = {
  value: CourseFilterValues;
  onChange: (value: CourseFilterValues) => void;
  onSubmit: () => void;
  onClear: () => void;
};

export function CourseFilterBar({ value, onChange, onSubmit, onClear }: CourseFilterBarProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form className="filter-bar" onSubmit={handleSubmit}>
      <label>
        <span>Search</span>
        <input
          value={value.search}
          onChange={(event) => onChange({ ...value, search: event.target.value })}
          placeholder="Search courses"
        />
      </label>
      <label>
        <span>Category</span>
        <select
          value={value.category}
          onChange={(event) =>
            onChange({ ...value, category: event.target.value as CourseCategory | "" })
          }
        >
          <option value="">All categories</option>
          {courseCategories.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>Level</span>
        <select
          value={value.level}
          onChange={(event) =>
            onChange({ ...value, level: event.target.value as CourseLevel | "" })
          }
        >
          <option value="">All levels</option>
          {courseLevels.map((level) => (
            <option key={level.value} value={level.value}>
              {level.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>Price</span>
        <select
          value={value.priceType}
          onChange={(event) => onChange({ ...value, priceType: event.target.value as PriceType })}
        >
          {priceTypes.map((priceType) => (
            <option key={priceType.value} value={priceType.value}>
              {priceType.label}
            </option>
          ))}
        </select>
      </label>
      <div className="filter-bar__actions">
        <Button type="submit">Apply</Button>
        <Button type="button" variant="secondary" onClick={onClear}>
          Clear
        </Button>
      </div>
    </form>
  );
}
