import { GetFormById, GetFormWithSubmissions } from "@/actions/form";
import FormBuilder from "@/components/FormBuilder";
import { notFound } from "next/navigation";
import { ReactNode, Suspense } from "react";
import Loading from "./loading";
import VisitBtn from "@/components/VisitBtn";
import FormShareLink from "@/components/FormShareLink";
import { StatsCard } from "../../page";

import { LuView } from "react-icons/lu";
import { FaWpforms } from "react-icons/fa";
import { HiCursorClick } from "react-icons/hi";
import { TbArrowBounce } from "react-icons/tb";
import { ElementType, FormElementInstance } from "@/components/FormElement";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDistance } from "date-fns";

export default async function FormDetailPage({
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
        <div className="py-10 mx-4 border-t border-b border-muted ">
          <div className="flex justify-between">
            <h1 className="text-4xl font-bold truncate">{form.name}</h1>
            <VisitBtn shareUrl={form.shareUrl} />
          </div>
        </div>
        <div className="py-4 border-b border-muted">
          <div className="px-4 flex gap-2 items-center justify-between">
            <FormShareLink shareUrl={form.shareUrl} />
          </div>
        </div>
        <div className="w-full pt-8 gap-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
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
        <div className="pt-8">
          <SubmissionTable id={formId} />
        </div>
      </>
    </Suspense>
  );
}

type Row = { [key: string]: string } & {
  submittedAt: Date;
};

async function SubmissionTable({ id }: { id: number }) {
  const form = await GetFormWithSubmissions(id);

  if (!form) {
    throw new Error("Form not found");
  }

  const formElements = JSON.parse(form.content) as FormElementInstance[];

  const columns: {
    id: string;
    label: string;
    required: boolean;
    type: ElementType;
  }[] = [];

  formElements.forEach((element) => {
    switch (element.type) {
      case "TextField":
        columns.push({
          id: element.id,
          label: element.extraAttributes?.label as string,
          required: element.extraAttributes?.required as boolean,
          type: element.type,
        });
        break;
      default:
        break;
    }
  });

  const rows: Row[] = [];
  form.FormSubmissions.forEach((submission) => {
    const content = JSON.parse(submission.content);

    rows.push({
      ...content,
      submittedAt: submission.createdAt,
    });
  });

  return (
    <Suspense fallback={<Loading />}>
      <h1 className="text-2xl font-bold my-4">Submissions</h1>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.id} className="uppercase">
                  {column.label}
                </TableHead>
              ))}
              <TableHead className="text-muted-foreground text-right uppercase">
                Submitted At
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {rows.map((row, index) => (
              <TableRow key={index}>
                {" "}
                {columns.map((column) => (
                  <RowCell
                    key={column.id}
                    type={column.type}
                    value={row[column.id]}
                  />
                ))}
                <TableCell className="text-muted-foreground text-right">
                  {formatDistance(row.submittedAt, new Date(), {
                    addSuffix: true,
                  })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Suspense>
  );
}

function RowCell({ type, value }: { type: ElementType; value: string }) {
  const node: ReactNode = value;
  return <TableCell>{node}</TableCell>;
}
