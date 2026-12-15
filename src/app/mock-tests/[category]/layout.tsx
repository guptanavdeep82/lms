import type { Metadata } from "next";
import type { ReactNode } from "react";
import { mockTestsApiUrl, type MockTestsResponse } from "@/lib/mock-tests";
import { mockCategorySlugs } from "@/lib/static-export-params";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  let match: MockTestsResponse["categories"][number] | undefined;

  try {
    const response = await fetch(mockTestsApiUrl(), { next: { revalidate: 3600 } });
    if (response.ok) {
      const payload = (await response.json()) as MockTestsResponse;
      const slug = decodeURIComponent(category);
      match = payload.categories.find((item) => item.slug === slug);
    }
  } catch {
    match = undefined;
  }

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


export default function MockCategoryLayout({ children }: { children: ReactNode }) {
  return children;
}
