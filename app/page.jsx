import ProductsList from "@/components/ProductsList";
import HeroCarousel from "@/components/HeroCarousel";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: {
    absolute: "گالری ساعت سیلور | خرید ساعت مچی مردانه و زنانه در فردیس",
  },
  description:
    "گالری ساعت سیلور در فردیس؛ خرید ساعت مچی مردانه و زنانه از برندهای مختلف. مشاهده قیمت و موجودی، ساعت‌های تخفیف‌ دار و ثبت سفارش آنلاین.",
  alternates: { canonical: "/" },
};

export default async function Home() {
  const heroSlides = await prisma.heroSlide.findMany({
    orderBy: { order: "asc" },
  });

  const banners = await prisma.banner.findMany({
    orderBy: { order: "asc" },
  });
  const largeBanners = banners.filter((b) => b.size === "large");
  const smallBanners = banners.filter((b) => b.size === "small");
  const smallBannersGridClass =
    smallBanners.length >= 4 ? "sm:grid-cols-4" : "sm:grid-cols-3";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://silverwatchgallery.com/#org",
        name: "گالری ساعت سیلور",
        alternateName: "Silver Watch Gallery",
        url: "https://silverwatchgallery.com",
        logo: "https://silverwatchgallery.com/logo.png",
        description:
          "گالری ساعت سیلور، فروشگاه اینترنتی ساعت در فردیس کرج، عرضه‌کننده انواع ساعت مچی مردانه و زنانه از برندهای معتبر.",
        sameAs: [
          "https://instagram.com/silverwatch1_/",
          "https://t.me/silverwatchgallery",
        ],
        email: "silverwatch255@gmail.com",
        telephone: "+989121497245",
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "customer support",
            telephone: "+989121497245",
            email: "silverwatch255@gmail.com",
            areaServed: "IR",
            availableLanguage: ["Persian"],
            hoursAvailable: {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: [
                "Saturday",
                "Sunday",
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
              ],
              opens: "09:30",
              closes: "22:00",
            },
          },
        ],
        address: {
          "@type": "PostalAddress",
          streetAddress:
            "بین کانال و فلکه دوم، نبش خیابان هجدهم، پلاک 1069، فروشگاه ساعت سیلور، صمدی",
          addressLocality: "فردیس",
          addressRegion: "البرز",
          postalCode: "3175763886",
          addressCountry: "IR",
        },
      },
      {
        "@type": "Store",
        "@id": "https://silverwatchgallery.com/#store-central",
        name: "گالری ساعت سیلور - شعبه مرکزی",
        parentOrganization: { "@id": "https://silverwatchgallery.com/#org" },
        image: "https://silverwatchgallery.com/images/hero-1.webp",
        telephone: "+982636505796",
        address: {
          "@type": "PostalAddress",
          streetAddress: "بین کانال و فلکه دوم، نبش خیابان هجدهم، پلاک 1069",
          addressLocality: "فردیس",
          addressRegion: "البرز",
          addressCountry: "IR",
        },
      },
      {
        "@type": "Store",
        "@id": "https://silverwatchgallery.com/#store-fardis",
        name: "گالری ساعت سیلور - شعبه فردیس",
        parentOrganization: { "@id": "https://silverwatchgallery.com/#org" },
        image: "https://silverwatchgallery.com/images/hero-1.webp",
        telephone: "+982636557863",
        address: {
          "@type": "PostalAddress",
          streetAddress:
            "نرسیده به کانال، روبه‌روی ایستگاه اتوبوس، پاساژ نظری، پلاک 35",
          addressLocality: "فردیس",
          addressRegion: "البرز",
          addressCountry: "IR",
        },
      },
    ],
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://silverwatchgallery.com/#website",

    name: "گالری ساعت سیلور",
    alternateName: "Silver Watch Gallery",
    url: "https://silverwatchgallery.com",

    description:
      "فروشگاه اینترنتی گالری ساعت سیلور؛ عرضه‌کننده انواع ساعت مچی مردانه و زنانه از برندهای معتبر با امکان خرید آنلاین و مشاهده مشخصات محصولات.",

    inLanguage: "fa-IR",

    publisher: {
      "@id": "https://silverwatchgallery.com/#org",
    },

    about: {
      "@type": "Thing",
      name: "ساعت مچی مردانه و زنانه",
    },

    copyrightHolder: {
      "@id": "https://silverwatchgallery.com/#org",
    },

    audience: {
      "@type": "PeopleAudience",
      geographicArea: {
        "@type": "Country",
        name: "Iran",
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd),
        }}
      />

      <HeroCarousel slides={heroSlides} />

      <section id="products" className="mt-10">
        <div className="flex justify-between items-center mx-3 sm:mx-0 mb-4">
          <h2 className="font-bold text-[18px]">تازه های سیلور واچ</h2>
          <Link href={"/products"} className="underline">
            مشاهده همه
          </Link>
        </div>
        <ProductsList />
      </section>

      {/* BANNERS */}
      <section id="banners" className="mt-8 mx-2 sm:mx-0">
        {largeBanners.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
            {largeBanners.map((banner) => (
              <Link
                key={banner.id}
                href={banner.link || "#"}
                className="relative h-62.5 sm:h-100 rounded-[20px] overflow-hidden block"
              >
                <Image
                  src={banner.imageUrl}
                  alt={banner.title}
                  fill
                  className="object-cover"
                />
              </Link>
            ))}
          </div>
        )}

        {smallBanners.length > 0 && (
          <div
            className={`grid grid-cols-1 ${smallBannersGridClass} gap-2 sm:gap-4 mt-2 sm:mt-4`}
          >
            {smallBanners.map((banner) => (
              <Link
                key={banner.id}
                href={banner.link || "#"}
                className="relative h-40 sm:h-64 rounded-[20px] overflow-hidden block"
              >
                <Image
                  src={banner.imageUrl}
                  fill
                  alt={banner.title}
                  className="object-cover"
                />
              </Link>
            ))}
          </div>
        )}
      </section>

      <section id="products" className="mt-10">
        <div className="flex justify-between items-center mx-3 sm:mx-0 mb-4">
          <h3 className="font-bold text-[18px]">ساعت های دارای تخفیف</h3>
          <Link href={"/offers"} className="underline">
            مشاهده همه
          </Link>
        </div>
        <ProductsList discountedOnly />
      </section>

      <section className="mt-10 mx-3 sm:mx-0 text-sm leading-7 text-zinc-600">
        <h1 className="sr-only">گالری ساعت سیلور</h1>
        <p>
          گالری ساعت سیلور در فردیس، ساعت‌های مچی مردانه و زنانه را از برندهای
          معتبر عرضه می‌کند. می‌توانید به‌صورت آنلاین سفارش دهید یا از دو شعبه
          ما بازدید کنید.
        </p>
      </section>
    </>
  );
}
