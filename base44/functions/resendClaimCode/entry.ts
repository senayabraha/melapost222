import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import twilio from 'npm:twilio@5.3.0';

const EXPIRY_MINUTES = 10;
const MAX_RESENDS = 3;

function generate6DigitCode() {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return (100000 + (buf[0] % 900000)).toString();
}

function isEmail(val) {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val);
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const [user, body] = await Promise.all([
      base44.auth.me().catch(() => null),
      req.json(),
    ]);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { postId } = body;
    if (!postId) return Response.json({ error: 'Missing postId' }, { status: 400 });

    const [tokens, post] = await Promise.all([
      base44.asServiceRole.entities.ClaimToken.filter({ post_id: postId }),
      base44.asServiceRole.entities.Post.get(postId),
    ]);

    if (!tokens || tokens.length === 0) {
      return Response.json(
        { error: 'No active claim session. Please start over.' },
        { status: 400 }
      );
    }

    const token = tokens[0];

    // Verify the requester owns this claim session
    if (token.claimant_email !== user.email) {
      return Response.json({ error: 'Unauthorized for this claim session.' }, { status: 403 });
    }

    if ((token.resend_count || 0) >= MAX_RESENDS) {
      return Response.json({ error: 'Maximum resend attempts reached.' }, { status: 400 });
    }

    const code = generate6DigitCode();
    const expiry = new Date(Date.now() + EXPIRY_MINUTES * 60 * 1000).toISOString();
    const contact = token.contact;
    const isEmailContact = isEmail(contact);

    // Update token BEFORE sending
    await base44.asServiceRole.entities.ClaimToken.update(token.id, {
      code,
      expiry,
      resend_count: (token.resend_count || 0) + 1,
      attempt_count: 0,
    });

    try {
      if (isEmailContact) {
        await base44.integrations.Core.SendEmail({
          from_name: 'Melapost',
          to: contact,
          subject: `${code} is your Melapost verification code`,
          body: `<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px">
  <h2 style="color:#1a1a1a">New Verification Code</h2>
  <p>Your new code to claim <strong>${post.title}</strong>:</p>
  <div style="font-size:40px;font-weight:700;letter-spacing:10px;color:#166534;background:#f0fdf4;border:2px solid #bbf7d0;border-radius:12px;padding:20px;text-align:center;margin:24px 0">${code}</div>
  <p style="color:#6b7280;font-size:14px">Expires in ${EXPIRY_MINUTES} minutes.</p>
</div>`,
        });
      } else {
        const client = twilio(
          Deno.env.get('TWILIO_ACCOUNT_SID'),
          Deno.env.get('TWILIO_AUTH_TOKEN')
        );
        await client.messages.create({
          body: `Your new Melapost verification code is: ${code}. It expires in ${EXPIRY_MINUTES} minutes.`,
          from: Deno.env.get('TWILIO_PHONE_NUMBER'),
          to: contact,
        });
      }
    } catch (sendErr) {
      console.error('Failed to resend verification code:', sendErr);
      return Response.json(
        { error: 'Failed to send verification code. Please try again.' },
        { status: 500 }
      );
    }

    return Response.json({
      sent: true,
      resendCount: (token.resend_count || 0) + 1,
    });
  } catch (err) {
    console.error('resendClaimCode error:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
});