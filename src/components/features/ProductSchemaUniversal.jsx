import { Helmet } from "react-helmet-async";

export default function ProductSchemaUniversal({ product }) {
  const url =
    (typeof window !== "undefined" && window.location.href) ||
    product?.url ||
    "";

  const isCar = product?.type === "car";

  // ================= SAFE AVAILABILITY =================
  const availability = (() => {
    if (product?.isAvailable === true) {
      return "https://schema.org/InStock";
    }
    if (product?.isAvailable === false) {
      return "https://schema.org/OutOfStock";
    }
    // fallback default (مهم جدًا للـ SEO)
    return "https://schema.org/InStock";
  })();

  const schema = {
    "@context": "https://schema.org",

    // ================= TYPE =================
    "@type": isCar ? "Vehicle" : "Product",

    "@id": `${url}#product`,
    name: product?.name || "",
    url,
    description: product?.description || "",

    image: Array.isArray(product?.image)
      ? product.image
      : product?.image
      ? [product.image]
      : [],

    sku: product?.id || "",

    // ================= BRAND =================
    brand: {
      "@type": "Brand",
      name: product?.brand || "أفاق للوساطة",
    },

    // ================= OFFERS =================
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "SAR",
      price: product?.price || 0,
      availability,
      itemCondition: "https://schema.org/NewCondition",

      // تحسين SEO إضافي
      priceValidUntil: product?.priceValidUntil || undefined,

      seller: {
        "@type": "Organization",
        "@id": "https://www.afaqalsyola.com.sa/#organization",
        name: "أفاق للوساطة",
      },
    },

    // ================= VEHICLE =================
    ...(isCar && {
      modelDate: product?.year || undefined,

      mileageFromOdometer: product?.mileage
        ? {
            "@type": "QuantitativeValue",
            value: product.mileage,
            unitText: "KM",
          }
        : undefined,

      fuelType: product?.fuelType || undefined,
      vehicleTransmission: product?.transmission || undefined,
    }),

    // ================= RATING =================
    ...(product?.rating?.score && product?.rating?.count
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating.score,
            reviewCount: product.rating.count,
          },
        }
      : {}),
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}
