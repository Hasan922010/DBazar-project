---
name: ui-minimalist-design
description: DBazar Frontend (React/Next.js, React Native/Expo, Electron POS) uchun minimalistik, toza va bir ko'rganda hamma tushunadigan UX/UI dizayn qoidalari. Har qanday ekran, komponent yoki sahifa yaratish va qayta yaxshilashda ishlatiladi.
---

# DBazar Minimalistik UX/UI Dizayn Qoidalari

Ushbu ko'nikma DBazar platformasining barcha foydalanuvchi interfeyslarini (`apps/web-portal`, `apps/pos-client`, `apps/mobile-app`) **minimalistik, ko'zga yengil va texnikadan yiroq sotuvchi/do'kon egasi ham bir ko'rganda tushunadigan** darajada yaratish uchun majburiy standartlarni belgilaydi.

## 1. Oltin Qoidalar (Buzish Taqiqlanadi)

1. **3-soniya qoidasi (1 ekran = 1 asosiy maqsad):**
   - Har bir ekranda faqat **1 ta asosiy yorqin tugma** (*Primary CTA*) bo'lsin (masalan: kassada `TO'LASH (F12)`, katalogda `Savatga qo'shish`, haydovchida `Topshirdim`).
   - Ikkinchi darajali tugmalar (`Bekor qilish`, `Tahrirlash`, `Eksport`) faqat matnli (`ghost`) yoki och kulrang chegarali (`outline`) ko'rinishda bo'lsin.
2. **Vizual shovqinsiz soddalik (Whitespace First):**
   - Sahifa yuqorisida maksimal **3–4 ta** asosiy ko'rsatkich kartochkasi (KPI) bo'lsin.
   - Web-Portal chap menyusida maksimal **5–6 ta** tushunarli band, React Native mobil ilovada esa maksimal **4 ta** pastki menyu (*Bottom Tab*) bo'lsin.
   - Elementlar orasida yetarli bo'sh joy (`gap-4`, `gap-6`, `p-6`) qoldirilsin; qalin ramkalar va ortiqcha soyalar (`shadow-xl`) ishlatilmasin.
3. **Bosqichma-bosqich ochish (*Progressive Disclosure*):**
   - MXIK (17 xonali kod), partiya (`batch_id`), yaroqlilik muddati, soliq stavkasi va murakkab filtrlar asosiy jadval yoki kartochkani to'ldirmasin.
   - Ularni faqat `Batafsil` bosilganda ochiladigan yon panel (*Drawer / Sheet*) ichiga joylashtiring.
4. **Katta bosish maydoni va aniq raqamlar:**
   - Mobil va planshet tugmalari kamida `48x48px`, kassa (`pos-client`) asosiy to'lov tugmalari kamida `56px` balandlikda bo'lsin.
   - Barcha narxlar, qoldiqlar va jami summalar `font-variant-numeric: tabular-nums` bilan, mingliklar bo'sh joy bilan ajratilib (`1 250 000 so'm`) ko'rsatilsin.

## 2. Minimalistik Ranglar va Tipografiya (`@dbazar/ui-tokens`)

| Token | Qiymat | Vazifasi |
| :--- | :--- | :--- |
| `--bg-page` | `#F8FAFC` | Sahifaning asosiy yumshoq foni |
| `--bg-surface` | `#FFFFFF` | Kartochka, jadval va kassa panellari foni |
| `--border-subtle` | `#E2E8F0` | Ingichka (1px) chegaralar |
| `--text-primary` | `#0F172A` | Asosiy matn va narxlar (yuqori kontrast) |
| `--text-secondary` | `#475569` | Qo'shimcha izohlar va yorliqlar |
| `--brand-primary` | `#2563EB` | Yagona asosiy aksent rangi (faqat Primary CTA uchun) |
| `--status-success` | `#16A34A` | Tayyor / To'landi / Onlayn / Yetarli qoldiq |
| `--status-warning` | `#D97706` | Yo'lda / Kutilmoqda / Qoldiq kamaymoqda |
| `--status-danger` | `#DC2626` | Tugadi / Qarz muddati o'tdi / Xatolik |

## 3. Sodda O'zbekcha Matnlar Lug'ati (Zero Jargon)

Interfeysda foydalanuvchiga ko'rinadigan hech bir joyda texnik inglizcha atamalar qolmasligi kerak. Doim quyidagi almashtirishdan foydalaning:

| Ishlatilmasin (Texnik jargon) | Ishlatilsin (Sodda o'zbekcha) |
| :--- | :--- |
| SKU / Product Variant | Tovar / Tovar turi |
| VMI / Sell-Through Analytics | Do'konlardagi qoldiq va sotuv |
| Days of Supply | Necha kunga yetishi |
| Escrow Hold | Xavfsiz to'lov (yetkazilguncha band) |
| Sub-order | Sotuvchi buyurtmasi |
| Batch / Lot ID | Partiya raqami |
| Auto Stock Import | 1 tugmada kirim (QR) |
| Debt Book / BNPL | Nasiya daftari / Muddatli to'lov |
| Offline Queue Pending | Oflayn saqlandi (internetda yuboriladi) |
| Error 500 / Network Failed | Aloqa uzildi — qayta urinib ko'ring |

## 4. Platformalar Bo'yicha Ekran Shablonlari

### 4.1. Web-Portal (`apps/web-portal` — React + Next.js + Shadcn UI)
- Chapda ixcham menyu (5–6 band), tepada faqat qidiruv va profil.
- Jadvallar ortiqcha vertikal chiziqlarsiz (`border-b` yetarli), har bir qatorda ko'pi bilan **5–6 ustun**; qolgan tafsilotlar qator bosilganda o'ngdagi *Drawer* da chiqadi.
- VMI tahlil panelida murakkab grafiklar o'rniga svetofor indikatorlari (yashil / sariq / qizil) va *"Tez tugaydigan tovarlar"* ro'yxati birinchi o'rinda turadi.

### 4.2. Offline-First POS Kassa (`apps/pos-client` — Electron + React / RN Tablet)
- **2 qismli ekran:** Chap tomon (60%) — tezkor shtrix-kod/nom qidiruvi va yirik tovar kartochkalari; O'ng tomon (40%) — joriy chek ro'yxati, katta `JAMI` summa va pastda bitta ulkan yashil **`TO'LASH (F12)`** tugmasi.
- Oflayn holat foydalanuvchini qo'rqitmasdan tepada kichik indikator bilan ko'rsatiladi: *"Oflayn rejim — kassa ishlamoqda"*.
- Sichqonchasiz ishlash (*Keyboard-First*): `F2` (Qidiruv), `F4` (1-Click QR Kirim), `F8` (Nasiyaga yozish), `F12` (To'lash), `Esc` (Bekor qilish).

### 4.3. React Native Mobil Ilova (`apps/mobile-app` — Expo Router + NativeWind)
- **Thumb Zone (Bosh barmoq zonasi):** Barcha asosiy harakat tugmalari ekranning pastki qismida joylashsin.
- **Haydovchi ekrani:** Bitta ekranda faqat joriy do'kon nomi, manzil, `Xaritada ochish` va `Qo'ng'iroq` tugmalari hamda pastda bitta katta holat tugmasi (`Ombordan oldim` -> `Yo'lga chiqdim` -> `Topshirdim`).

## 5. Vazifani Yakunlashdan Oldingi Tekshiruv Ro'yxati

Har bir ekran kodini yozib bo'lgach quyidagilarni tekshiring:
- [ ] Ekranda faqat 1 ta asosiy yorqin tugma bormi?
- [ ] Birorta texnik jargon (`SKU`, `VMI`, `Escrow`, `500`) qolib ketmadimi?
- [ ] Barcha summalar `tabular-nums` va bo'sh joy bilan formatlanganmi?
- [ ] Yuklanish (*Skeleton*), bo'sh holat (*Empty State*) va oflayn/xato holatlari sodda izoh bilan ishlanganmi?
- [ ] Murakkab maydonlar (MXIK, partiya) *Drawer* ichiga yashirilganmi?
