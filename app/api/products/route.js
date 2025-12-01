import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

// GET all products
export async function GET() {
  try {
    const products = await prisma.product.findMany();
    return NextResponse.json(products);
  } catch (error) {
    console.error("PRODUCT GET ERROR:", error);
    return NextResponse.json({ message: "Error fetching products" }, { status: 500 });
  }
}

// CREATE product
export async function POST(req) {
  try {
    const { name, price } = await req.json();

    if (!name || !price) {
      return NextResponse.json({ message: "Missing fields" }, { status: 400 });
    }

    const newProduct = await prisma.product.create({
      data: {
        name,
        price: Number(price),
      },
    });

    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    console.error("PRODUCT CREATE ERROR:", error);
    return NextResponse.json({ message: "Create failed" }, { status: 500 });
  }
}
