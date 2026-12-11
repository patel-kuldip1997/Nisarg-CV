import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await prisma.education.delete({ where: { id: parseInt(id, 10) } });
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Failed to delete education:", error);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const data = await request.json();
    const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, ...cleanData } = data;
    const updated = await prisma.education.update({
      where: { id: parseInt(id, 10) },
      data: cleanData,
    });
    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("Failed to update education:", error);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}
