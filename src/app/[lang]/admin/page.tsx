import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminGallery } from "@/components/AdminGallery";
import { getI18n } from "@/i18n/server";
import { cloudName, getGalleryPhotos } from "@/lib/gallery";
import { getPrograms } from "@/lib/programs";
import { getProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Website admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const { lang, t } = await getI18n();
  if (lang !== "en") redirect("/en/admin"); // the admin area is English only
  const [photos, { projects, saved }, programData] = await Promise.all([getGalleryPhotos(), getProjects(), getPrograms()]);

  return (
    <AdminGallery
      photos={photos}
      projects={projects}
      projectsSaved={saved}
      programs={programData.programs}
      programsSaved={programData.saved}
      cloud={cloudName}
      districts={t.regions}
      setup={{
        cloudinary: Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET),
        firebase: Boolean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY && process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID),
        admins: Boolean(process.env.ADMIN_EMAILS?.trim()),
      }}
    />
  );
}
