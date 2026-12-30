export const symbols={flights:'✈',buses:'▰',trains:'▤',events:'♫',movies:'▣',accommodation:'⌂'};
export const labels={flights:'Flight',buses:'Bus',trains:'Train',events:'Event',movies:'Movie',accommodation:'Stay'};
export function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
export function money(value){return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value)}
