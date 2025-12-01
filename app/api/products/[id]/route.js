import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// helper แปลง param id
function parseId(params) {
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return id;
}

// GET /api/products/:id
export async function GET(_req, { params }) {
  const id = parseId(params);
  if (!id) {
    return NextResponse.json({ message: "Invalid id" }, { status: 400 });
  }

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    return NextResponse.json({ message: "Product not found" }, { status: 404 });
  }

  return NextResponse.json(product);
}

// PUT /api/products/:id
export async function PUT(req, { params }) {
  const id = parseId(params);
  if (!id) {
    return NextResponse.json({ message: "Invalid id" }, { status: 400 });
  }

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ message: "Product not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const { name, price, description, imageUrl } = body;

    const updated = await prisma.product.update({
      where: { id },
      data: {
        name: name ?? existing.name,
        price: price !== undefined ? parseFloat(price) : existing.price,
        description: description ?? existing.description,
        imageUrl: imageUrl ?? existing.imageUrl,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/products/:id error:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}

// DELETE /api/products/:id
export async function DELETE(_req, { params }) {
  const id = parseId(params);
  if (!id) {
    return NextResponse.json({ message: "Invalid id" }, { status: 400 });
  }

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ message: "Product not found" }, { status: 404 });
  }

  await prisma.product.delete({ where: { id } });

  return NextResponse.json({ message: "Deleted" });
}
