import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { place_id, max_width = 800 } = await req.json();
    if (!place_id) return Response.json({ error: 'Missing place_id' }, { status: 400 });

    const apiKey = Deno.env.get('GOOGLE_PLACES_API_KEY');

    // Fetch place details to get photo reference
    const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(place_id)}&fields=photos&key=${apiKey}`;
    const detailsRes = await fetch(detailsUrl);
    const detailsData = await detailsRes.json();

    const photoRef = detailsData?.result?.photos?.[0]?.photo_reference;
    if (!photoRef) {
      return Response.json({ photo_url: null });
    }

    // Build the photo URL
    const photo_url = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${max_width}&photo_reference=${encodeURIComponent(photoRef)}&key=${apiKey}`;

    return Response.json({ photo_url });
  } catch (err) {
    console.error('getBusinessPhoto error:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
});