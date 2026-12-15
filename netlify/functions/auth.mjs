// Proxy OAuth GitHub pour Decap CMS (Netlify Identity n'étant plus disponible).
// Variables d'environnement Netlify : GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET.
// Application OAuth GitHub : callback = https://<domaine>/.netlify/functions/callback
import { randomBytes } from 'node:crypto';

export default async (req) => {
  const url = new URL(req.url);
  const etat = randomBytes(16).toString('hex');
  const autoriser = new URL('https://github.com/login/oauth/authorize');
  autoriser.searchParams.set('client_id', process.env.GITHUB_CLIENT_ID ?? '');
  autoriser.searchParams.set('redirect_uri', `${url.origin}/.netlify/functions/callback`);
  autoriser.searchParams.set('scope', url.searchParams.get('scope') || 'repo,user');
  autoriser.searchParams.set('state', etat);
  return new Response(null, {
    status: 302,
    headers: {
      Location: autoriser.href,
      'Set-Cookie': `decap_etat=${etat}; Path=/.netlify/functions; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
      'Cache-Control': 'no-store',
    },
  });
};
