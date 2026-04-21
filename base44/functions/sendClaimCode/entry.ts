import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import twilio from 'npm:twilio@5.3.0';

const EXPIRY_MINUTES = 10;

function normalizeEmail(val) {
  return val.replace(/\s+/g, '').toLowerCase();
}

function normalizePhone(val) {
  const cleaned = val.replace(/[^\d+]/g, '');
  if (cleaned.startsWith('+')) return cleaned;
  if (cleaned.length === 10) return `+1${cleaned}`;
  if (cleaned.length === 11 && cleaned.startsWith('1')) return `+${cleaned}`;
  return cleaned;
}

function isEmail(val) {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val);
}

function generate6DigitCode() {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return (100000 + (buf[0] % 900000)).toString();
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const [userResult, body] = await Promise.all([
      base44.auth.me().catch(() => null),
      req.json(),
    ]);
    if (!userResult) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const user = userResult;

    const { postId, contact } = body;
    if (!postId || !contact) {
      return Response.json({ error: 'Missing postId or contact' }, { status: 400 });
    }

    const trimmedContact = contact.trim();
    const inputIsEmail = isEmail(trimmedContact);
    const normalizedInput = inputIsEmail
      ? normalizeEmail(trimmedContact)
      : normalizePhone(trimmedContact);

    const [post, existing] = await Promise.all([
      base44.asServiceRole.entities.Post.get(postId),
      base44.asServiceRole.entities.ClaimToken.filter({ post_id: postId }),
    ]);

    if (!post) return Response.json({ error: 'Post not found' }, { status: 200 });
    if (post.is_claimed) return Response.json({ error: 'Post is already claimed' }, { status: 200 });

    if (!post.contact_email && !post.contact_phone) {
      return Response.json({ error: 'No contact info on file for this post' }, { status: 200 });
    }

    const matchesEmail =
      post.contact_email && inputIsEmail && normalizedInput === normalizeEmail(post.contact_email);
    const matchesPhone =
      post.contact_phone && !inputIsEmail && normalizedInput === normalizePhone(post.contact_phone);

    if (!matchesEmail && !matchesPhone) {
      return Response.json({ match: false }, { status: 200 });
    }

    const code = generate6DigitCode();
    const expiry = new Date(Date.now() + EXPIRY_MINUTES * 60 * 1000).toISOString();

    // Delete old tokens FIRST (awaited) to avoid race with new insert
    await Promise.all(
      existing.map((t) => base44.asServiceRole.entities.ClaimToken.delete(t.id))
    );

    // Create new token BEFORE sending
    await base44.asServiceRole.entities.ClaimToken.create({
      post_id: postId,
      code,
      expiry,
      contact: normalizedInput,
      resend_count: 0,
      attempt_count: 0,
      claimant_email: user.email,
      claimant_user_id: user.id,
    });

    // AWAIT the send — fire-and-forget gets killed on Deno Deploy
    try {
      if (matchesEmail) {
        await base44.integrations.Core.SendEmail({
          from_name: 'Melapost',
          to: trimmedContact,
          subject: `${code} is your Melapost verification code`,
          body: `<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px">
  <h2 style="color:#1a1a1a">Your verification code</h2>
  <p>Use this code to claim <strong>${post.title}</strong>:</p>
  <div style="font-size:40px;font-weight:700;letter-spacing:10px;color:#166534;background:#f0fdf4;border:2px solid #bbf7d0;border-radius:12px;padding:20px;text-align:center;margin:24px 0">${code}</div>
  <p style="color:#6b7280;font-size:14px">Expires in ${EXPIRY_MINUTES} minutes. If you did not request this, ignore this email.</p>
</div>`,
        });
      } else {
        const client = twilio(
          Deno.env.get('TWILIO_ACCOUNT_SID'),
          Deno.env.get('TWILIO_AUTH_TOKEN')
        );
        await client.messages.create({
          body: `Your Melapost verification code is: ${code}. It expires in ${EXPIRY_MINUTES} minutes.`,
          from: Deno.env.get('TWILIO_PHONE_NUMBER'),
          to: normalizedInput,
        });
      }
    } catch (sendErr) {
      console.error('Failed to send verification code:', sendErr);
      // Roll back the token so the user can retry cleanly
      const created = await base44.asServiceRole.entities.ClaimToken.filter({ post_id: postId });
      await Promise.all(
        created.map((t) => base44.asServiceRole.entities.ClaimToken.delete(t.id))
      );
      return Response.json(
        { error: `Failed to send verification code via ${matchesEmail ? 'email' : 'SMS'}. Please try again.` },
        { status: 200 }
      );
    }

    return Response.json({
      match: true,
      deliveryMethod: matchesEmail ? 'email' : 'sms',
      sent: true,
    });
  } catch (err) {
    console.error('sendClaimCode error:', err);
    return Response.json({ error: 'Internal server error' }, { status: 200 });
  }
});