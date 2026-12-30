import { prisma } from "@/lib/prisma";
import { Prisma } from "@/lib/generated/prisma/client";
import { NextResponse } from "next/server";
import { toLatinDigits } from "@/lib/bidi";
import { notifyBackInStock } from "@/lib/sms";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });
  }
  return NextResponse.json(product);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await req.json();
  const {
    name,
    slug,
    shortDescription,
    description,
    metaTitle,
    metaDescription,
    imageAlts,
    faqs,
    price,
    offer,
    gender,
    colors,
    features,
    images,
    categoryId,
    brandId,
    inStock,
  } = body;

  if (!name || !slug || !price || !categoryId) {
    return NextResponse.json(
      { error: "فیلدهای الزامی را پر کنید" },
      { status: 400 },
    );
  }

  try {
    const before = await prisma.product.findUnique({
      where: { id },
      select: { inStock: true },
    });
    const product = await prisma.product.update({
      where: { id },
      data: {
        name: toLatinDigits(name),
        slug,
        shortDescription,
        description,
        metaTitle: metaTitle?.trim() || null,
        metaDescription: metaDescription?.trim() || null,
        imageAlts:
          imageAlts && Object.keys(imageAlts).length
            ? imageAlts
            : Prisma.DbNull,
        faqs: Array.isArray(faqs) && faqs.length ? faqs : Prisma.DbNull,
        price: Number(price),
        offer: offer ? Number(offer) : null,
        gender: gender || null,
        colors: Array.isArray(colors) ? colors : [],
        features,
        images,
        categoryId,
        brandId: brandId || null,
        inStock: inStock ?? true,
      },
    });
    // Out of stock -> in stock: tell the users who asked to be notified.
    if (before && !before.inStock && product.inStock) {
      await notifyBackInStock(product.id);
    }
    return NextResponse.json(product);
  } catch {
    return NextResponse.json(
      { error: "این اسلاگ قبلا استفاده شده یا محصول یافت نشد" },
      { status: 409 },
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });
  }
}
