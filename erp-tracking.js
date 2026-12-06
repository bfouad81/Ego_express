// erp-tracking.js - Shipment Tracking Module for EGO Express
// Demo mode shows sample shipments until the Exceed ERP tracking API is connected.
(function () {
    'use strict';

    // Central ERP Configuration (set enabled:true and the real endpoint when the Exceed ERP API is live)
    window.EGO_ERP_CONFIG = {
        enabled: false,
        apiBaseUrl: 'https://erp.egokw.com/api/v1', // Replace with actual Exceed ERP API gateway
        trackingEndpoint: '/shipments/track',
        timeoutMs: 10000,
        referencePattern: /^SHP_\d{3,}$/
    };

    // Sample shipments shown while the ERP integration is pending
    const DEMO_SHIPMENTS = {
        'SHP_00101': {
            service: { en: 'Air Freight', ar: 'شحن جوي' },
            origin: { en: 'Dubai, UAE', ar: 'دبي، الإمارات' },
            destination: { en: 'Kuwait City, Kuwait', ar: 'مدينة الكويت، الكويت' },
            shipper: 'Gulf Trading LLC',
            consignee: 'Al Noor General Trading Co.',
            pieces: 4, weight: '86 kg', eta: '2026-12-09',
            step: 4,
            status: { en: 'Out for Delivery', ar: 'خرجت للتوصيل' },
            events: [
                { date: '2026-12-02 10:15', en: 'Shipment booked', ar: 'تم حجز الشحنة' },
                { date: '2026-12-03 18:40', en: 'Departed Dubai (DXB)', ar: 'غادرت دبي (DXB)' },
                { date: '2026-12-04 09:05', en: 'Arrived Kuwait (KWI)', ar: 'وصلت الكويت (KWI)' },
                { date: '2026-12-05 13:30', en: 'Customs cleared', ar: 'تم التخليص الجمركي' },
                { date: '2026-12-06 08:20', en: 'Out for delivery', ar: 'خرجت للتوصيل' }
            ]
        },
        'SHP_00102': {
            service: { en: 'Ocean Freight (LCL)', ar: 'شحن بحري (LCL)' },
            origin: { en: 'Jebel Ali, UAE', ar: 'جبل علي، الإمارات' },
            destination: { en: 'Shuwaikh Port, Kuwait', ar: 'ميناء الشويخ، الكويت' },
            shipper: 'Emirates Building Supplies',
            consignee: 'Kuwait Build Mart',
            pieces: 12, weight: '1,450 kg', eta: '2026-12-14',
            step: 2,
            status: { en: 'In Transit', ar: 'في الطريق' },
            events: [
                { date: '2026-11-30 11:00', en: 'Shipment booked', ar: 'تم حجز الشحنة' },
                { date: '2026-12-01 16:45', en: 'Received at origin warehouse', ar: 'استلام في مخزن المنشأ' },
                { date: '2026-12-04 07:30', en: 'Vessel departed Jebel Ali', ar: 'غادرت السفينة جبل علي' }
            ]
        },
        'SHP_00103': {
            service: { en: 'Land Transport', ar: 'نقل بري' },
            origin: { en: 'Kuwait City, Kuwait', ar: 'مدينة الكويت، الكويت' },
            destination: { en: 'Ajman, UAE', ar: 'عجمان، الإمارات' },
            shipper: 'Kuwait Logistics Hub',
            consignee: 'Ajman Retail Group',
            pieces: 20, weight: '3,200 kg', eta: '2026-11-28',
            step: 5,
            status: { en: 'Delivered', ar: 'تم التسليم' },
            events: [
                { date: '2026-11-20 09:00', en: 'Shipment booked', ar: 'تم حجز الشحنة' },
                { date: '2026-11-21 06:30', en: 'Truck departed Kuwait', ar: 'غادرت الشاحنة الكويت' },
                { date: '2026-11-23 14:10', en: 'Border customs cleared', ar: 'تم التخليص الجمركي على الحدود' },
                { date: '2026-11-26 10:40', en: 'Arrived Ajman', ar: 'وصلت عجمان' },
                { date: '2026-11-27 15:25', en: 'Delivered — signed by receiver', ar: 'تم التسليم — وقّع المستلم' }
            ]
        }
    };

    const STEPS = [
        { en: 'Booked', ar: 'تم الحجز' },
        { en: 'In Transit', ar: 'في الطريق' },
        { en: 'Customs', ar: 'الجمارك' },
        { en: 'Out for Delivery', ar: 'للتوصيل' },
        { en: 'Delivered', ar: 'تم التسليم' }
    ];

    function esc(s) {
        return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    function normalize(ref) {
        return (ref || '').trim().toUpperCase().replace(/-/g, '_');
    }

    async function fetchShipmentFromERP(trackingNumber) {
        const cleanRef = normalize(trackingNumber);
        if (!cleanRef) return { ok: false, error: 'EMPTY_REF' };
        if (!window.EGO_ERP_CONFIG.referencePattern.test(cleanRef)) {
            return { ok: false, error: 'BAD_FORMAT', reference: cleanRef };
        }

        if (!window.EGO_ERP_CONFIG.enabled) {
            if (DEMO_SHIPMENTS[cleanRef]) {
                return { ok: true, mode: 'DEMO', reference: cleanRef, data: DEMO_SHIPMENTS[cleanRef] };
            }
            return { ok: true, mode: 'PENDING_ERP_INTEGRATION', reference: cleanRef };
        }

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), window.EGO_ERP_CONFIG.timeoutMs);
        try {
            const url = `${window.EGO_ERP_CONFIG.apiBaseUrl}${window.EGO_ERP_CONFIG.trackingEndpoint}?ref=${encodeURIComponent(cleanRef)}`;
            const response = await fetch(url, { method: 'GET', headers: { 'Accept': 'application/json' }, signal: controller.signal });
            clearTimeout(timer);
            if (!response.ok) throw new Error(`HTTP_${response.status}`);
            const data = await response.json();
            return { ok: true, mode: 'LIVE_ERP', reference: cleanRef, data };
        } catch (err) {
            clearTimeout(timer);
            return { ok: false, error: err.message || 'NETWORK_ERROR', reference: cleanRef };
        }
    }

    function renderShipment(ref, d, lang, isDemo) {
        const ar = lang === 'ar';
        const t = (o) => esc(ar ? o.ar : o.en);
        const steps = STEPS.map((s, i) => `
            <div class="ego-trk-step${i < d.step ? ' done' : ''}${i === d.step - 1 ? ' current' : ''}">
                <span class="ego-trk-dot">${i < d.step ? '✓' : i + 1}</span>
                <span class="ego-trk-label">${t(s)}</span>
            </div>`).join('');
        const events = d.events.slice().reverse().map((e, i) => `
            <li class="${i === 0 ? 'latest' : ''}">
                <span class="ego-trk-date" dir="ltr">${esc(e.date)}</span>
                <span>${t(e)}</span>
            </li>`).join('');
        const row = (k, v) => `<div class="ego-trk-cell"><small>${k}</small><strong>${v}</strong></div>`;
        return `
            <div class="ego-trk" dir="${ar ? 'rtl' : 'ltr'}">
                ${isDemo ? `<div class="ego-trk-demo">${ar ? 'بيانات تجريبية — سيتم الربط مع نظام ERP قريباً' : 'Demo data — live ERP tracking coming soon'}</div>` : ''}
                <div class="ego-trk-head">
                    <div><small>${ar ? 'رقم الشحنة' : 'Tracking #'}</small><div class="ego-trk-ref" dir="ltr">${esc(ref)}</div></div>
                    <span class="ego-trk-status s${d.step}">${t(d.status)}</span>
                </div>
                <div class="ego-trk-route">
                    <span>${t(d.origin)}</span><span class="ego-trk-arrow">${ar ? '←' : '→'}</span><span>${t(d.destination)}</span>
                </div>
                <div class="ego-trk-steps">${steps}</div>
                <div class="ego-trk-grid">
                    ${row(ar ? 'الخدمة' : 'Service', t(d.service))}
                    ${row(ar ? 'المرسل' : 'Shipper', `<bdi>${esc(d.shipper)}</bdi>`)}
                    ${row(ar ? 'المرسل إليه' : 'Consignee', `<bdi>${esc(d.consignee)}</bdi>`)}
                    ${row(ar ? 'عدد الطرود' : 'Pieces', esc(d.pieces))}
                    ${row(ar ? 'الوزن' : 'Weight', `<span dir="ltr">${esc(d.weight)}</span>`)}
                    ${row(ar ? 'الوصول المتوقع' : (d.step === 5 ? 'Delivered on' : 'Estimated delivery'), `<span dir="ltr">${esc(d.eta)}</span>`)}
                </div>
                <h4 class="ego-trk-h">${ar ? 'سجل الحركة' : 'Shipment history'}</h4>
                <ul class="ego-trk-events">${events}</ul>
            </div>`;
    }

    function injectStyles() {
        if (document.getElementById('ego-trk-styles')) return;
        const css = `
        .ego-trk{text-align:start;font-size:14px;color:#2c2c2c}
        .ego-trk-demo{background:#fff4e5;color:#a15c00;border:1px solid #ffd8a8;border-radius:10px;padding:8px 12px;margin-bottom:14px;font-size:13px;text-align:center}
        .ego-trk-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
        .ego-trk-head small,.ego-trk-cell small{color:#888;font-size:12px;display:block}
        .ego-trk-ref{font-size:22px;font-weight:800;letter-spacing:1px}
        .ego-trk-status{padding:6px 14px;border-radius:20px;font-weight:700;font-size:13px;background:#fff0f0;color:#ff3333}
        .ego-trk-status.s5{background:#e8f8ee;color:#1e8e4a}
        .ego-trk-route{display:flex;gap:10px;align-items:center;margin:12px 0 18px;font-weight:600;flex-wrap:wrap}
        .ego-trk-arrow{color:#ff3333;font-size:18px}
        .ego-trk-steps{display:flex;justify-content:space-between;position:relative;margin:10px 0 22px}
        .ego-trk-steps:before{content:"";position:absolute;top:15px;left:8%;right:8%;height:3px;background:#e5e5e5}
        .ego-trk-step{display:flex;flex-direction:column;align-items:center;gap:6px;flex:1;position:relative;z-index:1}
        .ego-trk-dot{width:32px;height:32px;border-radius:50%;background:#e5e5e5;color:#777;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px}
        .ego-trk-step.done .ego-trk-dot{background:#ff3333;color:#fff}
        .ego-trk-step.current .ego-trk-dot{box-shadow:0 0 0 5px rgba(255,51,51,.2)}
        .ego-trk-label{font-size:11px;text-align:center;color:#666}
        .ego-trk-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:16px}
        .ego-trk-cell{background:#f7f7f7;border-radius:10px;padding:10px 12px}
        .ego-trk-h{margin:6px 0 10px;font-size:15px}
        .ego-trk-events{list-style:none;margin:0;padding:0;border-inline-start:2px solid #eee}
        .ego-trk-events li{padding:6px 14px;position:relative;display:flex;gap:12px;flex-wrap:wrap}
        .ego-trk-events li.latest{font-weight:700}
        .ego-trk-events li:before{content:"";position:absolute;inset-inline-start:-6px;top:12px;width:10px;height:10px;border-radius:50%;background:#ccc}
        .ego-trk-events li.latest:before{background:#ff3333}
        .ego-trk-date{color:#888;min-width:125px}
        .ego-demo-refs{margin-top:14px;font-size:13px;color:#ddd}
        .ego-demo-refs button{background:transparent;border:1px solid rgba(255,255,255,.5);color:#fff;border-radius:16px;padding:4px 12px;margin:4px;cursor:pointer;font-size:13px}
        .ego-demo-refs button:hover{background:#ff3333;border-color:#ff3333}
        @media(max-width:600px){.ego-trk-label{font-size:9px}.ego-trk-dot{width:26px;height:26px}.ego-trk-steps:before{top:12px}}`;
        const style = document.createElement('style');
        style.id = 'ego-trk-styles';
        style.textContent = css;
        document.head.appendChild(style);
    }

    // Global handler used by tracking forms across pages
    window.handleERPTrackSubmit = async function (event) {
        if (event) event.preventDefault();
        const input = document.getElementById('trackingNumber');
        const resultBox = document.getElementById('trackingResultBox');
        if (!input || !resultBox) return;
        const ref = input.value.trim();
        if (!ref) return;

        injectStyles();
        const lang = localStorage.getItem('preferred-lang') === 'ar' ? 'ar' : 'en';
        resultBox.style.display = 'block';
        resultBox.textContent = lang === 'ar' ? 'جاري التحقق من حالة الشحنة...' : 'Checking shipment status...';

        const res = await fetchShipmentFromERP(ref);

        if (res.ok && (res.mode === 'DEMO' || res.mode === 'LIVE_ERP')) {
            resultBox.innerHTML = renderShipment(res.reference, res.data, lang, res.mode === 'DEMO');
        } else if (res.ok && res.mode === 'PENDING_ERP_INTEGRATION') {
            resultBox.innerHTML = `
                <div style="margin-bottom:10px;font-weight:700;color:#ff3333;">${lang === 'ar' ? 'رقم الشحنة:' : 'Tracking #:'} <span dir="ltr">${esc(res.reference)}</span></div>
                <p style="margin:0;line-height:1.6;">${lang === 'ar'
                    ? 'لم يتم العثور على هذه الشحنة في البيانات التجريبية. ربط التتبع المباشر مع نظام ERP قيد التفعيل؛ تواصل معنا عبر واتساب (+965 5050 4886) برقم الشحنة لمعرفة حالتها.'
                    : 'This shipment is not in the demo data. Live ERP tracking is coming soon; contact us on WhatsApp (+965 5050 4886) with your tracking number for its status.'}</p>`;
        } else if (res.error === 'BAD_FORMAT') {
            resultBox.textContent = lang === 'ar'
                ? 'صيغة رقم الشحنة غير صحيحة. يجب أن يبدأ الرقم بـ SHP_ متبوعاً بأرقام، مثل SHP_00101.'
                : 'Invalid tracking number. It must start with SHP_ followed by digits, for example SHP_00101.';
        } else {
            resultBox.textContent = lang === 'ar'
                ? 'تعذر جلب بيانات الشحنة حالياً. يرجى التأكد من الرقم أو المحاولة لاحقاً.'
                : 'Unable to retrieve shipment details right now. Please verify the tracking number or try again later.';
        }
        resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    // Clickable demo numbers under the tracking form
    function addDemoChips() {
        const form = document.querySelector('.track-form');
        const input = document.getElementById('trackingNumber');
        if (!form || !input || window.EGO_ERP_CONFIG.enabled || document.querySelector('.ego-demo-refs')) return;
        injectStyles();
        const box = document.createElement('div');
        box.className = 'ego-demo-refs';
        box.innerHTML = '<span data-en="Try a demo number:" data-ar="جرّب رقماً تجريبياً:">Try a demo number:</span> ' +
            Object.keys(DEMO_SHIPMENTS).map(k => `<button type="button" dir="ltr">${k}</button>`).join('');
        box.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
            input.value = b.textContent;
            window.handleERPTrackSubmit();
        }));
        form.insertAdjacentElement('afterend', box);
        if (localStorage.getItem('preferred-lang') === 'ar') {
            const s = box.querySelector('span');
            s.textContent = s.getAttribute('data-ar');
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', addDemoChips);
    } else {
        addDemoChips();
    }

    window.EGO_ERP_TRACKING = { fetchShipmentFromERP, DEMO_SHIPMENTS };
})();
