// netlify/functions/consent-region.js
//
// Tells the site whether this visitor must agree before advertising cookies are set. Answers only
// yes or no, from Netlify's location header; nothing is stored or logged.

const { getCountry } = require('./lib/pricing');

// UK, the EU and the rest of the EEA. Quebec is handled below (it is part of Canada).
const CONSENT_COUNTRIES = new Set([
    'GB', 'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT',
    'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO',
]);

function getSubdivision(headers) {
    try {
        const geo = JSON.parse(Buffer.from((headers || {})['x-nf-geo'], 'base64').toString('utf8'));
        return (geo?.subdivision?.code || '').toUpperCase();
    } catch (error) {
        return '';
    }
}

// Anything we can't place gets asked.
function consentRequired(headers) {
    const country = getCountry(headers);
    if (!country) return true;
    if (CONSENT_COUNTRIES.has(country)) return true;
    if (country === 'CA') {
        const province = getSubdivision(headers);
        return !province || province === 'QC';
    }
    return false;
}

exports.consentRequired = consentRequired;

exports.handler = async function (event) {
    return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
        body: JSON.stringify({ consentRequired: consentRequired(event.headers) }),
    };
};
