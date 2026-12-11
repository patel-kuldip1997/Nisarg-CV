import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const skills = await prisma.skill.findMany({
      include: { category: true },
      orderBy: [{ order: 'asc' }, { level: 'desc' }],
    });
    return NextResponse.json(skills);
  } catch (error) {
    console.error('Failed to fetch skills:', error);
    return NextResponse.json({ error: 'Failed to fetch skills' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const categoryId = parseInt(String(data.categoryId), 10);
    const level = parseInt(String(data.level ?? 80), 10);
    const order = parseInt(String(data.order ?? 0), 10);

    if (!data.name || isNaN(categoryId)) {
      return NextResponse.json({ error: 'Skill name and valid category are required' }, { status: 400 });
    }

    const newData = await prisma.skill.create({
      data: {
        name: String(data.name).trim(),
        level: isNaN(level) ? 80 : Math.min(100, Math.max(0, level)),
        categoryId,
        technologies: data.technologies ? String(data.technologies) : '',
        icon: data.icon ? String(data.icon) : '',
        order: isNaN(order) ? 0 : order,
      },
      include: { category: true },
    });
    return NextResponse.json(newData, { status: 201 });
  } catch (error) {
    console.error('Failed to create skill:', error);
    return NextResponse.json({ error: 'Failed to create skill' }, { status: 500 });
  }
}
