// GET /api/apps/[appId]/iap — 获取内购列表
// POST — 创建内购
import { NextRequest, NextResponse } from 'next/server';
import { listInAppPurchases, createInAppPurchase } from '@/lib/asc-api/iap';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ appId: string }> }
) {
  try {
    const { appId } = await params;
    const iaps = await listInAppPurchases(appId);

    const formatted = iaps.map((iap) => ({
      id: iap.id,
      name: iap.attributes.name,
      productId: iap.attributes.productId,
      type: iap.attributes.inAppPurchaseType,
      state: iap.attributes.state,
    }));

    return NextResponse.json({ inAppPurchases: formatted });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch IAPs' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ appId: string }> }
) {
  try {
    const { appId } = await params;
    const body = await request.json();

    const result = await createInAppPurchase(appId, {
      name: body.name,
      productId: body.productId,
      inAppPurchaseType: body.type,
      reviewNote: body.reviewNote,
    });

    return NextResponse.json({
      id: result.data.id,
      name: result.data.attributes.name,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create IAP' },
      { status: 500 }
    );
  }
}
