// GET /api/certificates — 获取证书列表
import { NextResponse } from 'next/server';
import { listCertificates } from '@/lib/asc-api/provisioning';

export async function GET() {
  try {
    const certs = await listCertificates();
    const formatted = certs.map((c) => ({
      id: c.id,
      name: c.attributes.name,
      type: c.attributes.certificateType,
      displayName: c.attributes.displayName,
      expirationDate: c.attributes.expirationDate,
      serialNumber: c.attributes.serialNumber,
      platform: c.attributes.platform,
    }));
    return NextResponse.json({ certificates: formatted });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch certificates' },
      { status: 500 }
    );
  }
}
