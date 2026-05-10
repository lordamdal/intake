export async function POST(req: Request) {
  const apiKey = process.env.TAVUS_API_KEY;
  const replicaId = process.env.TAVUS_REPLICA_ID;
  const personaId = process.env.TAVUS_PERSONA_ID;

  if (!apiKey || !replicaId || !personaId) {
    return Response.json({ conversationUrl: null, mock: true }, { status: 200 });
  }

  let context =
    'You are an intake receptionist named Aria for an urgent care + vet clinic. Greet the user warmly, ask if the visit is for them or a pet, then ask about symptoms. Keep replies under 2 sentences.';

  try {
    const body = await req.json().catch(() => null);
    if (body && typeof body.context === 'string' && body.context.trim().length > 0) {
      context = body.context;
    }
  } catch {
    // ignore — body is optional
  }

  try {
    const tavusRes = await fetch('https://tavusapi.com/v2/conversations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
      },
      body: JSON.stringify({
        replica_id: replicaId,
        persona_id: personaId,
        conversation_name: 'Intake demo',
        conversational_context: context,
      }),
    });

    if (!tavusRes.ok) {
      const errText = await tavusRes.text().catch(() => '');
      return Response.json(
        { conversationUrl: null, mock: true, error: errText || `Tavus API ${tavusRes.status}` },
        { status: 200 },
      );
    }

    const data = await tavusRes.json();
    return Response.json({ conversationUrl: data.conversation_url ?? null, mock: !data.conversation_url });
  } catch (err) {
    return Response.json(
      { conversationUrl: null, mock: true, error: err instanceof Error ? err.message : 'unknown error' },
      { status: 200 },
    );
  }
}
