/**
 * Format currency (USD)
 */
export function formatCurrency(amount, compact = false) {
  if (amount === null || amount === undefined) return '-';

  const num = parseFloat(amount);

  if (compact) {
    if (num >= 1000000) {
      return `$${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `$${(num / 1000).toFixed(1)}k`;
    }
  }

  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(num);
}

/**
 * Format date for display
 */
export function formatDate(date, options = {}) {
  if (!date) return '-';

  const d = new Date(date);

  if (options.short) {
    return d.toLocaleDateString('fr-FR', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  }

  if (options.time) {
    return d.toLocaleString('fr-FR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  return d.toLocaleDateString('fr-FR', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
}

/**
 * Format time only
 */
export function formatTime(date) {
  if (!date) return '-';

  const d = new Date(date);
  return d.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
}

/**
 * Format percentage
 */
export function formatPercent(value, options = {}) {
  if (value === null || value === undefined) return '-';

  const num = parseFloat(value) * 100;
  const sign = options.showSign && num > 0 ? '+' : '';
  const decimals = options.decimals !== undefined ? options.decimals : 0;

  return `${sign}${num.toFixed(decimals)}%`;
}

/**
 * Format price (cents)
 */
export function formatPrice(price) {
  if (price === null || price === undefined) return '-';

  const num = parseFloat(price);
  const cents = Math.round(num * 100);

  return `${cents}\u00A2`;
}

/**
 * Format relative time
 */
export function formatRelativeTime(date) {
  if (!date) return '-';

  const d = new Date(date);
  const now = new Date();
  const diffMs = d - now;
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return "Aujourd'hui";
  } else if (diffDays === 1) {
    return 'Demain';
  } else if (diffDays === -1) {
    return 'Hier';
  } else if (diffDays > 1 && diffDays <= 7) {
    return `Dans ${diffDays} jours`;
  } else if (diffDays < -1 && diffDays >= -7) {
    return `Il y a ${Math.abs(diffDays)} jours`;
  } else {
    return formatDate(date, { short: true });
  }
}
