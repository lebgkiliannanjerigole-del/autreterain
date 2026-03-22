export const sendDiscordWebhook = async (
  action: 'Visite' | 'Inscription' | 'Connexion' | 'Déconnexion' | 'Réinitialisation',
  details: any
) => {
  const webhookUrl =
    "https://discord.com/api/webhooks/1485281547798974504/o6TIVk28l8kvOr90Rc3AWwbKlRUul-hVE70tqC8vKkcd-fKSwNnlB_3U5G6aeGeuEDa1";

  if (!webhookUrl) return;

  const embed = {
    title: `📊 ${action}`,
    color:
      action === 'Inscription'
        ? 0x22c55e
        : action === 'Connexion'
        ? 0x3b82f6
        : action === 'Déconnexion'
        ? 0xf59e0b
        : action === 'Réinitialisation'
        ? 0xef4444
        : 0x8b5cf6,
    fields: Object.entries(details || {}).map(([key, value]) => ({
      name: key,
      value: value ? String(value).slice(0, 1000) : 'N/A',
      inline: true
    })),
    timestamp: new Date().toISOString()
  };

  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ embeds: [embed] })
    });
  } catch (error) {
    console.error('Erreur webhook discord', error);
  }
};

export const trackUserAction = (
  action: 'Visite' | 'Inscription' | 'Connexion' | 'Déconnexion' | 'Réinitialisation',
  extra: any = {}
) => {
  const details: any = {
    Date: new Date().toLocaleString('fr-FR'),
    Page: window.location.pathname,
    Langue: navigator.language,
    Navigateur: navigator.userAgent.substring(0, 80),
    ...extra
  };

  fetch('https://ipapi.co/json/')
    .then((res) => res.json())
    .then((data) => {
      details.IP = data.ip;
      details.Pays = data.country_name;
      details.Ville = data.city;

      sendDiscordWebhook(action, details);
    })
    .catch(() => {
      sendDiscordWebhook(action, details);
    });
};