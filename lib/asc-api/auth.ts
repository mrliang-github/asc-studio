// Apple API JWT 认证 — 生成 ES256 签名的 Token
// Apple 要求使用 ES256 算法（椭圆曲线数字签名）签名 JWT
// Token 有效期最长 20 分钟，这里设 18 分钟，提前 2 分钟刷新
import { SignJWT, importPKCS8 } from 'jose';
import { getCredentials, readPrivateKey } from '@/lib/config/credentials';

// 内存缓存：避免每次请求都重新签名
let cachedToken: string | null = null;
let tokenExpiresAt: number = 0;

// 生成 Apple API Token
export async function getToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);

  // 如果缓存的 Token 还有 2 分钟以上有效期，直接复用
  if (cachedToken && tokenExpiresAt - now > 120) {
    return cachedToken;
  }

  // 读取凭据
  const credentials = await getCredentials();
  if (!credentials) {
    throw new Error('No credentials configured');
  }

  // 读取 .p8 私钥文件
  const privateKeyPem = await readPrivateKey(credentials.privateKeyPath);

  // 将 PEM 格式的私钥导入为 CryptoKey 对象
  // PKCS8 是私钥的标准编码格式
  const privateKey = await importPKCS8(privateKeyPem, 'ES256');

  // Token 有效期 20 分钟（Apple 最大允许值）
  const expiresAt = now + 20 * 60;

  // 构造 JWT
  // iss: Issuer ID（Apple 分配的团队标识）
  // iat: 签发时间
  // exp: 过期时间
  // aud: 固定值 "appstoreconnect-v1"
  const token = await new SignJWT({})
    .setProtectedHeader({
      alg: 'ES256',        // 签名算法
      kid: credentials.keyId, // Key ID，告诉 Apple 用哪个公钥验证
      typ: 'JWT'
    })
    .setIssuer(credentials.issuerId)
    .setIssuedAt(now)
    .setExpirationTime(expiresAt)
    .setAudience('appstoreconnect-v1')
    .sign(privateKey);

  // 更新缓存
  cachedToken = token;
  tokenExpiresAt = expiresAt;

  return token;
}

// 清除缓存的 Token（断开连接时调用）
export function clearTokenCache(): void {
  cachedToken = null;
  tokenExpiresAt = 0;
}
