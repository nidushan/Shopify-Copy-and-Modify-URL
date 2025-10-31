// ==UserScript==
// @name         Shopify – Copy & Modify URL
// @namespace    https://github.com/nidushan/Shopify-Copy-and-Modify-URL
// @version      1.1.0
// @description  Format selected text + current URL into localized Markdown; special handling for Shopify/Zendesk/Guru/Incidents/Internal links. Trigger: Ctrl+Space.
// @author       Nidushan
// @homepageURL  https://github.com/nidushan/Shopify-Copy-and-Modify-URL
// @supportURL   https://github.com/nidushan/Shopify-Copy-and-Modify-URL/issues
// @match        *://*/*
// @grant        GM_setClipboard
// @run-at       document-idle
// @updateURL    https://raw.githubusercontent.com/nidushan/Shopify-Copy-and-Modify-URL/main/Shopify-URL.user.js
// @downloadURL  https://raw.githubusercontent.com/nidushan/Shopify-Copy-and-Modify-URL/main/Shopify-URL.user.js
// ==/UserScript==

(function () {
  'use strict';

  // ---- Hotkey: Ctrl + Space ----
  document.addEventListener('keydown', function (event) {
    if (!(event.ctrlKey && event.code === 'Space')) return;

    const pageUrl = window.location.href;
    const selectedText = window.getSelection().toString();
    const ticketNumber = extractTicketNumber(pageUrl);
    const shopId = extractShopId(pageUrl);
    const invoiceNumber = extractInvoiceNumber(pageUrl);
    const incidentNumber = extractIncidentNumber(pageUrl);
    const guruTitle = extractGuruTitle(pageUrl);
    const languageCode = getLanguageCode(pageUrl);

    let copiedText = '';

    if (languageCode) {
      // Shopify blog / help locales
      switch (languageCode) {
        case 'es': copiedText = `**[${selectedText} (visitar)](${pageUrl})**`; break;
        case 'de': copiedText = `**[${selectedText} (besuchen)](${pageUrl})**`; break;
        case 'fr': copiedText = `**[${selectedText} (visite)](${pageUrl})**`; break;
        case 'nl': copiedText = `**[${selectedText} (bezoek)](${pageUrl})**`; break;
        case 'jp':
        case 'zh': copiedText = `**[${selectedText} (訪問)](${pageUrl})**`; break;
        case 'hk-en': case 'in': case 'id': case 'ie': case 'my': case 'nz': case 'ng':
        case 'ph': case 'sg': case 'za': case 'uk': case 'au':
          copiedText = `**[${selectedText} (visit)](${pageUrl})**`; break;
        default:
          copiedText = `**[${selectedText} (${getLanguageFormat(languageCode)})](${pageUrl})**`;
      }
    } else if (pageUrl.includes('https://community.shopify.com')) {
      const spanElement = document.querySelector('span[itemprop="name"]');
      if (spanElement) {
        const spanText = spanElement.textContent.trim();
        if (spanText === 'Comunidad de Shopify (ES)') copiedText = `**[${selectedText} (visitar)](${pageUrl})**`;
        else if (spanText === 'Shopify Community') copiedText = `**[${selectedText} (visit)](${pageUrl})**`;
        else if (spanText === 'Communauté Shopify (FR)') copiedText = `**[${selectedText} (visite)](${pageUrl})**`;
        else if (spanText === 'Shopify Community Japan (JP)') copiedText = `**[${selectedText} (訪問)](${pageUrl})**`;
        else if (spanText === 'Shopify-Community (DE)') copiedText = `**[${selectedText} (besuchen)](${pageUrl})**`;
        else if (spanText === 'Community di Shopify (IT)') copiedText = `**[${selectedText} (visita)](${pageUrl})**`;
        else if (spanText === 'Shopify Community (NL)') copiedText = `**[${selectedText} (bezoek)](${pageUrl})**`;
        else if (spanText === 'Comunidade da Shopify (PT-BR)') copiedText = `**[${selectedText} (visita)](${pageUrl})**`;
        else if (spanText === 'Shopify Community (zh-CN)') copiedText = `**[${selectedText} (访问)](${pageUrl})**`;
      }
    } else {
      if (shopId) {
        copiedText = invoiceNumber
          ? `**[Internal Dashboard ${shopId} → Invoice Number ${invoiceNumber}](${pageUrl})**`
          : `**[Internal Dashboard ${shopId}](${pageUrl})**`;
      } else if (incidentNumber) {
        copiedText = `**[Incident ${incidentNumber}](${pageUrl})**`;
      } else if (ticketNumber) {
        copiedText = `**[Ticket ${ticketNumber}](${pageUrl})**`;
      } else if (pageUrl && guruTitle) {
        copiedText = `**[Guru Card: ${guruTitle}](${pageUrl})**`;
      } else {
        copiedText = `**[${selectedText || pageUrl}](${pageUrl})**`;
      }
    }

    copyToClipboard(copiedText);
    event.preventDefault();
  });

  // ---------- Helpers ----------
  function getLanguageCode(url) {
    let m = url.match(/https:\/\/www\.shopify\.com\/([a-z-]+)\/blog\//);
    if (m) return m[1];
    m = url.match(/https:\/\/help\.shopify\.com\/([a-z-]+)\/manual\//);
    if (m) return m[1];
    return '';
  }

  function extractTicketNumber(url) {
    const m = url.match(/shopify\.zendesk\.com.*\/tickets\/(\d+)/);
    return m && m[1] ? m[1] : null;
  }

  function extractShopId(url) {
    const m = url.match(/https:\/\/app\.shopify\.com\/services\/internal\/shops\/(\d+)/);
    return m && m[1] ? m[1] : null;
  }

  function extractInvoiceNumber(url) {
    const m = url.match(/https:\/\/app\.shopify\.com\/services\/internal\/shops\/(\d+)\/invoices\/(\d+)/);
    return m && m[2] ? m[2] : null;
  }

  function extractIncidentNumber(url) {
    const m = url.match(/incidents\.shopify\.io.*\/incidents\/(\d+)/);
    return m && m[1] ? m[1] : null;
  }

  function extractGuruTitle(url) {
    if (!url.includes('https://app.getguru.com/card')) return null;
    let t = url.substring(url.lastIndexOf('/') + 1);
    t = t.split('?')[0];
    return t.replace(/-/g, ' ');
  }

  function getLanguageFormat(lang) {
    switch (lang) {
      case 'es': return 'visitar';
      case 'en': return 'visit';
      case 'da': return 'besøg';
      case 'de': return 'besuchen';
      case 'fr': return 'visite';
      case 'it': return 'visita';
      case 'nl': return 'bezoek';
      case 'nb': return 'besøk';
      case 'pl': return 'odwiedzać';
      case 'pt-BR': return 'visita';
      case 'pt-PT': return 'visita';
      case 'fi': return 'vierailla';
      case 'sv': return 'besök';
      case 'tr': return 'ziyaret etmek';
      case 'th': return 'เยี่ยม';
      case 'ja': return '訪問';
      case 'vi': return 'thăm nom';
      case 'zh-CN': return '访问';
      case 'zh-TW': return '訪問';
      case 'ko': return '방문하다';
      case 'cs': return 'návštěva';
      default: return '';
    }
  }

  // Clipboard helper (works even if GM_setClipboard is unavailable)
  function copyToClipboard(text) {
    if (typeof GM_setClipboard === 'function') {
      GM_setClipboard(text);
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }
  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch {}
    document.body.removeChild(ta);
  }
})();
