import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const data = await prisma.experience.findMany({
      orderBy: [{ order: 'asc' }, { id: 'desc' }],
    });
    return NextResponse.json(data);
  } catch (error) {
    console.error('Failed to fetch experience:', error);
    return NextResponse.json({ error: 'Failed to fetch experience' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const { id: _id, createdAt: _createdAt, ...cleanData } = data;
    const minItem = await prisma.experience.findFirst({ orderBy: { order: 'asc' } });
    const nextOrder = minItem ? Math.min(0, minItem.order - 1) : 0;

    const newData = await prisma.experience.create({
      data: {
        ...cleanData,
        order: typeof cleanData.order === 'number' ? cleanData.order : nextOrder,
      },
    });
    return NextResponse.json(newData, { status: 201 });
  } catch (error) {
    console.error('Failed to create experience:', error);
    return NextResponse.json({ error: 'Failed to create experience' }, { status: 500 });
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
        prisma.experience.update({
          where: { id: Number(id) },
          data: { order: index },
        })
      )
    );

    const updatedList = await prisma.experience.findMany({
      orderBy: [{ order: 'asc' }, { id: 'desc' }],
    });
    return NextResponse.json(updatedList, { status: 200 });
  } catch (error) {
    console.error('Failed to reorder experience:', error);
    return NextResponse.json({ error: 'Failed to reorder experience' }, { status: 500 });
  }
}
