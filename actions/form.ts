"use server";
import prisma from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import { FormSchemaType, formSchema } from "@/schema/form";
import { refresh } from "next/cache";
import { notFound, redirect } from "next/navigation";

export async function GetFormStats() {
  const user = await currentUser();
  if (!user) {
    redirect("/sign-in");
  }

  const stats = await prisma.form.aggregate({
    where: {
      userId: user.id,
    },
    _sum: {
      visits: true,
      submissions: true,
    },
  });

  const visits = stats._sum.visits || 0;
  const submissions = stats._sum.submissions || 0;
  const submissionRate = visits > 0 ? (submissions / visits) * 100 : 0;
  const bounceRate = 100 - submissionRate;

  return {
    visits,
    submissions,
    submissionRate,
    bounceRate,
  };
}

export async function CreateForm(data: FormSchemaType) {
  const validation = formSchema.safeParse(data);
  if (!validation.success) {
    throw new Error("Invalid form data");
  }

  const user = await currentUser();
  if (!user) {
    redirect("/sign-in");
  }

  const { name, description } = validation.data;

  const form = await prisma.form.create({
    data: {
      name,
      description,
      userId: user.id,
    },
  });

  if (!form) {
    throw new Error("Form creation failed");
  }

  refresh();
  return form.id;
}

export async function GetForms() {
  const user = await currentUser();
  if (!user) {
    redirect("/sign-in");
  }

  return await prisma.form.findMany({
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function DeleteForm(id: number) {
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new Error("Invalid form ID");
  }

  const user = await currentUser();
  if (!user) {
    redirect("/sign-in");
  }

  const deleted = await prisma.$transaction(async (tx) => {
    const form = await tx.form.findFirst({
      where: {
        id,
        userId: user.id,
      },
      select: {
        id: true,
      },
    });

    if (!form) {
      return false;
    }

    await tx.formSubmissions.deleteMany({
      where: {
        formId: form.id,
      },
    });
    await tx.form.delete({
      where: {
        id: form.id,
        userId: user.id,
      },
    });

    return true;
  });

  if (!deleted) {
    return { success: false as const, message: "Form not found." };
  }

  refresh();
  return { success: true as const };
}

export async function GetFormById(id: number) {
  const user = await currentUser();
  if (!user) {
    redirect("/sign-in");
  }

  const form = await prisma.form.findFirst({
    where: {
      id,
      userId: user.id,
    },
  });

  if (!form) {
    notFound();
  }

  return form;
}

export async function UpdateFormContent(id: number, jsonContent: string) {
  const user = await currentUser();
  if (!user) {
    redirect("/sign-in");
  }
  return await prisma.form.update({
    where: {
      userId: user.id,
      id: id,
    },
    data: {
      content: jsonContent,
    },
  });
}

export async function PublishForm(id: number) {
  const user = await currentUser();
  if (!user) {
    redirect("/sign-in");
  }

  return await prisma.form.update({
    where: {
      userId: user.id,
      id: id,
    },
    data: {
      published: true,
    },
  });
}

export async function GetFormByShareUrl(fromUrl: string) {
  return await prisma.form.update({
    select: {
      content: true,
    },
    data: {
      visits: {
        increment: 1,
      },
    },
    where: {
      shareUrl: fromUrl,
      published: true,
    },
  });
}

export async function SubmitForm(formUrl: string, jsonContent: string) {
  return await prisma.form.update({
    data: {
      submissions: {
        increment: 1,
      },
      FormSubmissions: {
        create: {
          content: jsonContent,
        },
      },
    },
    where: {
      shareUrl: formUrl,
      published: true,
    },
  });
}

export async function GetFormWithSubmissions(id: number) {
  const user = await currentUser();
  if (!user) {
    redirect("/sign-in");
  }

  return await prisma.form.findUnique({
    where: {
      id,
    },
    include: {
      FormSubmissions: true,
    },
  });
}
