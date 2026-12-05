import { getAdminProperty } from "@/src/lib/admin/current";
import { RatesClient } from "@/src/components/admin/rates/RatesClient";

export const metadata = { title: "Prices" };

export default async function AdminRates() {
  const { property, rateOverrides } = await getAdminProperty();
  return (
    <RatesClient
      key={property.id}
      propertyId={property.id}
      baseRate={property.baseRate}
      weekendRate={property.weekendRate}
      overrides={rateOverrides.map(({ id, startDate, endDate, rate, label }) => ({ id, startDate, endDate, rate, label }))}
    />
  );
}
