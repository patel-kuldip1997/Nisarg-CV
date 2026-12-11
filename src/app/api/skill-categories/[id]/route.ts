import { NextResponse, NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const catId = parseInt(id, 10);
    if (isNaN(catId)) {
      return NextResponse.json({ error: 'Invalid category ID' }, { status: 400 });
    }

    const data = await request.json();
    const order = parseInt(String(data.order ?? 0), 10);

    if (!data.name || !String(data.name).trim()) {
      return NextResponse.json({ error: 'Category name is required' }, { status: 400 });
    }

    const updated = await prisma.skillCategory.update({
      where: { id: catId },
      data: {
        name: String(data.name).trim(),
        order: isNaN(order) ? 0 : order,
      },
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error('Failed to update category:', error);
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const catId = parseInt(id, 10);
    if (isNaN(catId)) {
      return NextResponse.json({ error: 'Invalid category ID' }, { status: 400 });
    }
    await prisma.skillCategory.delete({
      where: { id: catId },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete category:', error);
    return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 });
  }
}
