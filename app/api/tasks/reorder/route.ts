import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser } from '@/lib/auth';

export async function PUT(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { tasks } = body; // Expects an array of: { id: string, status: string, order: number }

    if (!tasks || !Array.isArray(tasks)) {
      return NextResponse.json(
        { error: 'Invalid payload: Expects tasks array' },
        { status: 400 }
      );
    }

    // Verify that all tasks to be updated belong to the user
    const taskIds = tasks.map((t) => t.id);
    const userTasksCount = await prisma.task.count({
      where: {
        id: { in: taskIds },
        userId: user.userId,
      },
    });

    if (userTasksCount !== tasks.length) {
      return NextResponse.json(
        { error: 'Access denied: Attempted to reorder tasks belonging to another user' },
        { status: 403 }
      );
    }

    // Perform database updates atomically within a transaction
    await prisma.$transaction(
      tasks.map((taskItem: { id: string; status: string; order: number }) =>
        prisma.task.update({
          where: { id: taskItem.id },
          data: {
            status: taskItem.status,
            order: taskItem.order,
          },
        })
      )
    );

    return NextResponse.json({ success: true, message: 'Reordered successfully' });
  } catch (error: any) {
    console.error('Error batch reordering tasks in database:', error);
    return NextResponse.json(
      { error: 'Failed to reorder tasks', details: error.message },
      { status: 500 }
    );
  }
}
