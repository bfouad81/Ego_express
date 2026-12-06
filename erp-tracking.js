// erp-tracking.js - Future-Ready ERP Shipment Tracking Module for EGO Express
(function () {
    'use strict';

    // Central ERP Configuration (Update endpoint & apiKey when connecting to Exceed ERP API)
    window.EGO_ERP_CONFIG = {
        enabled: false, // Set to true once ERP tracking endpoint is live
        apiBaseUrl: 'https://erp.egokw.com/api/v1', // Replace with actual Exceed ERP API gateway
        trackingEndpoint: '/shipments/track',
        timeoutMs: 10000
    };

    /**
     * Query shipment status from ERP API (or return structured placeholder until enabled)
     * @param {string} trackingNumber - HAWB / AWB / B/L / Tracking Reference
     */
    async function fetchShipmentFromERP(trackingNumber) {
        const cleanRef = (trackingNumber || '').trim().toUpperCase();
        if (!cleanRef) {
            return { ok: false, error: 'EMPTY_REF' };
        }

        if (!window.EGO_ERP_CONFIG.enabled) {
            return {
                ok: true,
                mode: 'PENDING_ERP_INTEGRATION',
                reference: cleanRef,
                messageEn: 'Live ERP tracking integration is scheduled soon. Contact our operations team on WhatsApp (+965 5050 4886) with your reference number for instant status.',
                messageAr: 'ربط التتبع المباشر مع نظام ERP قيد التفعيل قريباً. يمكنك التواصل معنا عبر واتساب (+965 5050 4886) برقم الشحنة لمعرفة الحالة فوراً.'
            };
        }

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), window.EGO_ERP_CONFIG.timeoutMs);

        try {
            const url = `${window.EGO_ERP_CONFIG.apiBaseUrl}${window.EGO_ERP_CONFIG.trackingEndpoint}?ref=${encodeURIComponent(cleanRef)}`;
            const response = await fetch(url, {
                method: 'GET',
                headers: { 'Accept': 'application/json' },
                signal: controller.signal
            });
            clearTimeout(timer);

            if (!response.ok) {
                throw new Error(`HTTP_${response.status}`);
            }

            const data = await response.json();
            return { ok: true, mode: 'LIVE_ERP', reference: cleanRef, data };
        } catch (err) {
            clearTimeout(timer);
            return { ok: false, error: err.message || 'NETWORK_ERROR', reference: cleanRef };
        }
    }

    // Global handler used by tracking forms across pages
    window.handleERPTrackSubmit = async function (event) {
        if (event) event.preventDefault();
        const input = document.getElementById('trackingNumber');
        const resultBox = document.getElementById('trackingResultBox');
        if (!input) return;

        const ref = input.value.trim();
        if (!ref) return;

        const lang = localStorage.getItem('preferred-lang') === 'ar' ? 'ar' : 'en';

        if (resultBox) {
            resultBox.style.display = 'block';
            resultBox.innerHTML = lang === 'ar'
                ? 'جاري التحقق من حالة الشحنة...'
                : 'Checking shipment status...';
        }

        const res = await fetchShipmentFromERP(ref);

        if (resultBox) {
            if (res.ok && res.mode === 'PENDING_ERP_INTEGRATION') {
                resultBox.innerHTML = `
                    <div style="margin-bottom:10px;font-weight:700;color:#ff3333;">
                        ${lang === 'ar' ? 'رقم المرجع:' : 'Reference:'} <span dir="ltr">${res.reference}</span>
                    </div>
                    <p style="margin:0;line-height:1.6;">${lang === 'ar' ? res.messageAr : res.messageEn}</p>
                `;
            } else if (res.ok && res.mode === 'LIVE_ERP') {
                const status = res.data.status || (lang === 'ar' ? 'قيد المعالجة' : 'In Progress');
                const origin = res.data.origin || '-';
                const destination = res.data.destination || '-';
                const updated = res.data.lastUpdate || '-';
                resultBox.innerHTML = `
                    <div style="display:grid;gap:8px;text-align:${lang === 'ar' ? 'right' : 'left'};">
                        <div><strong>${lang === 'ar' ? 'رقم الشحنة:' : 'Tracking #:'}</strong> <span dir="ltr">${res.reference}</span></div>
                        <div><strong>${lang === 'ar' ? 'الحالة:' : 'Status:'}</strong> ${status}</div>
                        <div><strong>${lang === 'ar' ? 'المسار:' : 'Route:'}</strong> ${origin} → ${destination}</div>
                        <div><strong>${lang === 'ar' ? 'آخر تحديث:' : 'Last Update:'}</strong> ${updated}</div>
                    </div>
                `;
            } else {
                resultBox.innerHTML = lang === 'ar'
                    ? 'تعذر جلب بيانات الشحنة حالياً. يرجى التأكد من الرقم أو المحاولة لاحقاً.'
                    : 'Unable to retrieve shipment details right now. Please verify the reference number or try again later.';
            }
        }
    };

    window.EGO_ERP_TRACKING = {
        fetchShipmentFromERP
    };
})();
