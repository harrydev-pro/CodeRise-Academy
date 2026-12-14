import { useEffect, useState } from "react";
import { Copy, Download, Ellipsis, Share, SquarePlus, X } from "lucide-react";

const DISMISS_KEY = "coderise-pwa-install-dismissed-until";
const LATER_DAYS = 7;
// Anything can open the install help (e.g. the footer's "Install the app" link):
//   window.dispatchEvent(new Event(SHOW_INSTALL_EVENT))
export const SHOW_INSTALL_EVENT = "coderise:show-install";

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

// iPhone / iPod, and iPads (iPadOS says it is a Mac, but Macs have no touch screen).
function isIOS() {
  const ua = window.navigator.userAgent;
  return /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && window.navigator.maxTouchPoints > 1);
}

const isIPad = () => /ipad/i.test(window.navigator.userAgent) || (/macintosh/i.test(window.navigator.userAgent) && window.navigator.maxTouchPoints > 1);

// Browsers built into other apps can't add anything to the Home Screen.
const IN_APP = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|Twitter|TikTok|musical_ly|LinkedInApp|Snapchat|Telegram/i;

// "safari" | "other" (Chrome, Edge, Firefox… on iOS) | "in-app"
function iosBrowser() {
  const ua = window.navigator.userAgent;
  if (IN_APP.test(ua)) return "in-app";
  if (/CriOS|EdgiOS|FxiOS|OPiOS|YaBrowser|DuckDuckGo/i.test(ua)) return "other";
  // Safari has "Safari/" in its user agent; web views built into apps usually don't.
  return /Safari\//.test(ua) ? "safari" : "in-app";
}

// iOS steps: Add to Home Screen has to be done by hand (Apple has no install button for sites).
function IOSSteps({ browser }) {
  const [copied, setCopied] = useState(false);

  if (browser === "in-app") {
    async function copyLink() {
      try {
        await navigator.clipboard.writeText(window.location.origin);
        setCopied(true);
      } catch {
        setCopied(false);
      }
    }
    return (
      <>
        <p>This app&apos;s built-in browser can&apos;t install CodeRise. Open the site in <strong>Safari</strong> first:</p>
        <ol className="pwa-steps">
          <li>Tap <Ellipsis size={16} aria-label="the menu button" /> or the Safari icon, then <strong>Open in Safari</strong>.</li>
          <li>Or copy the link and paste it into Safari.</li>
        </ol>
        <button type="button" className="pwa-copy" onClick={copyLink}>
          <Copy size={15} aria-hidden="true" /> {copied ? "Link copied" : "Copy link"}
        </button>
      </>
    );
  }

  const shareWhere = browser === "safari"
    ? (isIPad() ? "at the top of the screen" : "in the bar at the bottom of the screen")
    : "next to the address bar";
  return (
    <>
      <ol className="pwa-steps">
        <li>
          Tap <Share size={16} aria-label="Share" /> <strong>Share</strong> {shareWhere}.
          {" "}If you can&apos;t see it, tap <Ellipsis size={16} aria-label="the menu button" /> first.
        </li>
        <li>Scroll down and tap <SquarePlus size={16} aria-hidden="true" /> <strong>Add to Home Screen</strong>.</li>
        <li>Tap <strong>Add</strong>. CodeRise appears on your Home Screen like an app.</li>
      </ol>
      {browser === "other" && <p className="pwa-note">Don&apos;t see &quot;Add to Home Screen&quot;? Open this page in Safari and try again.</p>}
    </>
  );
}

export default function PWAInstallPrompt() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [visible, setVisible] = useState(false);
  const [ios] = useState(() => typeof window !== "undefined" && isIOS());
  const [browser] = useState(() => (typeof window !== "undefined" && isIOS() ? iosBrowser() : null));

  useEffect(() => {
    const onShow = () => setVisible(true);
    window.addEventListener(SHOW_INSTALL_EVENT, onShow);
    if (isStandalone()) return () => window.removeEventListener(SHOW_INSTALL_EVENT, onShow);

    let timer;
    let dismissedUntil = 0;
    try {
      dismissedUntil = Number(localStorage.getItem(DISMISS_KEY) || 0);
    } catch {
      // Continue without dismissal persistence when browser storage is unavailable.
    }
    const allowed = dismissedUntil <= Date.now();

    const showIfAllowed = () => {
      if (!allowed || document.visibilityState !== "visible") return;
      timer = window.setTimeout(() => setVisible(true), 5000);
    };

    const onBeforeInstall = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
      showIfAllowed();
    };
    const onInstalled = () => {
      setVisible(false);
      setInstallPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    if (isIOS()) showIfAllowed();

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(SHOW_INSTALL_EVENT, onShow);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  function later() {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now() + LATER_DAYS * 24 * 60 * 60 * 1000));
    } catch {
      // The prompt still closes for this visit if browser storage is unavailable.
    }
    setVisible(false);
  }

  async function install() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    setInstallPrompt(null);
    if (choice.outcome === "accepted") setVisible(false);
  }

  if (!visible) return null;

  const standalone = isStandalone();
  // Desktop / Android browser that can't install (Firefox, Safari on Mac…) or the browser
  // hasn't offered it yet: explain instead of showing a button that does nothing.
  const manual = !ios && !installPrompt;

  return (
    <aside className={`pwa-install-prompt${ios ? " is-ios" : ""}`} role="region" aria-label="Install CodeRise Academy">
      <div className="pwa-install-copy">
        <strong>Install CodeRise Academy</strong>
        {standalone ? (
          <p>You&apos;re already using the CodeRise app.</p>
        ) : ios ? (
          <IOSSteps browser={browser} />
        ) : manual ? (
          <p>Use Chrome or Edge and choose <strong>Install CodeRise Academy</strong> from the browser menu (or the install icon in the address bar).</p>
        ) : (
          <p>Add the app to your home screen or desktop for quick access.</p>
        )}
      </div>
      <div className="pwa-install-actions">
        {ios || manual || standalone ? (
          <button type="button" className="pwa-install" onClick={later}>Got it</button>
        ) : (
          <>
            <button type="button" className="pwa-later" onClick={later}>Later</button>
            <button type="button" className="pwa-install" onClick={install} aria-label="Install app">
              <Download size={16} aria-hidden="true" /> Install
            </button>
          </>
        )}
        <button type="button" className="pwa-dismiss" onClick={later} aria-label="Close install help"><X size={18} aria-hidden="true" /></button>
      </div>
    </aside>
  );
}
