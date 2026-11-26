document.addEventListener('DOMContentLoaded', async () => {
  const toggle = document.getElementById('enabled-toggle');
  const statusBadge = document.getElementById('status-badge');

  function updateUI(enabled) {
    toggle.checked = enabled;
    statusBadge.textContent = enabled ? 'Active' : 'Disabled';
    statusBadge.classList.toggle('status-active', enabled);
    statusBadge.classList.toggle('status-inactive', !enabled);
  }

  try {
    const { enabled } = await chrome.storage.local.get({ enabled: true });
    updateUI(Boolean(enabled));
  } catch (err) {
    console.error('Failed to read extension status:', err);
    updateUI(true);
  }

  toggle.addEventListener('change', async () => {
    const enabled = toggle.checked;
    updateUI(enabled);
    try {
      await chrome.storage.local.set({ enabled });
    } catch (err) {
      console.error('Failed to save extension status:', err);
    }
  });
});
