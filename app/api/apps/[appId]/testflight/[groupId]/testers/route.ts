// GET /api/apps/[appId]/testflight/[groupId]/testers — 获取测试员列表
// POST — 添加测试员（单个或批量 CSV）
import { NextRequest, NextResponse } from 'next/server';
import { listBetaTesters, addBetaTester, bulkAddTesters } from '@/lib/asc-api/testflight';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ appId: string; groupId: string }> }
) {
  try {
    const { groupId } = await params;
    const testers = await listBetaTesters(groupId);

    const formatted = testers.map((t) => ({
      id: t.id,
      email: t.attributes.email,
      firstName: t.attributes.firstName || '',
      lastName: t.attributes.lastName || '',
      state: t.attributes.state,
    }));

    return NextResponse.json({ testers: formatted });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch testers' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ appId: string; groupId: string }> }
) {
  try {
    const { groupId } = await params;
    const body = await request.json();

    // 批量添加模式
    if (body.testers && Array.isArray(body.testers)) {
      const result = await bulkAddTesters(groupId, body.testers);
      return NextResponse.json(result);
    }

    // 单个添加
    const { email, firstName, lastName } = body;
    await addBetaTester(groupId, email, firstName, lastName);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to add tester' },
      { status: 500 }
    );
  }
}
