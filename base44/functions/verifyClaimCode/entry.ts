import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

const MAX_ATTEMPTS = 5;

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { postId, code } = await req.json();
    if (!postId || !code) {
      return Response.json({ error: 'Missing postId or code' }, { status: 400 });
    }

    const tokens = await base44.asServiceRole.entities.ClaimToken.filter({ post_id: postId });
    if (!tokens || tokens.length === 0) {
      return Response.json(
        { valid: false, error: 'No verification code found. Please request a new one.' },
        { status: 200 }
      );
    }

    const token = tokens[0];

    // CRITICAL: ensure the verifier is the same user who requested the code
    if (token.claimant_email !== user.email) {
      return Response.json(
        { valid: false, error: 'This verification session belongs to another user.' },
        { status: 403 }
      );
    }

    // Check expiry
    if (new Date() > new Date(token.expiry)) {
      await base44.asServiceRole.entities.ClaimToken.delete(token.id);
      return Response.json(
        { valid: false, error: 'Code has expired. Please request a new one.' },
        { status: 200 }
      );
    }

    // Check attempt limit
    const attempts = token.attempt_count || 0;
    if (attempts >= MAX_ATTEMPTS) {
      await base44.asServiceRole.entities.ClaimToken.delete(token.id);
      return Response.json(
        { valid: false, error: 'Too many failed attempts. Please request a new code.' },
        { status: 200 }
      );
    }

    // Check code (constant-time comparison)
    const submitted = String(code).trim();
    const expected = String(token.code);
    let mismatch = submitted.length !== expected.length ? 1 : 0;
    for (let i = 0; i < expected.length; i++) {
      mismatch |= (submitted.charCodeAt(i) || 0) ^ expected.charCodeAt(i);
    }

    if (mismatch !== 0) {
      const newAttempts = attempts + 1;
      await base44.asServiceRole.entities.ClaimToken.update(token.id, {
        attempt_count: newAttempts,
      });
      const remaining = MAX_ATTEMPTS - newAttempts;
      return Response.json(
        {
          valid: false,
          error:
            remaining > 0
              ? `Invalid code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
              : 'Invalid code. Please request a new one.',
        },
        { status: 200 }
      );
    }

    // Re-fetch the post to make sure it wasn't claimed in the meantime
    const post = await base44.asServiceRole.entities.Post.get(postId);
    if (!post) {
      return Response.json({ valid: false, error: 'Post not found.' }, { status: 200 });
    }
    if (post.is_claimed) {
      await base44.asServiceRole.entities.ClaimToken.delete(token.id);
      return Response.json(
        { valid: false, error: 'This listing has already been claimed.' },
        { status: 200 }
      );
    }

    // Valid — claim the post
    await base44.asServiceRole.entities.Post.update(postId, {
      is_claimed: true,
      posted_by: 'user',
      owner_user_id: user.id,
      owner_email: user.email,
    });

    await base44.asServiceRole.entities.ClaimToken.delete(token.id);

    return Response.json({ valid: true, success: true });
  } catch (err) {
    console.error('verifyClaimCode error:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
});