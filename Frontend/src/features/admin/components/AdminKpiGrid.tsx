type KpiItem = {
  label: string;
  value: number | string;
  helper?: string;
};

type AdminKpiGridProps = {
  items: KpiItem[];
};

export function AdminKpiGrid({ items }: AdminKpiGridProps) {
  return (
    <section className="kpi-grid" aria-label="Admin KPI">
      {items.map((item) => (
        <div key={item.label}>
          <strong>{item.value}</strong>
          <span>{item.label}</span>
          {item.helper ? <small>{item.helper}</small> : null}
        </div>
      ))}
    </section>
  );
}

