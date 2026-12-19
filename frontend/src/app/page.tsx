import SchnittkeAkademie from "@/components/schnittke/SchnittkeAkademie";
import { getPublicCmsData } from "@/lib/cms/store";
import { contact, siteUrl } from "@/components/schnittke/contact";

const structuredData = {
  "@context": "https://schema.org",
  "@type": "MusicSchool",
  name: "Alfred Schnittke Akademie International",
  legalName: contact.organisation,
  url: siteUrl,
  logo: `${siteUrl}/icon.png`,
  image: `${siteUrl}/Images/WebsiteBilder/ASAI_Saal_5-980x408.jpg`,
  telephone: contact.phone,
  email: contact.email,
  foundingDate: "1987",
  address: {
    "@type": "PostalAddress",
    streetAddress: contact.street,
    postalCode: contact.postalCode,
    addressLocality: contact.city,
    addressCountry: "DE",
  },
};

export const dynamic = "force-dynamic";

export default async function Page() {
  const cmsData = await getPublicCmsData();

  return (
    <>
      <script
        type="application/ld+json"
        // Feste Daten aus contact.ts, keine Nutzereingaben.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <SchnittkeAkademie cmsData={cmsData} />
    </>
  );
}
