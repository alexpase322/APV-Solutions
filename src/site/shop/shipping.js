import { useEffect, useState } from 'react';
import { api } from '../../lib/api';

const ZIP_KEY = 'apv_ship_zip';

function savedZip() {
  try {
    const zip = localStorage.getItem(ZIP_KEY) || '';
    return /^[0-9]{5}$/.test(zip) ? zip : '';
  } catch {
    return '';
  }
}

function saveZip(zip) {
  try {
    localStorage.setItem(ZIP_KEY, zip);
  } catch {
    /* storage unavailable (private mode): asked again next time */
  }
}

/**
 * Real shipping cost to the customer's ZIP code. Asks the API as soon as the 5 digits are typed (`active`:
 * only when the shop charges by ZIP code) and remembers the last valid ZIP in this browser.
 */
export function useShippingQuote(active) {
  const [zip, setZip] = useState(savedZip);
  const [attempt, setAttempt] = useState(0);
  const [answer, setAnswer] = useState({ key: '', data: null, error: '' });
  const complete = zip.length === 5;
  const key = `${zip}#${attempt}`;

  useEffect(() => {
    if (!active || !complete) return undefined;
    const controller = new AbortController();
    api(`/api/public/store/shipping?zip=${zip}`, { auth: false, signal: controller.signal })
      .then((data) => {
        saveZip(zip);
        setAnswer({ key, data, error: '' });
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setAnswer({ key, data: null, error: err.message });
      });
    return () => controller.abort();
  }, [active, complete, zip, key]);

  const current = complete && answer.key === key; // an answer for a previous ZIP is never shown
  return {
    zip,
    setZip: (text) => setZip(text.replace(/[^0-9]/g, '').slice(0, 5)),
    quote: current ? answer.data : null,
    error: current ? answer.error : '',
    loading: active && complete && !current,
    refresh: () => setAttempt((n) => n + 1),
  };
}
