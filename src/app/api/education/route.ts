import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const data = await prisma.education.findMany({
      orderBy: [{ order: 'asc' }, { id: 'desc' }],
    });
    return NextResponse.json(data);
  } catch (error) {
    console.error('Failed to fetch education:', error);
    return NextResponse.json({ error: 'Failed to fetch education' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, ...cleanData } = data;
    const minItem = await prisma.education.findFirst({ orderBy: { order: 'asc' } });
    const nextOrder = minItem ? Math.min(0, minItem.order - 1) : 0;

    const newData = await prisma.education.create({
      data: {
        ...cleanData,
        order: typeof cleanData.order === 'number' ? cleanData.order : nextOrder,
      },
    });
    return NextResponse.json(newData, { status: 201 });
  } catch (error) {
    console.error('Failed to create education:', error);
    return NextResponse.json({ error: 'Failed to create education' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { orderedIds } = await request.json();
    if (!Array.isArray(orderedIds)) {
      return NextResponse.json({ error: 'orderedIds array is required' }, { status: 400 });
    }

    await prisma.$transaction(
      orderedIds.map((id: number, index: number) =>
        prisma.education.update({
          where: { id: Number(id) },
          data: { order: index },
        })
      )
    );

    const updatedList = await prisma.education.findMany({
      orderBy: [{ order: 'asc' }, { id: 'desc' }],
    });
    return NextResponse.json(updatedList, { status: 200 });
  } catch (error) {
    console.error('Failed to reorder education:', error);
    return NextResponse.json({ error: 'Failed to reorder education' }, { status: 500 });
  }
}
