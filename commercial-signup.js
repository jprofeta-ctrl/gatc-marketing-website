const availability = fetch('https://gatcapp.com/start-free-trial/availability', {
  credentials: 'omit',
  cache: 'no-store',
  headers: {Accept: 'application/json'}
}).then(response => {
  if (!response.ok || !response.headers.get('content-type')?.startsWith('application/json')) return false;
  return response.json().then(data => data.trial_registration === true);
}).catch(() => false);

availability.then(enabled => {
  if (!enabled) return;
  for (const link of document.querySelectorAll('[data-trial-link]')) {
    link.href = 'https://gatcapp.com/start-free-trial';
    link.textContent = 'Start Free Trial';
  }
});
