import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const skillId = parseInt(id, 10);
    if (isNaN(skillId)) {
      return NextResponse.json({ error: "Invalid skill ID" }, { status: 400 });
    }
    await prisma.skill.delete({
      where: { id: skillId },
    });
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Failed to delete skill:", error);
    return NextResponse.json({ error: "Failed to delete skill" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const skillId = parseInt(id, 10);
    if (isNaN(skillId)) {
      return NextResponse.json({ error: "Invalid skill ID" }, { status: 400 });
    }

    const data = await request.json();
    const level = parseInt(String(data.level ?? 80), 10);
    const categoryId = parseInt(String(data.categoryId), 10);

    if (!data.name || !String(data.name).trim() || isNaN(categoryId)) {
      return NextResponse.json({ error: "Skill name and valid category are required" }, { status: 400 });
    }

    const updatedSkill = await prisma.skill.update({
      where: { id: skillId },
      data: {
        name: String(data.name).trim(),
        level: isNaN(level) ? 80 : Math.min(100, Math.max(0, level)),
        categoryId,
        technologies: data.technologies !== undefined ? String(data.technologies || "") : undefined,
        icon: data.icon !== undefined ? String(data.icon || "") : undefined,
      },
      include: { category: true },
    });
    return NextResponse.json(updatedSkill, { status: 200 });
  } catch (error) {
    console.error("Failed to update skill:", error);
    return NextResponse.json({ error: "Failed to update skill" }, { status: 500 });
  }
}
