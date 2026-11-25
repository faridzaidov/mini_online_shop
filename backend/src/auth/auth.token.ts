import { errors, jwtVerify, SignJWT } from 'jose';

const algorithm = 'HS256';
const issuer = 'mini-onlayn-magaza';
const audience = 'mini-onlayn-magaza-api';
const uuidPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

function getSecret() {
  const secret = Buffer.from(process.env.JWT_SECRET ?? '', 'utf8');
  if (secret.length < 32) {
    throw new Error('JWT_SECRET ən azı 32 bayt olmalıdır.');
  }

  return secret;
}

export function signAccessToken(userId: string) {
  return new SignJWT({})
    .setProtectedHeader({ alg: algorithm })
    .setSubject(userId)
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(getSecret());
}

export async function verifyAccessToken(token: string) {
  const secret = getSecret();

  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: [algorithm],
      issuer,
      audience,
      requiredClaims: ['sub', 'iat', 'exp'],
    });

    return payload.sub && uuidPattern.test(payload.sub) ? payload.sub : null;
  } catch (error) {
    if (error instanceof errors.JOSEError) return null;
    throw error;
  }
}
