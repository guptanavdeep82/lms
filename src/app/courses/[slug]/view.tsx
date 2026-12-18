"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FileText,
  Loader2,
  PlayCircle,
  ShieldCheck,
  Star,
  UsersRound,
  Video,
  type LucideIcon,
} from "lucide-react";
import { PublicPageShell } from "@/components/PublicPageShell";
import { RichHtml } from "@/components/student/RichHtml";
import { CoursePurchaseActions } from "@/components/payments/CoursePurchaseActions";
import { fetchCourseBySlug, mapApiCourseToCatalogItem, type CourseDetailResponse, type CourseStat, type PublicCourseCoupon } from "@/lib/courses";
import { useLiveParam } from "@/lib/use-live-param";

const statIcons: Record<CourseStat["key"], LucideIcon> = {
  videos: PlayCircle,
  hours: Clock3,
  live: Video,
  lessons: BookOpen,
  pdfs: FileText,
  mock_tests: ClipboardList,
  students: UsersRound,
  rating: Star,
  validity: CalendarClock,
};

function couponPayPrice(price: number, coupon: PublicCourseCoupon) {
  if (price <= 0) return 0;
  if (coupon.discount_type === "percentage") {
    return Math.max(0, Math.round(price - (price * coupon.discount_value) / 100));
  }
  return Math.max(0, Math.round(price - coupon.discount_value));
}

function CourseImage({ src, alt }: { src: string; alt: string }) {
  if (src.startsWith("http://") || src.startsWith("https://")) {
    return <img src={src} alt={alt} className="h-full w-full object-cover" />;
  }

  return <Image src={src} alt={alt} fill className="object-cover" priority unoptimized />;
}

export default function CourseDetailView() {
  const slug = useLiveParam("slug", 1);
  const [payload, setPayload] = useState<CourseDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    let mounted = true;
    setLoading(true);
    fetchCourseBySlug(slug)
      .then((data) => {
        if (mounted) setPayload(data);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <PublicPageShell active="courses" className="min-h-screen bg-[#f7f6ef] text-[#151515]">
        <div className="flex min-h-[50vh] items-center justify-center gap-2 text-sm font-semibold text-slate-600">
          <Loader2 className="size-5 animate-spin" /> Loading course...
        </div>
      </PublicPageShell>
    );
  }

  if (!payload?.course) {
    return (
      <PublicPageShell active="courses" className="min-h-screen bg-[#f7f6ef] text-[#151515]">
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <h1 className="font-['Sora'] text-3xl font-extrabold">Course not found</h1>
          <Link href="/courses" className="mt-6 inline-block text-sm font-bold text-[#8a6500]">← Back to courses</Link>
        </div>
      </PublicPageShell>
    );
  }

  const course = mapApiCourseToCatalogItem(payload.course, payload.lessons);
  const isPdfCourse = course.courseType === "pdf";
  const isLiveCourse = course.courseType === "live";
  const contentTypeLabels: Record<string, string> = { video: "Video", pdf: "PDF", mock_test: "Mock Test", live: "Live Class" };
  const selectedTypeLabels = course.contentTypes.filter((type) => type in contentTypeLabels).map((type) => contentTypeLabels[type]);
  const courseTypeLabel = selectedTypeLabels.length > 1
    ? selectedTypeLabels.join(" + ")
    : isPdfCourse ? "PDF Course" : isLiveCourse ? "Live Class Course" : "Video Course";
  const price = course.price === 0 ? "Free" : `Rs ${course.price.toLocaleString("en-IN")}`;
  const original = course.original ? `Rs ${course.original.toLocaleString("en-IN")}` : null;
  const pdfUrl = course.pdfUrl;

  return (
    <PublicPageShell active="courses" className="min-h-screen bg-[#f7f6ef] text-[#151515]">
      <section className="bg-[#050808] px-4 py-12 text-white sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1fr_0.82fr]">
          <div>
            <Link href="/courses" className="text-sm font-bold text-[#ffd21f]">← Back to courses</Link>
            <div className="mt-6 overflow-hidden rounded-2xl border border-[#ffd21f]/20 bg-[#111] shadow-2xl">
              <div className="relative h-56 w-full sm:h-72">
                <CourseImage src={course.image} alt={course.title} />
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {[courseTypeLabel, course.category, course.exam, course.badge].filter(Boolean).map((item) => (
                <span key={item} className="rounded-full border border-[#ffd21f]/25 bg-white/8 px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#ffd21f]">
                  {item}
                </span>
              ))}
            </div>
            <h1 className="mt-5 max-w-4xl font-['Sora'] text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">{course.title}</h1>
            <p className="mt-5 max-w-3xl text-base leading-8 text-white/70">{course.desc}</p>
            <div className="mt-8 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
              {course.stats.map((stat) => {
                const Icon = statIcons[stat.key];
                return (
                  <div key={stat.key} className="rounded-lg border border-white/10 bg-white/8 p-4">
                    <Icon className="mb-3 size-5 text-[#ffd21f]" />
                    <div className="font-['Sora'] text-xl font-extrabold text-white">{stat.value}</div>
                    <div className="mt-1 text-xs font-semibold uppercase tracking-wide text-white/45">{stat.label}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <aside className="overflow-hidden rounded-2xl border border-[#ffd21f]/20 bg-white p-3 text-[#050808] shadow-2xl shadow-black/30">
            <div className="p-5">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a6500]">Course Price</p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-['Sora'] text-4xl font-extrabold">{price}</span>
                    {original ? <span className="text-sm font-bold text-slate-400 line-through">{original}</span> : null}
                  </div>
                </div>
                {course.saleClosed ? (
                  <span className="rounded-full bg-[#fee4e2] px-3 py-1 text-xs font-extrabold text-[#b42318]">Enrollment closed</span>
                ) : (
                  <span className="rounded-full bg-[#fff8dc] px-3 py-1 text-xs font-extrabold text-[#050808]">Limited offer</span>
                )}
              </div>

              {course.publicCoupons.length > 0 ? (
                <div className="mt-4 grid gap-2">
                  {course.publicCoupons.map((coupon) => (
                    <div key={coupon.code} className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-[#2f6bff]/30 bg-[#eef3ff] px-3 py-3">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2f6bff]">Public coupon</p>
                        <p className="mt-0.5 font-['Sora'] text-lg font-extrabold tracking-wide text-[#050808]">{coupon.code}</p>
                        {coupon.title ? <p className="text-xs font-semibold text-slate-500">{coupon.title}</p> : null}
                      </div>
                      <div className="text-right">
                        <span className="rounded-full bg-[#2f6bff] px-2.5 py-1 text-xs font-extrabold text-white">{coupon.label}</span>
                        <p className="mt-1 text-xs font-bold text-slate-600">Pay Rs {couponPayPrice(course.price, coupon).toLocaleString("en-IN")}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              <CoursePurchaseActions
                courseId={payload.course.id}
                courseSlug={slug}
                courseTitle={course.title}
                price={course.price}
                pricingPlans={course.pricingPlans}
                isPdfCourse={isPdfCourse}
                isLiveCourse={isLiveCourse}
                courseFolderId={payload.course.course_folder_id}
                saleClosed={course.saleClosed}
              />

              {isLiveCourse ? (
                <Link
                  href={`/live-classes/course/${slug}`}
                  className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#ded9c8] bg-[#fff8dc] text-sm font-extrabold text-[#050808]"
                >
                  <PlayCircle className="size-4" /> View Class Schedule
                </Link>
              ) : null}

              {isPdfCourse && pdfUrl ? (
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-lg border border-[#ded9c8] bg-[#fff8dc] text-sm font-extrabold text-[#050808]"
                >
                  Download Course PDF
                </a>
              ) : null}

              <div className="mt-5 grid gap-2 text-sm font-semibold text-slate-700">
                <span className="flex items-center gap-2"><ShieldCheck className="size-4 text-[#8a6500]" /> Secure payment and student login</span>
                <span className="flex items-center gap-2"><ShieldCheck className="size-4 text-[#8a6500]" /> Course access starts after purchase</span>
                <span className="flex items-center gap-2"><ShieldCheck className="size-4 text-[#8a6500]" /> {selectedTypeLabels.length > 0 ? `${selectedTypeLabels.join(", ")} included` : isPdfCourse ? "Downloadable study notes included" : isLiveCourse ? "Live classes and replays included" : "Video lessons included"}</span>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
        <div className="grid gap-6">
          {payload.course.first_paragraph ? (
            <article className="rounded-xl border border-[#ded9c8] bg-white p-6 shadow-sm">
              <RichHtml html={payload.course.first_paragraph} className="text-sm font-medium leading-7 text-slate-700" />
            </article>
          ) : null}

          <article className="rounded-xl border border-[#ded9c8] bg-white p-6 shadow-sm">
            <h2 className="font-['Sora'] text-2xl font-extrabold text-[#050808]">What you will learn</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {course.outcomes.map((item) => (
                <div key={item} className="flex gap-3 rounded-lg bg-[#f7f6ef] p-4">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#8a6500]" />
                  <span className="text-sm font-semibold leading-6 text-slate-700">{item}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-xl border border-[#ded9c8] bg-white p-6 shadow-sm">
            <h2 className="font-['Sora'] text-2xl font-extrabold text-[#050808]">Course curriculum</h2>
            <div className="mt-6 grid gap-3">
              {course.curriculum.map((item, index) => (
                <div key={item} className="flex items-center justify-between rounded-lg border border-[#ded9c8] p-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-full bg-[#050808] text-xs font-extrabold text-[#ffd21f]">{index + 1}</span>
                    <span className="font-bold text-[#050808]">{item}</span>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Lessons included</span>
                </div>
              ))}
            </div>
          </article>

          {payload.course.last_paragraph ? (
            <article className="rounded-xl border border-[#ded9c8] bg-white p-6 shadow-sm">
              <RichHtml html={payload.course.last_paragraph} className="text-sm font-medium leading-7 text-slate-700" />
            </article>
          ) : null}
        </div>

        <aside className="grid content-start gap-5">
          <div className="rounded-xl border border-[#ded9c8] bg-white p-6 shadow-sm">
            <h3 className="font-['Sora'] text-xl font-extrabold text-[#050808]">This course includes</h3>
            <div className="mt-5 grid gap-4 text-sm font-semibold text-slate-700">
              {course.includes.map((item) => (
                <span key={item} className="flex items-center gap-3">
                  <CheckCircle2 className="size-5 shrink-0 text-[#8a6500]" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#050808] p-6 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ffd21f]">Need Guidance?</p>
            <h3 className="mt-3 font-['Sora'] text-xl font-extrabold">Not sure this course is right?</h3>
            <p className="mt-3 text-sm leading-6 text-white/65">Talk to counselling team and pick the right batch, mock test pack and study plan.</p>
            <Link href="/contact" className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#ffd21f] text-sm font-extrabold text-[#050808]">
              Contact Counsellor
            </Link>
          </div>
        </aside>
      </section>
    </PublicPageShell>
  );
}
