import { SchemaMarkup } from "@/components/SchemaMarkup";
import type { Metadata } from "next";
import View from "./view";
import { fetchCourseBySlug } from "@/lib/courses";
import { courseSlugs } from "@/lib/static-export-params";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = await fetchCourseBySlug(slug);
  const course = detail?.course;

  return {
    title: course?.meta_title || course?.title || "Course",
    description: course?.meta_description || course?.short_description || undefined,
    keywords: course?.meta_keywords || undefined,
  };
}

export async function generateStaticParams() {
  const slugs = await courseSlugs();
  return slugs.map((slug) => ({ slug }));
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = await fetchCourseBySlug(slug);

  return (
    <>
      <SchemaMarkup value={detail?.course.schema_markup} />
      <View />
    </>
  );
}
