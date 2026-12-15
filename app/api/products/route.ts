import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// TODO: unused right now, nothing calls this — remove or wire up
export async function GET() {
  const products = await db.product.findMany({
    orderBy: { category: "asc" },
  });

  return NextResponse.json(products);
}
