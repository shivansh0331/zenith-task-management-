import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const tasks = await prisma.task.findMany({
      where: { userId: user.userId },
      orderBy: [
        { status: 'asc' },
        { order: 'asc' },
      ],
    });
    
    return NextResponse.json(tasks);
  } catch (error: any) {
    console.error('Error fetching tasks from database:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tasks from database', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, description, priority, status, dueDate } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'Task title is required' }, { status: 400 });
    }

    // Determine order by counting existing tasks in this status column for this user
    const count = await prisma.task.count({
      where: {
        status,
        userId: user.userId,
      },
    });

    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        description: description || '',
        priority: priority || 'Medium',
        status: status || 'Todo',
        dueDate: dueDate || new Date().toISOString().split('T')[0],
        order: count,
        userId: user.userId,
      },
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error: any) {
    console.error('Error creating task in database:', error);
    return NextResponse.json(
      { error: 'Failed to create task', details: error.message },
      { status: 500 }
    );
  }
}
