import type { Metadata } from 'next';
import { DM_Sans, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { BUILD } from './build';
import Preloader from './Preloader';
import RouteLoader from './RouteLoader';
import CustomCursor from './CustomCursor';

// Fonts are downloaded at build time and served from this site, so no render-blocking request to Google Fonts.
// globals.css uses them through these CSS variables.
// The two text fonts are preloaded and use display 'optional': the browser waits briefly for them before the first paint
// and never swaps them in later, so text does not jump (layout shift) when a font arrives late on a slow connection.
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm', display: 'optional' });
const grotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-grotesk', display: 'optional' });
// The mono font only dresses small labels and the code card, so it is not part of the first paint: its class is kept in
// data-mono and added to <html> once the page has loaded (see Preloader.tsx). Until then globals.css gives --font-mono
// the system monospace fonts. This keeps its download out of the first screen's critical path.
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap', preload: false });

export const metadata: Metadata = {
  title: 'Ragib Ahsan | Portfolio',
  description: 'Data Science, Machine Learning and Full-Stack Development portfolio.'
};

// Runs before paint so the saved (or system) theme is applied without a flash. Opened on a #section link, every section
// is laid out at once (cv-all, see .page in globals.css) so the browser lands on the right spot.
const themeScript = `try{if(location.hash)document.documentElement.classList.add('cv-all');var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.dataset.theme=t}catch(e){}`;

// A reload always starts on the home page, at the top: from a project page it goes to "/", and on the home page it drops
// the #section hash (left by the nav links) and the saved scroll position, so the browser does not jump down. Only a
// reload does this; opening a link to a project page or a section directly still lands there. The browser decides
// whether to restore the scroll position from the setting of the page being left, so scroll restoration is turned off
// as the page is left (pagehide); while the page is open, back and forward keep their normal scrolling.
const reloadHomeScript = `try{addEventListener('pagehide',function(){history.scrollRestoration='manual'});var n=performance.getEntriesByType('navigation')[0];if(n&&n.type==='reload'){if(location.pathname!=='/'){location.replace('/')}else{if(location.hash)history.replaceState(null,'','/'+location.search);window.scrollTo(0,0)}}}catch(e){}`;

// Form-filling extensions (Edge autofill and some password managers) stamp an fdprocessedid attribute on every button and
// input before React hydrates, which React reports as a hydration mismatch. This removes the attribute as soon as it
// appears; the observer's callback runs before React's hydration tasks, so React never sees it.
const stripExtensionAttrs = `try{var A='fdprocessedid';new MutationObserver(function(l){for(var i=0;i<l.length;i++){var m=l[i];if(m.attributeName===A)m.target.removeAttribute(A)}}).observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:[A]})}catch(e){}`;

// Phone browsers keep a tab's page in memory and show it again unchanged when the tab is reopened, so a page opened
// before a deployment would keep showing the old site. Whenever the page is shown again (and once after it loads) it
// asks /version which deployment is live; if that differs from the one it was built with, it reloads, once per version.
const updateCheck = `try{var B=${JSON.stringify(BUILD)};if(B!=='dev'){var c=function(){fetch('/version',{cache:'no-store'}).then(function(r){return r.ok?r.text():B}).then(function(v){v=v.trim();if(v&&v!==B&&sessionStorage.getItem('reloaded-for')!==v){sessionStorage.setItem('reloaded-for',v);location.reload()}}).catch(function(){})};document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')c()});addEventListener('pageshow',function(e){if(e.persisted)c()});addEventListener('load',function(){setTimeout(c,3000)})}}catch(e){}`;

// Extensions such as Grammarly also add attributes to <html> and <body>; suppressHydrationWarning ignores those there.
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${dmSans.variable} ${grotesk.variable}`} data-mono={mono.variable} suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: reloadHomeScript + themeScript + stripExtensionAttrs + updateCheck }}/></head><body suppressHydrationWarning><Preloader/><RouteLoader/>{children}<CustomCursor/></body></html>;
}
