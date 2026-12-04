import { GetFormStats, GetForms } from "@/actions/form";
import CreateFormBtn from "@/components/CreateFormBtn";
import DeleteFormButton from "@/components/DeleteFormButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistance } from "date-fns";
import Link from "next/link";
import { ReactNode, Suspense } from "react";
import { BiRightArrowAlt } from "react-icons/bi";
import { FaEdit, FaWpforms } from "react-icons/fa";
import { HiCursorClick } from "react-icons/hi";
import { LuView } from "react-icons/lu";
import { TbArrowBounce } from "react-icons/tb";
import { Form } from "../generated/prisma/browser";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 pb-12 pt-4 sm:px-8 lg:px-10">
      <Suspense fallback={<StatsCards loading />}>
        <CardStatsWrapper />
      </Suspense>
      <Separator className="my-8 opacity-60" />
      <div className="mb-6">
        <h2 className="text-3xl font-semibold tracking-tight text-foreground">
          Your Forms
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Create, manage, and review your forms.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid w-full grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            <CreateFormBtn />
            {[1, 2, 3, 4].map((i) => (
              <FormCardSkeleton key={i} />
            ))}
          </div>
        }
      >
        <FormCards />
      </Suspense>
    </div>
  );
}

async function CardStatsWrapper() {
  const stats = await GetFormStats();
  return <StatsCards loading={false} data={stats} />;
}

interface StatsCardsProps {
  data?: Awaited<ReturnType<typeof GetFormStats>>;
  loading: boolean;
}

function StatsCards({ data, loading }: StatsCardsProps) {
  const formatPercent = (value: number | undefined) =>
    `${(value ?? 0).toFixed(1)} %`;

  return (
    <div className="grid w-full grid-cols-1 gap-4 pt-5 sm:grid-cols-2 xl:grid-cols-4">
      <StatsCard
        title="total visits"
        icon={
          <LuView className="size-10 rounded-xl bg-blue-50 p-2 text-blue-600" />
        }
        helperText="All time form visits"
        value={data?.visits.toLocaleString() ?? "0"}
        loading={loading}
        className="border-0 shadow-sm ring-1 ring-border/70"
      />
      <StatsCard
        title="total submissions"
        icon={
          <FaWpforms className="size-10 rounded-xl bg-amber-50 p-2 text-amber-600" />
        }
        helperText="All time form submissions"
        value={data?.submissions.toLocaleString() ?? "0"}
        loading={loading}
        className="border-0 shadow-sm ring-1 ring-border/70"
      />
      <StatsCard
        title="Submission Rate"
        icon={
          <HiCursorClick className="size-10 rounded-xl bg-emerald-50 p-2 text-emerald-600" />
        }
        helperText="Percentage of visits that submit"
        value={formatPercent(data?.submissionRate)}
        loading={loading}
        className="border-0 shadow-sm ring-1 ring-border/70"
      />

      <StatsCard
        title="Bounce Rate"
        icon={
          <TbArrowBounce className="size-10 rounded-xl bg-rose-50 p-2 text-rose-600" />
        }
        helperText="Visits that leave without submitting"
        value={formatPercent(data?.bounceRate)}
        loading={loading}
        className="border-0 shadow-sm ring-1 ring-border/70"
      />
    </div>
  );
}

export function StatsCard({
  title,
  value,
  helperText,
  className,
  loading,
  icon,
}: {
  title: string;
  loading: boolean;
  helperText: string;
  className: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="mt-1 text-3xl font-semibold tracking-tight text-foreground">
          {loading && (
            <Skeleton>
              <span className="opacity-0 ">0</span>
            </Skeleton>
          )}
          {!loading && value}
        </div>
        <p className="pt-1.5 text-xs text-muted-foreground">{helperText}</p>
      </CardContent>
    </Card>
  );
}

 export function FormCardSkeleton() {
  return (
    <Skeleton className="h-[190px] w-full rounded-2xl border border-border/70" />
  );
}

async function FormCards() {
  const forms = await GetForms();

  return (
    <div className="grid w-full grid-cols-1 gap-5 pt-1 md:grid-cols-2 lg:grid-cols-3">
      <CreateFormBtn />
      {forms.map((form) => (
        <FormCard key={form.id} form={form} />
      ))}
    </div>
  );
}

export function FormCard({ form }: { form: Form }) {
  return (
    <Card className="h-[190px] rounded-2xl border-0 shadow-sm ring-1 ring-border/70 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-foreground/[0.06]">
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="min-w-0">
          <CardTitle className="truncate font-bold">{form.name}</CardTitle>
          <CardDescription className="mt-1 flex items-center justify-between gap-3 text-xs text-muted-foreground">
            {formatDistance(form.createdAt, new Date(), { addSuffix: true })}
            {!form.published && (
              <span className="flex items-center gap-2">
                <LuView className="mr-1 h-4 w-4 text-muted-foreground" />
                <span>{form.visits.toLocaleString()}</span>
                <FaWpforms className="mr-1 h-4 w-4 text-muted-foreground" />
                <span>{form.submissions.toLocaleString()}</span>
              </span>
            )}
          </CardDescription>
        </div>
        <Badge
          variant="outline"
          className={
            form.published
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-amber-200 bg-amber-50 text-amber-700"
          }
        >
          {form.published ? "Published" : "Draft"}
        </Badge>
      </CardHeader>

      <CardContent className="h-[20px] truncate text-sm text-muted-foreground">
        {form.description || "No description provided"}
      </CardContent>
      <CardFooter className="mt-auto flex items-center justify-between gap-2 text-xs text-muted-foreground">
        {form.published ? (
          <Button
            nativeButton={false}
            render={<Link href={`/forms/${form.id}`} />}
          >
            View submissions <BiRightArrowAlt />
          </Button>
        ) : (
          <Button
            nativeButton={false}
            render={<Link href={`/builder/${form.id}`} />}
          >
            Edit form <FaEdit />
          </Button>
        )}
        <DeleteFormButton formId={form.id} formName={form.name} />
      </CardFooter>
    </Card>
  );
}
