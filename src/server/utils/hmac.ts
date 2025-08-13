import crypto from 'crypto';

/**
 * Verify HMAC signature for a payload
 * @param payload The payload to verify
 * @param signature The signature to verify against
 * @param apiSecret The API secret to verify the signature with
 * @returns boolean True if signature is valid, false otherwise
 */
export function verifyHmacSignature(
  payload: any,
  signature: string,
  apiSecret: string
): boolean {
  try {
    // Validate that the signature is a valid hex string
    if (!/^[a-f0-9]+$/i.test(signature)) {
      console.error('Invalid signature format: not a hex string');
      return false;
    }

    // Create the expected signature using the same method as the PHP implementation
    const expectedSignature = crypto
      .createHmac('sha256', apiSecret)
      .update(JSON.stringify(payload))
      .digest('hex');

    // Compare signatures using constant-time comparison to prevent timing attacks
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  } catch (error) {
    console.error('Error verifying HMAC signature:', error);
    return false;
  }
}

/**
 * Get the HMAC signature for a payload (for testing purposes)
 * @param payload The payload to sign
 * @param apiSecret The API secret to sign the payload with
 * @returns string The HMAC signature
 */
export function getHmacSignature(payload: any, apiSecret: string): string {
  return crypto
    .createHmac('sha256', apiSecret)
    .update(JSON.stringify(payload))
    .digest('hex');
}
