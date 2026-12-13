"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { staticReplace } from "@/lib/static-nav";
import { CoursePromoCard } from "@/components/courses/CoursePromoCard";
import { fetchCourses, mapApiCourseToListingCourse, type ApiCourse, type ListingCourse } from "@/lib/courses";
import { fetchHomePageData, type HomePageCategory, type HomePageExamType } from "@/lib/home-page";

type Filters = {
  type: "all" | "video" | "pdf" | "live";
  cat: string;
  exam: string;
  rating: number;
  search: string;
  sort: string;
};

const defaultFilters: Filters = {
  type: "all",
  cat: "all",
  exam: "all",
  rating: 0,
  search: "",
  sort: "default",
};

export function CoursesCatalog() {
  const searchParams = useSearchParams();
  const [courses, setCourses] = useState<ListingCourse[]>([]);
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<HomePageCategory[]>([]);
  const [examTypes, setExamTypes] = useState<HomePageExamType[]>([]);

  useEffect(() => {
    const type = searchParams.get("type");
    const apiType = type === "video" || type === "pdf" || type === "live" ? type : undefined;
    const category = searchParams.get("category");

    setLoading(true);
    Promise.all([
      fetchCourses(apiType),
      fetchHomePageData().catch(() => null),
    ])
      .then(([items, home]) => {
        setCourses(items.map(mapApiCourseToListingCourse));
        setCategories(home?.categories ?? []);
        const fromHome = home?.exam_types ?? [];
        setExamTypes(fromHome.length ? fromHome : uniqueExamTypesFromCourses(items));
        if (category) {
          setFilters((current) => ({ ...current, cat: category }));
        }
      })
      .finally(() => setLoading(false));
  }, [searchParams]);

  useEffect(() => {
    const type = searchParams.get("type");
    if (type === "video" || type === "pdf" || type === "live") {
      setFilters((current) => ({ ...current, type }));
    } else {
      setFilters((current) => ({ ...current, type: "all" }));
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    let list = [...courses];

    if (filters.type === "video") {
      list = list.filter((course) => course.type === "video");
    } else if (filters.type === "pdf") {
      list = list.filter((course) => course.type === "pdf");
    } else if (filters.type === "live") {
      list = list.filter((course) => course.offersLive);
    }
    if (filters.cat !== "all") list = list.filter((course) => course.category === filters.cat);
    if (filters.exam !== "all") {
      list = list.filter((course) => course.examSlugs.includes(filters.exam) || course.exam === filters.exam);
    }
    if (filters.rating > 0) list = list.filter((course) => course.rating >= filters.rating);
    if (filters.search) {
      const query = filters.search.toLowerCase();
      list = list.filter(
        (course) =>
          course.title.toLowerCase().includes(query)
          || course.desc.toLowerCase().includes(query)
          || course.tags.some((tag) => tag.toLowerCase().includes(query)),
      );
    }

    if (filters.sort === "newest") list.sort((a, b) => b.id - a.id);
    else if (filters.sort === "price-low") list.sort((a, b) => a.price - b.price);
    else if (filters.sort === "price-high") list.sort((a, b) => b.price - a.price);
    else if (filters.sort === "rating") list.sort((a, b) => b.rating - a.rating);
    else if (filters.sort === "popular") list.sort((a, b) => b.students - a.students);
    else list.sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title));

    return list;
  }, [courses, filters]);

  const setType = (type: Filters["type"]) => {
    setFilters((current) => ({ ...current, type }));
    if (type === "all") staticReplace("/courses");
    else staticReplace(`/courses?type=${type}`);
  };

  const clearFilters = () => {
    setFilters(defaultFilters);
    staticReplace("/courses");
  };

  return (
    <>
      <div className="courses-hero-strip">
        <div>
          <h1>All Courses</h1>
          <p>Expert-designed courses for IBPS, SBI, RBI, Insurance and all competitive banking exams. Start your journey today.</p>
        </div>
        <div className="courses-hero-stats">
          <div><strong>{courses.length}</strong><small>Courses</small></div>
          <div><strong>12,500+</strong><small>Students</small></div>
          <div><strong>850+</strong><small>Selections</small></div>
        </div>
      </div>

      <div className="courses-search-bar">
        <div className="courses-search-input-wrap">
          <i className="fa fa-search" />
          <input
            type="text"
            placeholder="Search courses, topics, exams..."
            value={filters.search}
            onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value.toLowerCase().trim() }))}
          />
        </div>
        <span className="courses-results-count">{filtered.length} Course{filtered.length === 1 ? "" : "s"}</span>
        <div className="courses-sort-wrap">
          <span>Sort by:</span>
          <select
            value={filters.sort}
            onChange={(event) => setFilters((current) => ({ ...current, sort: event.target.value }))}
          >
            <option value="default">Default</option>
            <option value="popular">Most Popular</option>
            <option value="newest">Newest First</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      <div className="courses-page-layout">
        <aside className="courses-sidebar">
          <FilterSection title="Course Type">
            <ChipGroup
              options={[
                ["all", "All Types"],
                ["video", "Video Courses"],
                ["pdf", "PDF Courses"],
                ["live", "Live Courses"],
              ]}
              value={filters.type}
              onChange={(value) => setType(value as Filters["type"])}
            />
          </FilterSection>

          <FilterSection title="Category">
            <ChipGroup
              options={[
                ["all", "All"],
                ...categories.map((category) => [category.slug, category.name] as [string, string]),
              ]}
              value={filters.cat}
              onChange={(value) => setFilters((current) => ({ ...current, cat: value }))}
            />
          </FilterSection>

          <FilterSection title="Exam Type">
            <ChipGroup
              options={[
                ["all", "All Exams"],
                ...examTypes.map((examType) => [examType.slug, examType.name] as [string, string]),
              ]}
              value={filters.exam}
              onChange={(value) => setFilters((current) => ({ ...current, exam: value }))}
            />
          </FilterSection>

          <button type="button" className="courses-clear-btn" onClick={clearFilters}>
            <i className="fa fa-times" /> Clear All Filters
          </button>
        </aside>

        <div className="courses-area">
          {loading ? (
            <div className="courses-promo-grid">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="h-[420px] animate-pulse rounded-[18px] bg-slate-200" />
              ))}
            </div>
          ) : filtered.length ? (
            <div className="courses-promo-grid">
              {filtered.map((course) => (
                <CoursePromoCard
                  key={course.id}
                  course={course}
                  href={course.offersLive ? `/live-classes/course/${course.slug}` : undefined}
                />
              ))}
            </div>
          ) : (
            <div className="courses-no-results">
              <i className="fa fa-search-minus" />
              <h3>No courses found</h3>
              <p>Try adjusting your filters or search terms</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="courses-filter-section">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

function uniqueExamTypesFromCourses(courses: ApiCourse[]): HomePageExamType[] {
  const examTypes = new Map<string, HomePageExamType>();

  for (const course of courses) {
    if (course.exam_type_slug && course.exam_type) {
      examTypes.set(course.exam_type_slug, {
        id: 0,
        name: course.exam_type,
        slug: course.exam_type_slug,
      });
    }
    for (const examType of course.exam_types ?? []) {
      examTypes.set(examType.slug, examType);
    }
  }

  return Array.from(examTypes.values()).sort((a, b) => a.name.localeCompare(b.name));
}

function ChipGroup({
  options,
  value,
  onChange,
}: {
  options: string[][];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="courses-chip-group">
      {options.map(([optionValue, label]) => (
        <button
          key={optionValue}
          type="button"
          className={value === optionValue ? "active" : ""}
          onClick={() => onChange(optionValue)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
