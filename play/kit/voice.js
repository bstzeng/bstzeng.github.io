import { isMuted } from "./kit.js";
/** 念出中文（瀏覽器有內建語音才會有聲音，沒有就安靜） */
export function speak(s, rate = .95) { if (isMuted() || !("speechSynthesis" in window)) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(s); u.lang = "zh-TW"; u.rate = rate; u.pitch = 1.25; speechSynthesis.speak(u); } catch { /* 不支援就算了 */ } }
