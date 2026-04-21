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

function spellOutCode(code) {
  return code.split('').join('. ');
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

    const tokens = await base44.asServiceRole.entities.ClaimToken.filter({ post_id: postId });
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

    const contact = token.contact;
    if (isEmail(contact)) {
      return Response.json(
        { error: 'Voice call is only available for phone number contacts.' },
        { status: 400 }
      );
    }

    if ((token.resend_count || 0) >= MAX_RESENDS) {
      return Response.json({ error: 'Maximum verification attempts reached.' }, { status: 400 });
    }

    const code = generate6DigitCode();
    const expiry = new Date(Date.now() + EXPIRY_MINUTES * 60 * 1000).toISOString();
    const spelledCode = spellOutCode(code);

    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna" language="en-US">Hello! This is Melapost calling with your verification code.</Say>
  <Pause length="1"/>
  <Say voice="Polly.Joanna" language="en-US">Your code is: ${spelledCode}.</Say>
  <Pause length="1"/>
  <Say voice="Polly.Joanna" language="en-US">I will repeat that. Your code is: ${spelledCode}.</Say>
  <Pause length="1"/>
  <Say voice="Polly.Joanna" language="en-US">This code expires in ${EXPIRY_MINUTES} minutes. Goodbye!</Say>
</Response>`;

    // Update token BEFORE placing the call
    await base44.asServiceRole.entities.ClaimToken.update(token.id, {
      code,
      expiry,
      resend_count: (token.resend_count || 0) + 1,
      attempt_count: 0,
    });

    try {
      const client = twilio(
        Deno.env.get('TWILIO_ACCOUNT_SID'),
        Deno.env.get('TWILIO_AUTH_TOKEN')
      );
      await client.calls.create({
        twiml,
        from: Deno.env.get('TWILIO_PHONE_NUMBER'),
        to: contact,
      });
    } catch (callErr) {
      console.error('Failed to place voice call:', callErr);
      return Response.json(
        { error: 'Failed to place voice call. Please try again.' },
        { status: 500 }
      );
    }

    return Response.json({ sent: true, method: 'voice' });
  } catch (err) {
    console.error('sendVoiceClaimCode error:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
});