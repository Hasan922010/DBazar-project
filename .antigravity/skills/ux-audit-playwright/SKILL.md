---
name: ux-audit-playwright
description: DBazar Frontend ekranlarini (Web-Portal, Offline-First POS, Mobile App) Playwright va avtomatlashtirilgan DOM/UX auditi orqali /ui-minimalist-design qoidalariga 100% mosligini tekshirish ko'nikmasi.
---

# DBazar Playwright & Minimalist UX/UI Avto-Audit Qoidalari (`/ux-audit-playwright`)

Ushbu ko'nikma `apps/web-portal`, `apps/pos-client` va `apps/mobile-app` ekranlarini `.antigravity/skills/ui-minimalist-design/SKILL.md` dagi 5 ta majburiy mezon bo'yicha avtomatik tekshiradi:

## 1. Avtomatik Tekshiriladigan 5 ta Mezon (Verification Gates)

1. **3-Soniya Qoidasi (1 Ekran = 1 Primary CTA):**
   - Har bir ekranda faqat **1 ta** `[data-primary-cta="true"]` (`.btn-primary-cta` yoki `.btn-pos-pay`) asosiy yorqin harakat tugmasi bo'lishi shart.
   - Barcha ikkinchi darajali tugmalar (`Batafsil`, `Bekor qilish`, `Xaritada ochish`, `Qo'ng'iroq`) `.btn-secondary` (`outline` / `ghost`) ko'rinishida bo'ladi.
2. **Zero Jargon (0 ta Texnik Atama):**
   - Ekranda foydalanuvchiga ko'rinadigan matnlarda `SKU`, `Product Variant`, `VMI`, `Sell-Through`, `Days of Supply`, `Escrow`, `Sub-order`, `Batch ID`, `Lot ID`, `Auto Stock Import`, `Debt Book`, `BNPL`, `Offline Queue Pending`, `Error 500`, `Network Failed` so'zlari qat'iyan taqiqlanadi.
3. **Minimalistik Tokenlar, `tabular-nums` va Bosish Maydoni (`48px+` / `56px+`):**
   - CSS da `--bg-page: #F8FAFC`, `--bg-surface: #FFFFFF`, `--border-subtle: #E2E8F0`, `--text-primary: #0F172A`, `--text-secondary: #475569`, `--brand-primary: #2563EB`, `--status-success: #16A34A`, `--status-warning: #D97706`, `--status-danger: #DC2626` tokenlari mavjud bo'lishi shart.
   - Barcha narx va miqdorlar `.tabular-nums` klasiga ega bo'lishi, Web/Mobil asosiy tugmalar `>= 48px`, POS kassa `TO'LASH (F12)` tugmasi `>= 56px` va POS ekrani **60% / 40%** nisbatda bo'linishi shart.
4. **Progressive Disclosure (17 xonali MXIK va Partiya faqat Drawer ichida):**
   - 17 xonali soliq katalog kodi va `Partiya raqami` asosiy jadvalda ko'rinmaydi — faqat `Batafsil` bosilganda yon *Drawer* ichida ochiladi.
5. **Yuklanish (Skeleton), Bo'sh Holat (Empty State), Oflayn va Xato Holatlari + Mobil Thumb Zone:**
   - Bo'sh, yuklanish va xatolik holatlarida texnik kod (`500`) emas, sodda o'zbekcha izoh (*"Aloqa uzildi — qayta urinib ko'ring"*, *"Oflayn rejim — kassa ishlamoqda"*) va 1 ta harakat tugmasi chiqadi.
   - Mobil Haydovchi ekranida joriy do'kon nomi, manzil, `Xaritada ochish`, `Qo'ng'iroq` va pastki Thumb Zone da bitta katta holat tugmasi (`Ombordan oldim` -> `Yo'lga chiqdim` -> `Topshirdim`) joylashadi.
