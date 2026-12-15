// Retour de GitHub : échange le code contre un jeton et le transmet à Decap CMS.
const page = (statut, contenu) => `<!doctype html><html lang="fr"><meta charset="utf-8"><title>Connexion</title><body><p>Connexion en cours…</p><script>
(function () {
  function recevoir(e) {
    window.opener.postMessage('authorization:github:${statut}:' + JSON.stringify(${JSON.stringify(contenu)}), e.origin);
    window.removeEventListener('message', recevoir, false);
  }
  window.addEventListener('message', recevoir, false);
  window.opener.postMessage('authorizing:github', '*');
})();
</script></body></html>`;

export default async (req) => {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const etat = url.searchParams.get('state');
  const cookie = (req.headers.get('cookie') || '').match(/decap_etat=([a-f0-9]+)/)?.[1];
  const entetes = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Set-Cookie': 'decap_etat=; Path=/.netlify/functions; Max-Age=0' };

  if (!code || !etat || etat !== cookie) {
    return new Response(page('error', { message: 'Requête de connexion invalide.' }), { status: 400, headers: entetes });
  }
  const rep = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${url.origin}/.netlify/functions/callback`,
    }),
  });
  const donnees = await rep.json();
  if (!donnees.access_token) {
    return new Response(page('error', { message: donnees.error_description || 'Connexion refusée par GitHub.' }), { status: 401, headers: entetes });
  }
  return new Response(page('success', { token: donnees.access_token, provider: 'github' }), { status: 200, headers: entetes });
};
