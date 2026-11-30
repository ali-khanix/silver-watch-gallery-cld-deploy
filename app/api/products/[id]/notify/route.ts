import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// GET: is the current user subscribed to this product's back-in-stock alert?
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ loggedIn: false, subscribed: false });

  const sub = await prisma.stockSubscription.findUnique({
    where: { productId_userId: { productId: id, userId: user.id } },
  });
  return NextResponse.json({ loggedIn: true, subscribed: !!sub });
}

// POST: subscribe (idempotent). Requires a logged-in user.
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "ابتدا وارد حساب کاربری شوید" },
      { status: 401 }
    );
  }

  const product = await prisma.product.findUnique({
    where: { id },
    select: { id: true, inStock: true },
  });
  if (!product) {
    return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });
  }
  if (product.inStock) {
    return NextResponse.json(
      { error: "این محصول هم اکنون موجود است" },
      { status: 400 }
    );
  }

  await prisma.stockSubscription.upsert({
    where: { productId_userId: { productId: id, userId: user.id } },
    create: { productId: id, userId: user.id },
    update: {},
  });
  return NextResponse.json({ subscribed: true });
}

// DELETE: unsubscribe.
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "ابتدا وارد حساب کاربری شوید" },
      { status: 401 }
    );
  }
  await prisma.stockSubscription.deleteMany({
    where: { productId: id, userId: user.id },
  });
  return NextResponse.json({ subscribed: false });
}