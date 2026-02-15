const COLORS = {
  primary: '#0c4066',
  secondary: '#f0622b',
  white: '#ffffff',
  lightGray: '#f5f5f5',
  mediumGray: '#718096',
  darkGray: '#333333',
} as const;

const FONT_STACK = "'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";
const BODY_FONT_STACK = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

export function buildEmailHtml(subject: string, body: string): string {
  const currentYear = new Date().getFullYear();

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>${subject}</title>
  <style>
    body, table, td, p, a, li, blockquote {
      -webkit-text-size-adjust: 100%;
      -ms-text-size-adjust: 100%;
    }
    table, td {
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }
    body {
      margin: 0 !important;
      padding: 0 !important;
      width: 100% !important;
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: ${COLORS.lightGray}; font-family: ${BODY_FONT_STACK};">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: ${COLORS.lightGray};">
    <tr>
      <td align="center" style="padding: 20px 10px;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width: 600px; margin: 0 auto;">

          <!-- Header -->
          <tr>
            <td>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: ${COLORS.primary}; border-radius: 8px 8px 0 0;">
                <tr>
                  <td align="center" style="padding: 30px 20px;">
                    <span style="font-family: ${FONT_STACK}; font-size: 28px; font-weight: 700; color: ${COLORS.white};">Rink</span><span style="font-family: ${FONT_STACK}; font-size: 28px; font-weight: 700; color: ${COLORS.secondary};">Link</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: ${COLORS.white}; border-radius: 0 0 8px 8px;">
                <tr>
                  <td style="padding: 30px 40px;">
                    <div style="font-family: ${BODY_FONT_STACK}; font-size: 16px; line-height: 1.6; color: ${COLORS.darkGray};">
                      ${body}
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 20px 40px; text-align: center;">
              <p style="margin: 0 0 8px 0; font-family: ${BODY_FONT_STACK}; font-size: 12px; color: ${COLORS.mediumGray};">
                Sent via RinkLink
              </p>
              <p style="margin: 0; font-family: ${BODY_FONT_STACK}; font-size: 12px; color: ${COLORS.mediumGray};">
                &copy; ${currentYear} RinkLink. All rights reserved.
              </p>
              <p style="margin: 8px 0 0 0; font-family: ${BODY_FONT_STACK}; font-size: 11px;">
                <a href="{{unsubscribe_url}}" style="color: ${COLORS.mediumGray}; text-decoration: underline;">Unsubscribe</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}
