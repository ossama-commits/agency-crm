/**
 * Apex CRM - Universal Embeddable Live Chat Widget (v2.1)
 * Includes Sneak-Peek Keystroke Emitting, Offline Drop Form, CSAT Ratings,
 * Transcript Emailing, Blacklist IP Restriction, Reference Codes & Page Breadcrumb Tracking.
 * Usage: <script src="https://your-crm-domain.com/widget.js" data-brand="brand-apex" data-crm="https://your-crm-domain.com"></script>
 */
(function() {
  if (window.__APEX_CHAT_WIDGET_LOADED__) return;
  window.__APEX_CHAT_WIDGET_LOADED__ = true;

  // Extract configuration from script tag
  const currentScript = document.currentScript || (function() {
    const scripts = document.getElementsByTagName('script');
    return scripts[scripts.length - 1];
  })();

  const crmHost = (currentScript && currentScript.getAttribute('data-crm')) || (window.location.origin);
  const brandId = (currentScript && currentScript.getAttribute('data-brand')) || 'brand-apex';
  const brandTitle = (currentScript && currentScript.getAttribute('data-title')) || 'Publishing Specialist';

  // Inject Styles
  const style = document.createElement('style');
  style.textContent = `
    #apex-widget-container {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 999999;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }
    #apex-launcher-btn {
      width: 58px;
      height: 58px;
      border-radius: 29px;
      background: linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%);
      color: #ffffff;
      border: none;
      box-shadow: 0 4px 20px rgba(79, 70, 229, 0.4);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }
    #apex-launcher-btn:hover {
      transform: scale(1.06);
      box-shadow: 0 6px 24px rgba(79, 70, 229, 0.5);
    }
    #apex-launcher-badge {
      display: none;
      position: absolute;
      top: -2px;
      right: -2px;
      width: 14px;
      height: 14px;
      border-radius: 7px;
      background: #ef4444;
      border: 2px solid #ffffff;
    }
    #apex-chat-window {
      display: none;
      width: 360px;
      height: 520px;
      background: #ffffff;
      border-radius: 24px;
      box-shadow: 0 12px 40px rgba(15, 23, 42, 0.22);
      border: 1px solid #e2e8f0;
      flex-direction: column;
      overflow: hidden;
      margin-bottom: 12px;
      animation: apexSlideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes apexSlideUp {
      from { opacity: 0; transform: translateY(18px) scale(0.96); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    #apex-chat-header {
      background: #0f172a;
      color: #ffffff;
      padding: 14px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    #apex-chat-header h4 {
      margin: 0;
      font-size: 13px;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    #apex-chat-header p {
      margin: 2px 0 0 0;
      font-size: 10px;
      color: #94a3b8;
    }
    .apex-header-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .apex-icon-btn {
      background: #1e293b;
      border: 1px solid #334155;
      color: #cbd5e1;
      border-radius: 8px;
      padding: 4px 7px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      line-height: 1;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .apex-icon-btn:hover {
      background: #334155;
      color: #ffffff;
    }
    #apex-close-btn {
      background: transparent;
      border: none;
      color: #94a3b8;
      font-size: 20px;
      cursor: pointer;
      line-height: 1;
      padding: 2px;
    }
    #apex-messages-box {
      flex: 1;
      padding: 14px;
      overflow-y: auto;
      background: #f8fafc;
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 12px;
    }
    .apex-msg {
      max-width: 82%;
      padding: 8px 12px;
      border-radius: 14px;
      line-height: 1.4;
      word-break: break-word;
    }
    .apex-msg-author {
      background: #4f46e5;
      color: #ffffff;
      align-self: flex-end;
      border-bottom-right-radius: 3px;
    }
    .apex-msg-rep {
      background: #ffffff;
      color: #1e293b;
      align-self: flex-start;
      border-bottom-left-radius: 3px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 1px 3px rgba(0,0,0,0.04);
    }
    .apex-msg-system {
      align-self: center;
      font-size: 10px;
      color: #64748b;
      background: #e2e8f0;
      padding: 4px 8px;
      border-radius: 8px;
    }
    .apex-deposit-card {
      margin-top: 6px;
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 10px;
      padding: 8px 10px;
      font-size: 11px;
    }
    .apex-deposit-card a {
      display: inline-block;
      margin-top: 4px;
      padding: 5px 10px;
      background: #16a34a;
      color: #ffffff;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 700;
      font-size: 10px;
    }
    #apex-input-form {
      padding: 10px 12px;
      background: #ffffff;
      border-top: 1px solid #e2e8f0;
      display: flex;
      gap: 8px;
      align-items: center;
    }
    #apex-input-field {
      flex: 1;
      padding: 8px 12px;
      border-radius: 12px;
      border: 1px solid #cbd5e1;
      font-size: 12px;
      outline: none;
      box-sizing: border-box;
    }
    #apex-input-field:focus {
      border-color: #4f46e5;
    }
    #apex-send-btn {
      padding: 8px 14px;
      background: #4f46e5;
      color: #ffffff;
      border: none;
      border-radius: 12px;
      font-weight: 700;
      font-size: 12px;
      cursor: pointer;
    }
    #apex-offline-view {
      display: none;
      flex: 1;
      padding: 20px;
      background: #f8fafc;
      flex-direction: column;
      justify-content: center;
      text-align: center;
    }
    #apex-csat-bar {
      display: none;
      padding: 8px 12px;
      background: #fefce8;
      border-top: 1px solid #fef08a;
      text-align: center;
      font-size: 11px;
      font-weight: 600;
      color: #854d0e;
    }
    .apex-stars-row {
      display: flex;
      justify-content: center;
      gap: 6px;
      margin-top: 4px;
    }
    .apex-star-btn {
      background: none;
      border: none;
      font-size: 18px;
      cursor: pointer;
      color: #facc15;
    }
  `;
  document.head.appendChild(style);

  // Inject HTML Elements
  const container = document.createElement('div');
  container.id = 'apex-widget-container';
  container.innerHTML = `
    <div id="apex-chat-window">
      <div id="apex-chat-header">
        <div>
          <h4>
            <span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:#22c55e;"></span>
            <span id="apex-agent-label">${brandTitle}</span>
            <span id="apex-ref-pill" style="display:none;margin-left:6px;background:#1e293b;border:1px solid #334155;color:#38bdf8;padding:1px 6px;border-radius:5px;font-size:10px;font-family:monospace;font-weight:700;cursor:pointer;" title="Click to copy Quote Reference">#REF</span>
          </h4>
          <p id="apex-sub-label">Apex Ghostwriting & Publishing</p>
        </div>
        <div class="apex-header-actions">
          <button id="apex-email-transcript-btn" class="apex-icon-btn" title="Email me this transcript">✉ Copy</button>
          <button id="apex-close-btn">&times;</button>
        </div>
      </div>

      <div id="apex-messages-box">
        <div class="apex-msg apex-msg-system">Connecting with Senior Editorial Floor...</div>
      </div>

      <div id="apex-csat-bar">
        <span>How was your publishing consultation?</span>
        <div class="apex-stars-row">
          <button class="apex-star-btn" data-star="1">★</button>
          <button class="apex-star-btn" data-star="2">★</button>
          <button class="apex-star-btn" data-star="3">★</button>
          <button class="apex-star-btn" data-star="4">★</button>
          <button class="apex-star-btn" data-star="5">★</button>
        </div>
      </div>

      <form id="apex-input-form">
        <input id="apex-input-field" type="text" placeholder="Type your book inquiry..." autocomplete="off" />
        <button id="apex-send-btn" type="submit">Send</button>
      </form>

      <div id="apex-offline-view">
        <h4 style="margin:0 0 6px 0;font-size:14px;color:#0f172a;">Editorial Desk Currently Offline</h4>
        <p style="margin:0 0 12px 0;font-size:11px;color:#64748b;">Leave your book details and an editor will review first thing in the morning.</p>
        <textarea id="apex-offline-text" placeholder="Tell us about your genre, word count, and target goals..." style="width:100%;height:70px;padding:8px;border-radius:10px;border:1px solid #cbd5e1;font-size:11px;box-sizing:border-box;margin-bottom:8px;"></textarea>
        <input id="apex-offline-email" type="email" placeholder="Your best email address..." style="width:100%;padding:8px;border-radius:10px;border:1px solid #cbd5e1;font-size:11px;box-sizing:border-box;margin-bottom:8px;" />
        <button id="apex-offline-submit-btn" style="padding:8px;background:#0284c7;color:#fff;border:none;border-radius:10px;font-weight:700;font-size:11px;cursor:pointer;">Submit Manuscript Details</button>
      </div>

      <div id="apex-prechat-view" style="display:none;flex-direction:column;flex:1;padding:16px;background:#f8fafc;overflow-y:auto;box-sizing:border-box;">
        <h4 id="apex-prechat-title" style="margin:0 0 4px 0;font-size:13px;font-weight:800;color:#0f172a;">Let's Get Started</h4>
        <p id="apex-prechat-subtitle" style="margin:0 0 14px 0;font-size:11px;color:#64748b;line-height:1.4;">Please share your project details so we can connect you with the right specialist.</p>
        <div id="apex-prechat-fields" style="display:flex;flex-direction:column;gap:8px;"></div>
        <button id="apex-prechat-submit-btn" style="margin-top:14px;padding:9px;background:#4f46e5;color:#fff;border:none;border-radius:10px;font-weight:700;font-size:12px;cursor:pointer;">Start Consultation &rarr;</button>
        <button id="apex-prechat-skip-btn" style="display:none;margin-top:8px;background:transparent;border:none;color:#64748b;font-size:11px;cursor:pointer;text-align:center;">Skip and chat as guest</button>
      </div>
    </div>

    <button id="apex-launcher-btn" aria-label="Open Live Chat">
      <div id="apex-launcher-badge"></div>
      <span id="apex-launcher-icon-wrap" style="display:inline-flex;align-items:center;justify-content:center;">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
      </span>
      <span id="apex-launcher-label" style="display:none;margin-left:8px;font-size:13px;font-weight:700;white-space:nowrap;"></span>
    </button>
  `;
  document.body.appendChild(container);

  // DOM Elements
  const launcherBtn = document.getElementById('apex-launcher-btn');
  const launcherIconWrap = document.getElementById('apex-launcher-icon-wrap');
  const launcherLabel = document.getElementById('apex-launcher-label');
  const launcherBadge = document.getElementById('apex-launcher-badge');
  const chatWindow = document.getElementById('apex-chat-window');
  const closeBtn = document.getElementById('apex-close-btn');
  const messagesBox = document.getElementById('apex-messages-box');
  const inputForm = document.getElementById('apex-input-form');
  const inputField = document.getElementById('apex-input-field');
  const sendBtn = document.getElementById('apex-send-btn');
  const agentLabel = document.getElementById('apex-agent-label');
  const refPill = document.getElementById('apex-ref-pill');
  const csatBar = document.getElementById('apex-csat-bar');
  const emailTranscriptBtn = document.getElementById('apex-email-transcript-btn');
  const offlineView = document.getElementById('apex-offline-view');
  const offlineSubmitBtn = document.getElementById('apex-offline-submit-btn');
  const prechatView = document.getElementById('apex-prechat-view');
  const prechatTitle = document.getElementById('apex-prechat-title');
  const prechatSubtitle = document.getElementById('apex-prechat-subtitle');
  const prechatFields = document.getElementById('apex-prechat-fields');
  const prechatSubmitBtn = document.getElementById('apex-prechat-submit-btn');
  const prechatSkipBtn = document.getElementById('apex-prechat-skip-btn');

  let currentPreChatConfig = null;
  const brandStorageSuffix = String(brandId || 'default').replace(/[^a-zA-Z0-9_-]/g, '_');
  let hasHandledPreChat = (function() {
    try {
      return localStorage.getItem('apex_prechat_done_' + brandStorageSuffix) === 'true' || sessionStorage.getItem('apex_prechat_done_' + brandStorageSuffix) === 'true';
    } catch {
      return false;
    }
  })();

  let isOpen = false;
  let visitorId = (function() {
    try {
      return (
        localStorage.getItem('apex_visitor_' + brandStorageSuffix) ||
        localStorage.getItem('customer_chat_visitor_' + brandStorageSuffix) ||
        sessionStorage.getItem('apex_visitor_' + brandStorageSuffix) ||
        null
      );
    } catch {
      return null;
    }
  })();
  const knownMessageIds = new Set();
  let typingDebounceTimer = null;
  let isBlockedSession = false;

  // Toggle Window
  function toggleWindow() {
    if (isBlockedSession) return;
    isOpen = !isOpen;
    chatWindow.style.display = isOpen ? 'flex' : 'none';
    if (isOpen) {
      launcherBadge.style.display = 'none';
      inputField.focus();
    }
  }

  launcherBtn.addEventListener('click', toggleWindow);
  closeBtn.addEventListener('click', toggleWindow);

  // Copy reference code to clipboard
  if (refPill) {
    refPill.addEventListener('click', function() {
      const code = refPill.getAttribute('data-ref');
      if (code && navigator.clipboard) {
        navigator.clipboard.writeText(code);
        const prev = refPill.textContent;
        refPill.textContent = 'Copied!';
        setTimeout(function() {
          refPill.textContent = prev;
        }, 1500);
      }
    });
  }

  // Sound chime
  function playVisitorChime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.start();
      osc.stop(ctx.currentTime + 0.36);
    } catch {}
  }

  // Launcher Icon SVGs
  const LAUNCHER_ICONS = {
    chat: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>',
    sparkles: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"></path></svg>',
    'message-circle': '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"></path></svg>',
    help: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
  };

  // Widget Visual Customizer Applier
  function applyWidgetCustomizer(cfg) {
    if (!cfg || !cfg.enabled) return;

    // 1. Positioning
    if (cfg.position === 'bottom-left') {
      container.style.left = '24px';
      container.style.right = 'auto';
      chatWindow.style.alignSelf = 'flex-start';
    } else {
      container.style.right = '24px';
      container.style.left = 'auto';
      chatWindow.style.alignSelf = 'flex-end';
    }

    // 2. Gradients & Colors
    const primary = cfg.primaryColor || '#4f46e5';
    const secondary = cfg.secondaryColor || '#3b82f6';
    const headerBg = cfg.headerBackground || '#0f172a';
    const radius = typeof cfg.borderRadius === 'number' ? cfg.borderRadius : 24;

    launcherBtn.style.background = `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)`;
    const chatHeader = document.getElementById('apex-chat-header');
    if (chatHeader) chatHeader.style.background = headerBg;
    chatWindow.style.borderRadius = `${radius}px`;
    if (sendBtn) sendBtn.style.background = primary;
    if (prechatSubmitBtn) prechatSubmitBtn.style.background = primary;

    // 3. Launcher Icon & Label
    if (launcherIconWrap && cfg.launcherIcon && LAUNCHER_ICONS[cfg.launcherIcon]) {
      launcherIconWrap.innerHTML = LAUNCHER_ICONS[cfg.launcherIcon];
    }
    if (launcherLabel) {
      if (cfg.launcherText && cfg.launcherText.trim()) {
        launcherLabel.textContent = cfg.launcherText.trim();
        launcherLabel.style.display = 'inline-block';
        launcherBtn.style.width = 'auto';
        launcherBtn.style.padding = '0 18px';
      } else {
        launcherLabel.style.display = 'none';
        launcherBtn.style.width = '58px';
        launcherBtn.style.padding = '0';
      }
    }

    // 4. Custom CSS Injection
    let customCssEl = document.getElementById('apex-customizer-css');
    if (!customCssEl) {
      customCssEl = document.createElement('style');
      customCssEl.id = 'apex-customizer-css';
      document.head.appendChild(customCssEl);
    }
    customCssEl.textContent = cfg.customCss || '';
  }

  // Targeted Proactive Playbooks Engine
  let activePlaybookRules = [];
  let firedPlaybookRuleIds = new Set();
  try {
    const saved = sessionStorage.getItem('apex_fired_playbooks');
    if (saved) {
      firedPlaybookRuleIds = new Set(JSON.parse(saved));
    }
  } catch {}

  function evaluatePlaybookTriggers(triggers) {
    if (triggers && Array.isArray(triggers)) {
      activePlaybookRules = triggers;
    }
    if (!activePlaybookRules || activePlaybookRules.length === 0 || !visitorId || isBlockedSession) return;

    const currentPath = (window.location.pathname || '/').toLowerCase();
    const currentRef = (document.referrer || '').toLowerCase();
    const dwellSeconds = Math.max(0, Math.floor((Date.now() - lastNavTime) / 1000));

    const docEl = document.documentElement;
    const scrollMax = (docEl.scrollHeight || document.body.scrollHeight) - window.innerHeight;
    const scrollDepth = scrollMax > 0 ? Math.round((window.scrollY / scrollMax) * 100) : 100;

    for (let i = 0; i < activePlaybookRules.length; i++) {
      const rule = activePlaybookRules[i];
      if (!rule.isActive || firedPlaybookRuleIds.has(rule.id)) continue;

      // Condition 1: URL match
      const urlMatch = rule.conditionUrlMatch || 'any';
      const urlVal = (rule.conditionUrlValue || '').toLowerCase().trim();
      let urlPassed = false;
      if (urlMatch === 'any' || !urlVal) {
        urlPassed = true;
      } else if (urlMatch === 'exact') {
        urlPassed = currentPath === urlVal;
      } else if (urlMatch === 'contains') {
        urlPassed = currentPath.includes(urlVal);
      } else if (urlMatch === 'startsWith') {
        urlPassed = currentPath.startsWith(urlVal);
      }
      if (!urlPassed) continue;

      // Condition 2: Dwell
      const minDwell = typeof rule.conditionMinDwellSeconds === 'number' ? rule.conditionMinDwellSeconds : 0;
      if (dwellSeconds < minDwell) continue;

      // Condition 3: Scroll Depth
      const minScroll = typeof rule.conditionMinScrollDepth === 'number' ? rule.conditionMinScrollDepth : 0;
      if (scrollDepth < minScroll) continue;

      // Condition 4: Referrer
      if (rule.conditionReferrerMatch && rule.conditionReferrerMatch.trim()) {
        const refPattern = rule.conditionReferrerMatch.toLowerCase().trim();
        if (!currentRef.includes(refPattern)) continue;
      }

      // Rule matched! Mark as fired so this rule does not spam visitor in this session
      firedPlaybookRuleIds.add(rule.id);
      try {
        sessionStorage.setItem('apex_fired_playbooks', JSON.stringify(Array.from(firedPlaybookRuleIds)));
      } catch {}

      const msgText = rule.actionMessage || "Hi! Can I answer any questions about our publishing packages?";
      const persona = rule.actionPersonaTitle || brandTitle || "Senior Acquisitions Specialist";

      if (rule.actionPersonaTitle && agentLabel) {
        agentLabel.textContent = rule.actionPersonaTitle;
      }

      appendMessage({
        senderType: 'rep',
        content: msgText,
      });

      if (rule.actionPlaySound !== false) {
        playVisitorChime();
      }

      if (rule.actionAutoOpenChat !== false && !isOpen) {
        isOpen = true;
        chatWindow.style.display = 'flex';
        launcherBadge.style.display = 'none';
        inputField.focus();
      }

      fetch(`${crmHost}/api/public/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'playbook_trigger',
          visitorId,
          ruleId: rule.id,
          ruleName: rule.name,
          actionMessage: msgText,
          personaTitle: persona,
        }),
      }).catch(() => {});

      break;
    }
  }

  // Handle Blacklist Block
  function showBlockedNotice(customMsg) {
    isBlockedSession = true;
    messagesBox.innerHTML = '<div class="apex-msg apex-msg-system" style="background:#fee2e2;color:#991b1b;border:1px solid #fecaca;padding:14px;border-radius:10px;text-align:center;font-weight:600;font-size:12px;">' + (customMsg || 'Access restricted by sales security.') + '</div>';
    inputForm.style.display = 'none';
    if (csatBar) csatBar.style.display = 'none';
  }

  // Handle Pre-Chat Gate Form
  function setupPreChat(config) {
    if (!config || !config.enabled || hasHandledPreChat) return;
    currentPreChatConfig = config;

    prechatTitle.textContent = config.title || "Let's Get Started";
    prechatSubtitle.textContent = config.subtitle || "Please share your project details so we can connect you with the right specialist.";

    prechatFields.innerHTML = '';

    if (config.requireName) {
      const inp = document.createElement('input');
      inp.id = 'apex-pc-name';
      inp.placeholder = 'Your Name';
      inp.style.cssText = 'width:100%;padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;font-size:11px;box-sizing:border-box;';
      prechatFields.appendChild(inp);
    }
    if (config.requireEmail) {
      const inp = document.createElement('input');
      inp.id = 'apex-pc-email';
      inp.type = 'email';
      inp.placeholder = 'Your Email Address';
      inp.style.cssText = 'width:100%;padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;font-size:11px;box-sizing:border-box;';
      prechatFields.appendChild(inp);
    }
    if (config.requirePhone) {
      const inp = document.createElement('input');
      inp.id = 'apex-pc-phone';
      inp.type = 'tel';
      inp.placeholder = 'Phone Number';
      inp.style.cssText = 'width:100%;padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;font-size:11px;box-sizing:border-box;';
      prechatFields.appendChild(inp);
    }
    if (config.requireGenre) {
      const genres = Array.isArray(config.genres) && config.genres.length > 0 ? config.genres : [];
      if (genres.length > 0) {
        const sel = document.createElement('select');
        sel.id = 'apex-pc-genre';
        sel.style.cssText = 'width:100%;padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;font-size:11px;box-sizing:border-box;background:#ffffff;color:#0f172a;';
        const placeholderOpt = document.createElement('option');
        placeholderOpt.value = '';
        placeholderOpt.textContent = 'Select Manuscript Genre...';
        sel.appendChild(placeholderOpt);
        genres.forEach(function(g) {
          const opt = document.createElement('option');
          opt.value = g;
          opt.textContent = g;
          sel.appendChild(opt);
        });
        prechatFields.appendChild(sel);
      } else {
        const inp = document.createElement('input');
        inp.id = 'apex-pc-genre';
        inp.placeholder = 'Manuscript Genre / Project Type';
        inp.style.cssText = 'width:100%;padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;font-size:11px;box-sizing:border-box;';
        prechatFields.appendChild(inp);
      }
    }

    if (config.allowSkip) {
      prechatSkipBtn.style.display = 'block';
    } else {
      prechatSkipBtn.style.display = 'none';
    }

    messagesBox.style.display = 'none';
    inputForm.style.display = 'none';
    prechatView.style.display = 'flex';
  }

  function completePreChatGate() {
    hasHandledPreChat = true;
    try {
      localStorage.setItem('apex_prechat_done_' + brandStorageSuffix, 'true');
      sessionStorage.setItem('apex_prechat_done_' + brandStorageSuffix, 'true');
    } catch {}
    prechatView.style.display = 'none';
    messagesBox.style.display = 'flex';
    inputForm.style.display = 'flex';
  }

  prechatSubmitBtn.addEventListener('click', async function() {
    const nameEl = document.getElementById('apex-pc-name');
    const emailEl = document.getElementById('apex-pc-email');
    const phoneEl = document.getElementById('apex-pc-phone');
    const genreEl = document.getElementById('apex-pc-genre');

    const name = nameEl ? nameEl.value.trim() : '';
    const email = emailEl ? emailEl.value.trim() : '';
    const phone = phoneEl ? phoneEl.value.trim() : '';
    const genre = genreEl ? genreEl.value.trim() : '';

    try {
      prechatSubmitBtn.disabled = true;
      prechatSubmitBtn.textContent = 'Connecting...';
      if (visitorId) {
        await fetch(`${crmHost}/api/public/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'pre_chat_submit',
            visitorId,
            authorName: name || undefined,
            email: email || undefined,
            phone: phone || undefined,
            genre: genre || undefined
          })
        });
      }
    } catch {} finally {
      completePreChatGate();
    }
  });

  prechatSkipBtn.addEventListener('click', function() {
    completePreChatGate();
  });

  // 1. INSTANT REGISTRATION UPON LANDING
  async function registerVisitorLanding() {
    try {
      const urlParams = new URLSearchParams(window.location.search || '');
      const gclid = urlParams.get('gclid');
      const utmSource = urlParams.get('utm_source');
      const utmMedium = urlParams.get('utm_medium');
      const utmCampaign = urlParams.get('utm_campaign');
      const utmTerm = urlParams.get('utm_term') || urlParams.get('keyword') || urlParams.get('q');
      let refSource = gclid ? 'Google Ads (Paid Search)' : utmSource ? `${utmSource} / ${utmMedium || 'cpc'}` : (document.referrer || 'Direct Search');

      const res = await fetch(`${crmHost}/api/public/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorId: visitorId || undefined,
          brandId,
          currentUrl: window.location.pathname || '/',
          currentSection: document.title || 'Browsing Website',
          searchKeyword: utmTerm || undefined,
          referralSource: refSource
        })
      });
      const data = await res.json();

      if (data.isBlocked) {
        showBlockedNotice(data.blockedMessage);
        return;
      }

      if (data.isOffline) {
        messagesBox.style.display = 'none';
        inputForm.style.display = 'none';
        offlineView.style.display = 'flex';
      }

      if (data.preChatConfig) {
        setupPreChat(data.preChatConfig);
      }

      if (data.widgetCustomizer) {
        applyWidgetCustomizer(data.widgetCustomizer);
      }

      if (data.playbookTriggers) {
        evaluatePlaybookTriggers(data.playbookTriggers);
      }

      if (data.success && data.visitorId) {
        visitorId = data.visitorId;
        try {
          localStorage.setItem('apex_visitor_' + brandStorageSuffix, visitorId);
          localStorage.setItem('customer_chat_visitor_' + brandStorageSuffix, visitorId);
          sessionStorage.setItem('apex_visitor_' + brandStorageSuffix, visitorId);
          document.cookie = 'crm_visitor_' + encodeURIComponent(brandStorageSuffix) + '=' + encodeURIComponent(visitorId) + '; path=/; max-age=31536000; SameSite=Lax';
        } catch {}

        if (data.visitor && data.visitor.referenceNumber && refPill) {
          refPill.textContent = data.visitor.referenceNumber;
          refPill.setAttribute('data-ref', data.visitor.referenceNumber);
          refPill.style.display = 'inline-block';
        }

        pollMessages();
      }
    } catch (e) {
      console.error('Apex Chat landing registration failed:', e);
    }
  }

  function appendMessage(msg) {
    const el = document.createElement('div');
    el.className = `apex-msg ${msg.senderType === 'author' ? 'apex-msg-author' : msg.senderType === 'system' ? 'apex-msg-system' : 'apex-msg-rep'}`;

    if (msg.senderType === 'rep') {
      const nameTag = document.createElement('div');
      nameTag.style.cssText = 'font-size: 10px; font-weight: 700; color: #4f46e5; margin-bottom: 2px;';
      nameTag.textContent = msg.senderName || 'Publishing Specialist';
      el.appendChild(nameTag);

      const contentSpan = document.createElement('div');
      contentSpan.textContent = msg.content;
      el.appendChild(contentSpan);
    } else {
      el.textContent = msg.content;
    }

    if (msg.depositData) {
      const dep = document.createElement('div');
      dep.className = 'apex-deposit-card';
      dep.innerHTML = `
        <strong>${msg.depositData.packageTitle}</strong><br/>
        Deposit: $${msg.depositData.depositAmount.toLocaleString()}<br/>
        <a href="${msg.depositData.paymentUrl}" target="_blank">Review & Pay Deposit</a>
      `;
      el.appendChild(dep);
    }

    // Keep typing indicator at the very bottom
    const existingTyping = document.getElementById('apex-rep-typing-indicator');
    if (existingTyping) {
      messagesBox.insertBefore(el, existingTyping);
    } else {
      messagesBox.appendChild(el);
    }
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  // 2. BACKGROUND POLLING
  async function pollMessages() {
    if (!visitorId || isBlockedSession) return;
    try {
      const res = await fetch(`${crmHost}/api/public/chat?visitorId=${encodeURIComponent(visitorId)}&brandId=${encodeURIComponent(brandId)}`);
      if (!res.ok) return;
      const data = await res.json();

      if (data.isBlocked) {
        showBlockedNotice(data.blockedMessage);
        return;
      }

      if (data.success) {
        if (data.widgetCustomizer) {
          applyWidgetCustomizer(data.widgetCustomizer);
        }

        if (data.playbookTriggers) {
          evaluatePlaybookTriggers(data.playbookTriggers);
        }

        if (data.visitor) {
          if (data.visitor.assignedRepName) {
            agentLabel.textContent = `Speaking with ${data.visitor.assignedRepName}`;
          } else {
            agentLabel.textContent = brandTitle;
          }
          if (data.visitor.referenceNumber && refPill) {
            refPill.textContent = data.visitor.referenceNumber;
            refPill.setAttribute('data-ref', data.visitor.referenceNumber);
            refPill.style.display = 'inline-block';
          }
          if (data.visitor.status === 'closed' && !data.visitor.csatRating) {
            csatBar.style.display = 'block';
          }
        }

        if (data.preChatConfig && !hasHandledPreChat) {
          setupPreChat(data.preChatConfig);
        }

        const msgs = data.messages || [];
        let hasNewRepMsg = false;

        msgs.forEach(m => {
          if (!knownMessageIds.has(m.id)) {
            knownMessageIds.add(m.id);
            appendMessage(m);
            if (m.senderType === 'rep') {
              hasNewRepMsg = true;
            }
          }
        });

        // Live Sales Rep Typing Indicator
        let typingEl = document.getElementById('apex-rep-typing-indicator');
        if (data.repTyping && data.repTyping.isTyping) {
          const repName = data.repTyping.repName || 'Publishing Specialist';
          if (!typingEl) {
            typingEl = document.createElement('div');
            typingEl.id = 'apex-rep-typing-indicator';
            typingEl.className = 'apex-msg apex-msg-rep';
            typingEl.style.cssText = 'font-style: italic; color: #64748b; background: #f8fafc; border: 1px solid #e2e8f0; display: inline-flex; align-items: center; gap: 4px; font-size: 11px;';
            messagesBox.appendChild(typingEl);
          }
          typingEl.innerHTML = `<span><strong>${repName}</strong> is typing...</span>`;
          messagesBox.scrollTop = messagesBox.scrollHeight;
        } else if (typingEl) {
          typingEl.remove();
        }

        // PROACTIVE TRIGGER: Pop chat open if rep triggers visitor
        if (hasNewRepMsg && !isOpen) {
          isOpen = true;
          chatWindow.style.display = 'flex';
          launcherBadge.style.display = 'none';
          playVisitorChime();
        }
      }
    } catch (e) {
      console.error('Apex Chat poll error:', e);
    }
  }

  // 3. SNEAK PEEK LIVE KEYSTROKE EMITTING
  inputField.addEventListener('input', function() {
    if (typingDebounceTimer) clearTimeout(typingDebounceTimer);
    if (!visitorId || isBlockedSession) return;

    const currentText = inputField.value;
    typingDebounceTimer = setTimeout(async function() {
      try {
        await fetch(`${crmHost}/api/public/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'typing',
            visitorId,
            typingText: currentText.trim() || null
          })
        });
      } catch {}
    }, 300);
  });

  // Handle author input submission
  inputForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    if (isBlockedSession) return;
    const text = inputField.value.trim();
    if (!text || !visitorId) return;

    inputField.value = '';
    sendBtn.disabled = true;

    // Reset sneak peek
    fetch(`${crmHost}/api/public/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'typing', visitorId, typingText: null })
    }).catch(() => {});

    appendMessage({ senderType: 'author', content: text });

    try {
      const res = await fetch(`${crmHost}/api/public/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorId,
          message: text,
          currentUrl: window.location.pathname || '/',
          currentSection: document.title || 'Live Chat'
        })
      });
      const data = await res.json();
      if (data.isBlocked) {
        showBlockedNotice(data.blockedMessage);
      }
    } catch (e) {
      console.error('Send error:', e);
    } finally {
      sendBtn.disabled = false;
    }
  });

  // 4. CSAT STARS CLICK HANDLER
  csatBar.querySelectorAll('.apex-star-btn').forEach(btn => {
    btn.addEventListener('click', async function() {
      const star = parseInt(btn.getAttribute('data-star') || '5', 10);
      csatBar.innerHTML = '<span>Thank you for your rating! ★</span>';
      if (!visitorId) return;
      try {
        await fetch(`${crmHost}/api/public/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'csat',
            visitorId,
            csatRating: star
          })
        });
      } catch {}
    });
  });

  // 5. EMAIL TRANSCRIPT BUTTON
  emailTranscriptBtn.addEventListener('click', async function() {
    if (!visitorId) return;
    const authorEmail = prompt('Enter the email address to receive your conversation transcript:');
    if (!authorEmail || !authorEmail.trim()) return;

    try {
      const res = await fetch(`${crmHost}/api/public/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'email_transcript',
          visitorId,
          email: authorEmail.trim()
        })
      });
      const data = await res.json();
      if (data.success) {
        alert(`✓ Full chat transcript dispatched to ${authorEmail.trim()}`);
      }
    } catch {
      alert('Could not dispatch transcript. Please verify your connection.');
    }
  });

  // 6. OFFLINE FORM SUBMIT
  offlineSubmitBtn.addEventListener('click', async function() {
    const text = document.getElementById('apex-offline-text').value;
    const eml = document.getElementById('apex-offline-email').value;
    if (!text.trim() || !eml.trim()) {
      alert('Please fill out your email and project details.');
      return;
    }
    try {
      await fetch(`${crmHost}/api/public/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'offline_inquiry',
          brandId,
          email: eml.trim(),
          message: text.trim(),
          currentUrl: window.location.pathname || '/'
        })
      });
      offlineView.innerHTML = '<h4 style="color:#16a34a;">Thank you!</h4><p style="font-size:11px;color:#64748b;">Your inquiry has been submitted. We will email you your publishing roadmap.</p>';
    } catch {}
  });

  // 7. BREADCRUMB / PAGE-PATH TRAIL TRACKING
  let lastNavTime = Date.now();
  let currentNavUrl = window.location.pathname || '/';

  function emitPageNavigation(newUrl, newTitle) {
    if (!visitorId || isBlockedSession) return;
    const dwell = Math.max(1, Math.round((Date.now() - lastNavTime) / 1000));
    lastNavTime = Date.now();
    currentNavUrl = newUrl || window.location.pathname || '/';

    fetch(`${crmHost}/api/public/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'page_navigation',
        visitorId,
        currentUrl: currentNavUrl,
        pageTitle: newTitle || document.title || 'Browsing Website',
        dwellSeconds: dwell
      })
    }).catch(() => {});

    // Re-evaluate playbook rules on page change
    evaluatePlaybookTriggers();
  }

  // Hook into browser history navigation for SPAs
  window.addEventListener('popstate', function() {
    emitPageNavigation(window.location.pathname, document.title);
  });

  // Scroll listener for scroll depth playbook rules
  window.addEventListener('scroll', function() {
    evaluatePlaybookTriggers();
  }, { passive: true });

  // 1-second ticker for dwell-time playbook triggers
  setInterval(function() {
    evaluatePlaybookTriggers();
  }, 1000);

  // START IMMEDIATELY: Register landing on load and poll every 2 seconds
  registerVisitorLanding();
  setInterval(pollMessages, 2000);
})();
