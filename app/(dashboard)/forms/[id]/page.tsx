import { GetFormById } from "@/actions/form";
import FormBuilder from "@/components/FormBuilder";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Loading from "./loading";
import VisitBtn from "@/components/VisitBtn";
import FormShareLink from "@/components/FormShareLink";
import { StatsCard } from "../../page";
import { LuView } from "react-icons/lu";
import { FaWpforms } from "react-icons/fa";
import { HiCursorClick } from "react-icons/hi";
import { TbArrowBounce } from "react-icons/tb";

export default async function BuilderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const formId = Number(id);

  if (!Number.isInteger(formId) || formId <= 0) {
    notFound();
  }

  const form = await GetFormById(formId);

  if (!form) {
    notFound();
  }

  const { visits, submissions } = form;

  const submissionRate = visits > 0 ? (submissions / visits) * 100 : 0;
  const bounceRate = 100 - submissionRate;

  const formatPercent = (value: number | undefined) =>
    `${(value ?? 0).toFixed(1)} %`;

  return (
    <Suspense fallback={<Loading />}>
      <>
        <div className="py-10 border-b border-muted">
          <div className="flex justify-between container">
            <h1 className="text-4xl font-bold truncate">{form.name}</h1>
            <VisitBtn shareUrl={form.shareUrl} />
          </div>
        </div>

        <div className="py-4 border-b border-muted">
          <div className="container flex gap-2 item-center justify-between">
            <div className="flex gap-2  container items-center justify-between">
              <FormShareLink shareUrl={form.shareUrl} />
            </div>
          </div>
          <div className="w-full pt-8 gap-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 container">
            <StatsCard
              title="total visits"
              icon={
                <LuView className="size-10 rounded-xl bg-blue-50 p-2 text-blue-600" />
              }
              helperText="All time form visits"
              value={visits.toLocaleString() ?? "0"}
              loading={false}
              className="border-0 shadow-sm ring-1 ring-border/70"
            />
            <StatsCard
              title="total submissions"
              icon={
                <FaWpforms className="size-10 rounded-xl bg-amber-50 p-2 text-amber-600" />
              }
              helperText="All time form submissions"
              value={submissions.toLocaleString() ?? "0"}
              loading={false}
              className="border-0 shadow-sm ring-1 ring-border/70"
            />
            <StatsCard
              title="Submission Rate"
              icon={
                <HiCursorClick className="size-10 rounded-xl bg-emerald-50 p-2 text-emerald-600" />
              }
              helperText="Percentage of visits that submit"
              value={formatPercent(submissionRate)}
              loading={false}
              className="border-0 shadow-sm ring-1 ring-border/70"
            />

            <StatsCard
              title="Bounce Rate"
              icon={
                <TbArrowBounce className="size-10 rounded-xl bg-rose-50 p-2 text-rose-600" />
              }
              helperText="Visits that leave without submitting"
              value={formatPercent(bounceRate)}
              loading={false}
              className="border-0 shadow-sm ring-1 ring-border/70"
            />
          </div>
        </div>
        <div className="container pt-10">
          <SubmissionTable id={formId} />
        </div>
      </>
    </Suspense>
  );
}


function SubmissionTable({ id }: { id: number }) {

  return (
    <h1 className="text-2xl font-bold my-4">
      Submissions
    </h1>
  )
}