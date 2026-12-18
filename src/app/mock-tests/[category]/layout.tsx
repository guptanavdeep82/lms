import { SchemaMarkup } from "@/components/SchemaMarkup";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { mockTestsApiUrl, type MockCategory, type MockTestsResponse } from "@/lib/mock-tests";
import { mockCategorySlugs } from "@/lib/static-export-params";

async function loadCategory(category: string): Promise<MockCategory | undefined> {
  try {
    const response = await fetch(mockTestsApiUrl(), { next: { revalidate: 3600 } });
    if (!response.ok) return undefined;
    const payload = (await response.json()) as MockTestsResponse;
    const slug = decodeURIComponent(category);
    return payload.categories.find((item) => item.slug === slug);
  } catch {
    return undefined;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const match = await loadCategory(category);

  return {
    title: match?.meta_title || match?.name || "Mock Tests",
    description: match?.meta_description || match?.description || undefined,
    keywords: match?.meta_keywords || undefined,
  };
}

export async function generateStaticParams() {
  const slugs = await mockCategorySlugs();
  return slugs.map((category) => ({ category }));
}


export default async function MockCategoryLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const match = await loadCategory(category);

  return (
    <>
      <SchemaMarkup value={match?.schema_markup} />
      {children}
    </>
  );
}
