import type { PropertyData } from "@/src/lib/db/queries";
import { waNumber } from "@/src/lib/wa";

export function JsonLd({ data }: { data: PropertyData }) {
  const { property, rooms } = data;
  const phone = data.contacts[0]?.phone;
  const json = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: property.name,
    description: property.descriptionBm,
    address: {
      "@type": "PostalAddress",
      streetAddress: property.address,
      addressRegion: "Pahang",
      addressCountry: "MY",
    },
    geo: { "@type": "GeoCoordinates", latitude: property.lat, longitude: property.lng },
    ...(phone ? { telephone: `+${waNumber(phone)}` } : {}),
    priceRange: `RM${property.baseRate} per night`,
    checkinTime: property.checkInTime,
    checkoutTime: property.checkOutTime,
    ...(rooms.some((r) => r.bed) ? { numberOfRooms: rooms.filter((r) => r.bed).length } : {}),
    amenityFeature: data.amenities.map((a) => ({ "@type": "LocationFeatureSpecification", name: a.en })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, "\\u003c") }} />;
}

export default JsonLd;
