export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "tb-theme";

/**
 * Runs before first paint (inlined in <head>) so the page never flashes the wrong theme.
 * Saved choice wins; otherwise follow the phone's setting.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="light"}})();`;
