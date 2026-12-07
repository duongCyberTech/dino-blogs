import {
  createHmac,
  timingSafeEqual
} from 'crypto';

export function hashToken(token: string, secret: string): string {
  return createHmac('sha256', secret).update(token).digest('hex');
}

export function verifyToken(
  token: string,
  expectedHash: string,
  secret: string
): boolean {
  const actualHash = hashToken(token, secret);
  const actualHashBuffer = Buffer.from(actualHash, 'hex');
  const expectedHashBuffer = Buffer.from(expectedHash, 'hex');
  return actualHashBuffer.length === expectedHashBuffer.length && timingSafeEqual(actualHashBuffer, expectedHashBuffer);
}
