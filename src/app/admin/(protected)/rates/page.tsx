import { getAdminProperty } from "@/src/lib/admin/current";

import { RatesClient } from "@/src/components/admin/RatesClient";

export default async function AdminRates() {
  const data = await getAdminProperty();
  return (
    <RatesClient
      key={data.property.id}
      propertyId={data.property.id}
      baseRate={data.property.baseRate}
      weekendRate={data.property.weekendRate}
      overrides={data.rateOverrides.map((o) => ({
        id: o.id,
        startDate: o.startDate,
        endDate: o.endDate,
        rate: o.rate,
        label: o.label,
      }))}
    />
  );
}
