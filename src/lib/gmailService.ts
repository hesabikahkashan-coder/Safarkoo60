import { getAccessToken } from './firebase';

interface SendRideEmailParams {
  toEmail: string;
  passengerName: string;
  driverName: string;
  pickup: string;
  destination: string;
  fare: number;
  tripId: string;
}

/**
 * Encodes a string to web-safe character variant Base64Url
 */
function base64UrlEncode(str: string): string {
  // First encode to base64 using raw binary btoa to support UTF-8 characters safely
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = btoa(binary);
  return base64
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/**
 * Sends a stylized ride receipt email on behalf of the user using Gmail API
 */
export async function sendSafarKoReceipt({
  toEmail,
  passengerName,
  driverName,
  pickup,
  destination,
  fare,
  tripId,
}: SendRideEmailParams): Promise<boolean> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Google Workspace access token is not available. Please sign in first.');
  }

  // Construct MIME body (HTML)
  const subject = `SafarKo Ride Receipt • Trip #${tripId.slice(-5).toUpperCase()}`;
  const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 500px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; padding: 24px; color: #1e293b; background-color: #ffffff;">
      <div style="text-align: center; border-bottom: 2px solid #00C853; padding-bottom: 16px; margin-bottom: 20px;">
        <span style="font-size: 32px; vertical-align: middle;">🏍️</span>
        <h1 style="color: #0D47A1; margin: 4px 0 0 0; font-size: 24px; font-weight: 800; display: inline-block;">SafarKo</h1>
        <p style="font-size: 11px; color: #64748b; margin: 2px 0 0 0; text-transform: uppercase; letter-spacing: 1px;">Kabul Ride Receipt</p>
      </div>

      <p style="font-size: 14px; line-height: 1.5;">سلام <strong>${passengerName}</strong>,</p>
      <p style="font-size: 14px; line-height: 1.5; color: #475569;">Your SafarKo urban motorcycle transit inside Kabul has been completed successfully. Here are your transaction invoice details:</p>

      <div style="background-color: #f8fafc; border-radius: 12px; padding: 16px; margin: 20px 0; border: 1px solid #f1f5f9;">
        <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 6px 0; color: #64748b;">Trip ID</td>
            <td style="padding: 6px 0; text-align: right; font-weight: bold; font-family: monospace;">#${tripId}</td>
          </tr>
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 6px 0; color: #64748b;">Motorcycle Captain</td>
            <td style="padding: 6px 0; text-align: right; font-weight: bold;">${driverName}</td>
          </tr>
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 6px 0; color: #64748b;">Pickup Point</td>
            <td style="padding: 6px 0; text-align: right; font-weight: 500;">${pickup}</td>
          </tr>
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 6px 0; color: #64748b;">Destination Point</td>
            <td style="padding: 6px 0; text-align: right; font-weight: 500;">${destination}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0 0 0; font-size: 15px; color: #0D47A1; font-weight: 700;">Ride Total</td>
            <td style="padding: 8px 0 0 0; text-align: right; font-size: 16px; color: #00C853; font-weight: 800;">${fare} AFN</td>
          </tr>
        </table>
      </div>

      <p style="font-size: 11px; text-align: center; color: #94a3b8; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">
        © 2026 SafarKo Technologies Inc. Level 3, Shahar-e-Naw, Kabul, Afghanistan.<br>
        Thank you for riding safely with us!
      </p>
    </div>
  `;

  // Create standard MIME RFC822 message blocks
  const emailMime = [
    `To: ${toEmail}`,
    `Subject: =?UTF-8?B?${btoa(encodeURIComponent(subject).replace(/%([0-9A-F]{2})/g, (match, p1) => String.fromCharCode(parseInt(p1, 16))))}?=`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    htmlContent,
  ].join('\r\n');

  const rawEncoded = base64UrlEncode(emailMime);

  // Send request using Gmail API
  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      raw: rawEncoded,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to dispatch email via Gmail integration.');
  }

  return true;
}
