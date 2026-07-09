import { Link } from "react-router-dom";
import { enrollmentStatusTabs } from "../enrollmentStatus";
import type { EnrollmentStatus } from "../enrollment.types";

type EnrollmentTabsProps = {
  activeStatus: EnrollmentStatus;
};

export function EnrollmentTabs({ activeStatus }: EnrollmentTabsProps) {
  return (
    <nav className="status-tabs" aria-label="Enrollment status">
      {enrollmentStatusTabs.map((tab) => (
        <Link
          key={tab.value}
          className={`status-tabs__item ${activeStatus === tab.value ? "is-active" : ""}`}
          to={`/learn/courses?status=${tab.value}`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
