const CAMPAIGN_STORAGE_KEY = 'digitalWellbeingCampaign';
const SESSION_STORAGE_KEY = 'digitalWellbeingAnalyticsSession';
const OPT_OUT_STORAGE_KEY = 'digitalWellbeingNoTracking';
const CONSENT_STORAGE_KEY = 'digitalWellbeingAdConsent';
const REGION_STORAGE_KEY = 'digitalWellbeingConsentRegion';
const LIVE_HOSTS = ['digitalwellbeingscore.app', 'www.digitalwellbeingscore.app'];

// Read before anything else changes the address bar (app.js strips ?r= once it has read it).
const initialParams = new URLSearchParams(window.location.search);
// The retake token is a bearer secret. Those visitors come from our emails, not ads, so the ad
// pixel (which reports the page address) is never loaded for them.
const arrivedWithToken = initialParams.has('r');

function readStorage(key) {
    try { return localStorage.getItem(key); } catch (error) { return null; }
}

function writeStorage(key, value) {
    try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
    } catch (error) { /* storage blocked */ }
}

// Testing must not add to live data: nothing is sent from localhost or preview deploys, from
// automated browsers, or from a browser that has opened the site with ?dws_test=1 (undo: ?dws_test=0).
if (initialParams.get('dws_test') === '1') writeStorage(OPT_OUT_STORAGE_KEY, '1');
if (initialParams.get('dws_test') === '0') writeStorage(OPT_OUT_STORAGE_KEY, null);
const trackingAllowed = LIVE_HOSTS.includes(window.location.hostname)
    && !navigator.webdriver
    && readStorage(OPT_OUT_STORAGE_KEY) !== '1';

const measurementId = window.DWS_GA_MEASUREMENT_ID;
const pixelId = window.DWS_META_PIXEL_ID;
const sessionId = getOrCreateSessionId();
const emittedEvents = new Set();

if (measurementId && trackingAllowed) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () {
        window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    // The retake token (?r=) is a bearer secret for the visitor's lead record, so don't let
    // GA record the full URL that contains it.
    const pageUrl = new URL(window.location.href);
    pageUrl.searchParams.delete('r');
    window.gtag('config', measurementId, { anonymize_ip: true, page_location: pageUrl.toString() });
}

// --- Meta Pixel: only when an ID is configured. In the UK, EU/EEA and Quebec it waits for the
// visitor to agree; elsewhere it loads by default and can be turned off with "Cookie choices". ----

// Our event name -> Meta's. 'Lead' is a standard Meta event; the other two are custom.
const PIXEL_EVENTS = {
    quiz_started: ['trackCustom', 'QuizStarted'],
    quiz_completed: ['trackCustom', 'QuizCompleted'],
    signup_completed: ['track', 'Lead'],
};

// Events that happen while we're still finding out where the visitor is. Sent only if it turns
// out they don't need to be asked; otherwise dropped, as nothing was agreed to at the time.
let pendingPixelEvents = null;

async function needsConsent() {
    let cached = null;
    try { cached = sessionStorage.getItem(REGION_STORAGE_KEY); } catch (error) { /* storage blocked */ }
    if (cached !== null) return cached === '1';
    try {
        const response = await fetch('/.netlify/functions/consent-region', { cache: 'no-store' });
        if (!response.ok) return true;
        const { consentRequired } = await response.json();
        const required = consentRequired !== false;
        try { sessionStorage.setItem(REGION_STORAGE_KEY, required ? '1' : '0'); } catch (error) { /* storage blocked */ }
        return required;
    } catch (error) {
        return true; // can't tell, so ask
    }
}

function loadPixel() {
    if (window.fbq || !trackingAllowed) return;
    const fbq = function () {
        if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
        else fbq.queue.push(arguments);
    };
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq = fbq;

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);

    // No automatic scraping of buttons, form fields or page metadata: only the events named above.
    fbq('set', 'autoConfig', false, pixelId);
    fbq('init', pixelId);
    fbq('track', 'PageView');
}

function showConsentBanner() {
    if (document.getElementById('consent-banner')) return;
    const banner = document.createElement('div');
    banner.id = 'consent-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Advertising cookies');
    banner.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:100;background:#1e293b;border-top:1px solid #334155;color:#cbd5e1;font:13px/1.4 system-ui,sans-serif;padding:10px 14px;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;justify-content:center';
    banner.innerHTML = '<span style="flex:1 1 220px;max-width:520px">May we use a Meta (Facebook) cookie to see whether our ads work? <a href="/policy" style="color:#60a5fa;text-decoration:underline">Privacy policy</a></span>';

    const choose = (value) => {
        writeStorage(CONSENT_STORAGE_KEY, value);
        banner.remove();
        if (value === 'yes') loadPixel();
        // Withdrawing after the pixel loaded: a reload is the only way to unload it.
        else if (window.fbq) window.location.reload();
    };
    [['Allow', 'yes'], ['No thanks', 'no']].forEach(([label, value]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        // Same weight for both answers, so declining is as easy as agreeing.
        button.style.cssText = 'background:#334155;color:#fff;border:1px solid #64748b;border-radius:8px;padding:8px 16px;font-weight:600;cursor:pointer';
        button.addEventListener('click', () => choose(value));
        banner.appendChild(button);
    });
    document.body.appendChild(banner);
}

if (pixelId && !arrivedWithToken) {
    const consent = readStorage(CONSENT_STORAGE_KEY);
    if (consent === 'yes') loadPixel();
    else if (consent !== 'no') {
        pendingPixelEvents = [];
        needsConsent().then((required) => {
            const waiting = pendingPixelEvents || [];
            pendingPixelEvents = null;
            // They may have answered through "Cookie choices" while we were asking.
            if (readStorage(CONSENT_STORAGE_KEY) !== null) return;
            if (required) {
                showConsentBanner();
                return;
            }
            loadPixel();
            if (window.fbq) waiting.forEach(([method, name]) => window.fbq(method, name));
        });
    }

    // Lets a visitor change their mind later.
    const footer = document.querySelector('footer p');
    if (footer) {
        const link = document.createElement('button');
        link.type = 'button';
        link.textContent = 'Cookie choices';
        link.className = 'underline hover:text-slate-300';
        link.addEventListener('click', showConsentBanner);
        footer.append(' \u00b7 ', link);
    }
}

// --- Campaign tags and events -------------------------------------------------------------------

const campaign = captureCampaign();

function getOrCreateSessionId() {
    let id = null;
    try { id = sessionStorage.getItem(SESSION_STORAGE_KEY); } catch (error) { /* storage blocked */ }
    if (!id) {
        id = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        try { sessionStorage.setItem(SESSION_STORAGE_KEY, id); } catch (error) { /* storage blocked */ }
    }
    return id;
}

function captureCampaign() {
    let stored = null;
    try { stored = JSON.parse(readStorage(CAMPAIGN_STORAGE_KEY) || 'null'); } catch (error) { /* bad value */ }
    const current = {};

    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach((key) => {
        if (initialParams.get(key)) current[key] = initialParams.get(key);
    });

    const result = Object.keys(current).length ? current : (stored || {});
    if (Object.keys(current).length) writeStorage(CAMPAIGN_STORAGE_KEY, JSON.stringify(result));
    return result;
}

export function track(name, parameters = {}, options = {}) {
    const eventKey = options.once ? `${name}:${JSON.stringify(parameters)}` : null;
    if (eventKey && emittedEvents.has(eventKey)) return;
    if (eventKey) emittedEvents.add(eventKey);

    // Off the live site, show what would have been sent so events can still be checked.
    if (!trackingAllowed) console.debug('[analytics off]', name, parameters);

    if (window.gtag) {
        window.gtag('event', name, {
            ...parameters,
            dws_session_id: sessionId,
            ...campaign,
        });
    }

    const pixelEvent = PIXEL_EVENTS[name];
    if (pixelEvent && !parameters.auto_retake) {
        if (window.fbq) window.fbq(pixelEvent[0], pixelEvent[1]);
        else if (pendingPixelEvents) pendingPixelEvents.push(pixelEvent);
    }
}

export function getCampaignCta(defaultText, campaignText) {
    return campaign.utm_campaign && campaignText ? campaignText : defaultText;
}

// The opening headline follows the ad that brought this visit. Only the address counts (not a
// remembered campaign), so the plain address always shows the default. A key matches the campaign
// itself or a numbered variant: "ban" matches "ban" and "ban-test-1", not "banner".
export function getCampaignHeadline(defaultText, headlines = {}) {
    const name = (initialParams.get('utm_campaign') || '').toLowerCase();
    const key = Object.keys(headlines).find((k) => name === k || name.startsWith(`${k}-`) || name.startsWith(`${k}_`));
    return key ? headlines[key] : defaultText;
}

// The opening screen for a specific ad: matched on utm_campaign and utm_content together. Like the
// headline above, only the current address counts, so an earlier visit can't pick the wording.
// Returns null for anything else, which leaves the usual opening in place.
export function getAdOpening(openings = {}) {
    const name = (initialParams.get('utm_campaign') || '').toLowerCase();
    const content = (initialParams.get('utm_content') || '').toLowerCase();
    // Own keys only: the values come from the address, so "constructor" and the like must not match.
    const opening = Object.hasOwn(openings, name) ? openings[name] : null;
    if (!opening || !Object.hasOwn(opening.headlines, content)) return null;
    return { headline: opening.headlines[content], subtitle: opening.subtitle };
}
