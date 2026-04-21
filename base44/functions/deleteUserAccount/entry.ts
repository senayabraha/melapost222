import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();

  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Delete all associated data using service role
  const sr = base44.asServiceRole;

  // Delete posts owned by user
  const posts = await sr.entities.Post.filter({ created_by: user.email });
  for (const post of posts) {
    await sr.entities.Post.delete(post.id);
  }

  // Delete post stars by user
  const stars = await sr.entities.PostStar.filter({ voter_email: user.email });
  for (const star of stars) {
    await sr.entities.PostStar.delete(star.id);
  }

  // Delete reviews by user
  const reviews = await sr.entities.Review.filter({ reviewer_email: user.email });
  for (const review of reviews) {
    await sr.entities.Review.delete(review.id);
  }

  // Delete claim requests by user
  const claims = await sr.entities.ClaimRequest.filter({ claimant_email: user.email });
  for (const claim of claims) {
    await sr.entities.ClaimRequest.delete(claim.id);
  }

  // Delete claim tokens by user
  const tokens = await sr.entities.ClaimToken.filter({ claimant_email: user.email });
  for (const token of tokens) {
    await sr.entities.ClaimToken.delete(token.id);
  }

  // Delete user preferences
  const prefs = await sr.entities.UserPreferences.filter({ user_email: user.email });
  for (const pref of prefs) {
    await sr.entities.UserPreferences.delete(pref.id);
  }

  // Delete the user record itself
  await sr.entities.User.delete(user.id);

  return Response.json({ success: true });
});