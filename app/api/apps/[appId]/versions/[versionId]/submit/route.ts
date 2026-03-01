// POST /api/apps/[appId]/versions/[versionId]/submit — 提交版本审核
import { NextRequest, NextResponse } from 'next/server';
import { submitForReview } from '@/lib/asc-api/versions';

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ appId: string; versionId: string }> }
) {
  try {
    const { versionId } = await params;
    await submitForReview(versionId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to submit for review' },
      { status: 500 }
    );
  }
}
