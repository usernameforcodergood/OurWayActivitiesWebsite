# OurWay: Greek legal compliance investigation

**Date:** 18 December 2026 · **Status:** research phase. No code, website or legal text has been changed. · **Not legal advice:** this is a researched brief for the owner, the accountant and a lawyer to act on. Every conclusion marked *verify* or *unresolved* needs a professional or an authority to confirm it.

**The question:** what must OurWay, as it actually runs in Greece, register, disclose, obtain, insure, document and implement, and what does it **not** need?

---

## 0. Answer in one page

| # | Topic | Short answer | Certainty |
|---|---|---|---|
| 1 | **Website identity** | Must show: business name, geographic address, email/contact. Also the ΓΕΜΗ number *if* registered, the VAT number (ΑΦΜ) *if* VAT-liable, and the supervising authority *if* the activity is licensed. **ΔΟΥ is not required on the website.** | Confirmed (ΠΔ 131/2003 art. 4) |
| 2 | **Outdoor-activity licence** (the point the earlier research missed) | Law 4582/2018 art. 8(1) requires anyone who runs hiking (πεζοπορία) programmes **as a business** to hold the *Ειδικό Σήμα Λειτουργίας Τουρισμού Υπαίθριων Δραστηριοτήτων Αθλητικής Αναψυχής – Περιπέτειας*. I could not find the ministerial decision that sets the procedure, so it is unclear whether the licence can actually be obtained yet. **Ask the Περιφερειακή Υπηρεσία Τουρισμού in writing.** | Duty in the statute: confirmed. Whether it can be met: unresolved |
| 3 | **Tourist office (ΜΗ.ΤΕ.)** | Day hikes where participants drive themselves: probably **not** a tourist office, because the reserved activity in ν. 393/1976 art. 1(2)(a) is excursion programmes run with owned or hired transport. It **becomes** a tourist office if OurWay provides or hires transport, or sells packages (ΠΔ 7/2018 art. 2(3)). | Probable. Get a written classification |
| 4 | **Package travel** | Day hikes under 24 h with no overnight stay: **outside** ΠΔ 7/2018 (art. 2(2)(a)). Multi-day trips where **OurWay includes accommodation**: almost certainly a **package**, which brings tourist-office status, insolvency insurance and the standard information form. Multi-day trips where participants book their own accommodation: not a package. | Confirmed on the text |
| 5 | **Guide qualifications** | No law I could verify currently reserves ordinary, non-technical hiking to licensed guides. Law 5128/2024 art. 86 only enables a future Presidential Decree on mountain guides, which news reports say is still in preparation (Nov 2026). Technical terrain (climbing, alpine, snow with crampons or ice axe) and cultural guiding at archaeological sites are a different matter. | Unresolved, pending the PD |
| 6 | **Food** | Customers eating at a licensed restaurant: OurWay is **not** a food business. If OurWay carries or hands out meals, or makes food itself, it probably **is** one (registration plus HACCP-based hygiene). | Confirmed in principle. Greek registration route: verify |
| 7 | **VAT** | Under the small-business exemption (turnover ≤ €10,000; Κώδικας ΦΠΑ arts 44–44στ) no VAT applies at all. Above it, the travel-agency margin scheme (art. 50) can apply to **any** business that resells bought-in services, such as the restaurant meal, in its own name. OurWay's own guiding is taxed normally. **Accountant question.** | Accountant to decide |
| 8 | **14-day withdrawal** | Does **not** apply to dated leisure services (ν. 2251/1994 art. 3ιβ(ιβ)). The customer must still be told clearly that there is no withdrawal right. | Confirmed |
| 9 | **Waivers** | A waiver cannot exclude liability for intent or gross negligence (ΑΚ 332(1)), and consumer law limits it further. Use a **risk-information and acknowledgement** text, not a liability waiver. | Confirmed |
| 10 | **Insurance** | Legally compulsory only (a) if OurWay sells packages (insolvency cover, ΠΔ 7/2018) and (b) if the ν. 4582/2018 decision requires it (not found). Liability and accident cover are **strongly recommended**, not statutory. The current /terms page wrongly says cover "required by law" exists. | Confirmed |
| 11 | **GDPR and cookies** | The site is in good shape: first-party analytics only after consent, Accept and Reject with equal weight, no third-party trackers or embeds. Gaps: processor DPAs, a record of processing, health/allergy data handling, the promised 24-month deletion (no job runs it), and personal Gmail for bookings. | Confirmed from the code |

**Errors found in the current site and in the brief** (details in §4):
- The /terms page cited **ν. 4632/2019** as the package-travel law. That law is about **railways**; the correct instrument is **ΠΔ 7/2018**. *Fixed 2026-12-18 (el and en).*
- The brief says the site is deployed on Vercel. **Production runs on Netlify**; Vercel is a test copy only.
- ν. 5019/2023 transposes the representative-actions directive (2020/1828), and ν. 4933/2022 is the Omnibus transposition (2019/2161). Neither sets website disclosure duties.
- ν. 5128/2024 is an education law. Its art. 86 is enabling only.

---

## 1. What OurWay actually is (from the code and the live site)

- **Requests, not bookings.** The forms save to Supabase. Nothing is paid online. Confirmation and payment (bank transfer or cash) happen later by email or phone. The deposit is only shown on the site.
- **Data collected.** Booking request: full name, email, phone, number of participants, preferred period, a free-text message, and a privacy checkbox. Tailor-made: the same plus destination, dates, budget, a description and extra requirements. Contact: name, email, optional phone, message. There are **no dedicated health, age or ID fields**, but the free-text fields can receive health data, and /terms asks participants to report health issues and allergies.
- **Processors in use:** Netlify (production hosting; geolocation from the `x-nf-geo` header), Supabase (database, region eu-west-1), Resend (email; ON since 2026-11-25), Vercel (test copy only; shares the same database; noindex; analytics off there). Fonts are self-hosted through `next/font`, so there is no request to Google. The film is self-hosted under `/videos/`. **No** Google Analytics, Meta Pixel, YouTube or Maps embeds.
- **Analytics:** first-party (`/api/collect`), only after consent. Data sits in `localStorage` (`ow_consent`, `ow_vid`, `ow_sid`). IP addresses are never stored. Retention is 13 months (pg_cron). Withdrawing consent deletes that visitor's data.
- **Admin:** Supabase Auth session cookie (strictly necessary).
- **Business email:** `ourway.activities@gmail.com`, a consumer Gmail account.

Business facts are taken from the brief as **unconfirmed**: ατομική επιχείρηση, outdoor KAD, the owner leads hikes, fixed price per person, food included, participants use their own cars, insurance unknown.

---

## 2. Legal framework, area by area

Sources were read on 2026-12-18. "Read" means the text itself was read. "Secondary" means a commentary or a codification site. "Verify" means I could not read the text.

### A. Business identity and registration

| Rule | Source | Mandatory / conditional | Applies to OurWay? |
|---|---|---|---|
| Name, geographic address, contact details including email: easily, directly and permanently accessible | ΠΔ 131/2003 art. 4(1)(a)–(c) — [e-nomothesia](https://www.e-nomothesia.gr/kat-oikonomia/elektronika-emporio/pd-131-2003.html) (read) | Mandatory | **Yes** |
| Trade register and registration number | ΠΔ 131/2003 art. 4(1)(d) | Conditional: only if registered | Yes, **if** in ΓΕΜΗ |
| Supervising authority, for a licensed activity | ΠΔ 131/2003 art. 4(1)(e) | Conditional | Yes, **if** a tourist-office notification or the ν. 4582 licence is held |
| Regulated profession: title, professional body, rules | ΠΔ 131/2003 art. 4(1)(στ) | Conditional | Only if mountain guiding becomes a regulated profession and the owner holds the title |
| VAT identification number | ΠΔ 131/2003 art. 4(1)(ζ) | Conditional: only if VAT-liable | Not required if under the small-business exemption. Showing it anyway does no harm |
| ΓΕΜΗ registration of natural persons with **commercial** activity | ν. 4919/2022 art. 16; ΚΑΔ list in ΥΑ 44070/2022 — [circular 52871/2022](https://www.taxheaven.gr/circulars/39560/52871-23-5-2022) (secondary) | Conditional on the KAD being on the commercial list | **Awaiting information:** depends on the exact KAD. The accountant answers this |
| ΓΕΜΗ number on documents | ν. 4919/2022 art. 22(3) — [taxheaven](https://www.taxheaven.gr/law/4919/2022/arthro/22) (paywalled) | Conditional on registration | If registered. On the website it is required anyway through ΠΔ 131 art. 4(1)(d) |
| **ΔΟΥ** | No website rule found | **Not required on the website**. It belongs on invoices and receipts (accounting rules) | Remove it from the website template; keep it for invoices |
| Order-confirmation duties of e-commerce law | ΠΔ 131/2003 arts 9(3), 10(2) | **Do not apply** to contracts concluded only by individual email | Matches OurWay's email-based confirmation |

**Website versus invoice:** the website carries identity, contact, register number, VAT number and licence data. Invoices and receipts (issued through myDATA) carry ΑΦΜ, ΔΟΥ, address and series and number, as the accounting standards require. That is the accountant's area.

### B. Tourism-law classification

**1. Tourist office (τουριστικό γραφείο).** ν. 393/1976 art. 1(2)(a), as codified ([kodiko](https://www.kodiko.gr/nomothesia/document/326631/nomos-393-1976), secondary), reserves the drawing up and running of **excursion programmes organised with owned or hired means of transport** to tourist offices. Since ν. 4811/2021 (new ν. 4442/2016 arts 249–258), tourist offices operate by **notification** ([OpenBusiness](https://openbusiness-portal.mindev.gov.gr/activities/touristika-grafeia/), read). KYA 18914/2021 ([e-nomothesia](https://www.e-nomothesia.gr/kat-tourismos/koine-upourgike-apophase-18914-2021.html), read) requires a €300 fee (art. 7(1)), a **€5,000 five-year bank guarantee** (arts 3(4), 4(1)(a)), premises or an online-office alternative, a criminal record extract and a solvency certificate. The system then issues a ΜΗ.ΤΕ. number (art. 3(3)). The KAD codes listed there (79.11, 79.12, 79.90, 49.39, 52.21) are **indicative only**: a KAD neither triggers nor rules out the regime.

- **Day hikes in participants' own cars:** the core reserved activity (excursions *with transport*) is not present, so this is probably outside the regime. **But:** a 2021 Ministry draft proposed adding "organising activities of a touristic character" to art. 1(2) ([opengov](https://www.opengov.gr/tourism/?p=1371)), and I could not confirm whether that was enacted or in what form. **Get a written classification.**
- **The own-vehicle fact only protects OurWay if it is real.** If OurWay organises car-sharing for a fee, reimburses fuel through the price, rents a minibus or hires a driver, transport is part of what it sells, and the tourist-office regime applies.
- **School trips** are generally treated as reserved to licensed tourist offices (secondary source). Do not take school groups as tailor-made clients without checking.

**2. Outdoor sport-recreation and adventure tourism (ν. 4582/2018).** Art. 6(2)(β)(αα) names **πεζοπορία** among the "mild" outdoor activity programmes. Art. 8(1): natural or legal persons who carry out these activities **as a business** must obtain the *Ειδικό Σήμα Λειτουργίας Τουρισμού Υπαίθριων Δραστηριοτήτων Αθλητικής Αναψυχής – Περιπέτειας*. A decision of the Minister of Tourism is to set the procedure. Art. 7 provides for a joint ministerial decision on equipment, guide-to-group ratios, guide qualifications and certification, and safety rules. Art. 9 provides for registration in ΜΗ.ΤΕ. Sources: [nomoskopio art. 6](https://www.nomoskopio.gr/n_4582_18_6.php), [art. 8](https://www.nomoskopio.gr/n_4582_18_8.php), [e-nomothesia](https://www.e-nomothesia.gr/kat-tourismos/nomos-4582-2018-phek-208a-11-12-2018.html), [Lianos commentary](https://www.lianoslawoffice.com/post/arthra-6-10-n-4582-2018).
- **What applies to OurWay:** on the wording, a sole trader selling guided hikes is covered. **However:** I found **no implementing decision** for art. 7 or art. 8, and OpenBusiness has **no procedure** for it. A duty whose procedure has never been issued usually cannot be enforced in practice, but that is a lawyer's call, not mine.
- **Action:** a written question to the competent Περιφερειακή Υπηρεσία Τουρισμού (§7). Keep the answer on file.
- Art. 10 also provides for licensing each commercial sports-tourism **event** (διοργάνωση). That is aimed at events, not routine hikes. Verify.

**3. Package travel and other regulated services:** see C.

### C. Package travel (ΠΔ 7/2018, transposing Directive 2015/2302)

Source: [ΠΔ 7/2018, e-nomothesia](https://www.e-nomothesia.gr/kat-tourismos/proedriko-diatagma-7-2018-fek-12a-29-1-2018.html) (arts 1–13 read; arts 14 onward from a summary).

- **Travel services** (art. 3(1)): (a) passenger transport, (b) accommodation, (c) car or motorcycle rental, (d) **other tourist services** not intrinsic to (a)–(c). Guiding, and probably a restaurant meal, fall under (d).
- **Package** (art. 3(2)): **at least two different types** of travel service for the same trip, for example combined before one contract or sold at a single price.
- **25% rule** (art. 3(3)(a)): one service of type (a)–(c) plus (d) services is **not** a package if the (d) services are under 25% of the value **and** are not advertised as an essential feature.
- **Exclusions** (art. 2(2)): (a) **trips under 24 hours with no overnight stay**; (b) occasional, non-profit offers to a limited group.
- **Duty to be a tourist office** (art. 2(3)): businesses carrying out activities within the decree must take the tourist-office form.

| Offer | Conclusion |
|---|---|
| **Day hike** (guide + meal, own cars, < 24 h) | **Not a package.** Excluded by art. 2(2)(a). Also, guiding and a meal are both type (d), so there are not two different types. |
| **Multi-day, accommodation included by OurWay** | Accommodation (b) + guiding (d). Guiding is the advertised essential feature, so the 25% exception cannot apply. **This is a package.** OurWay is then the **organiser**: tourist-office notification, **insolvency insurance** (art. 16, summary), standard information form (art. 4, Annex I), the organiser cancellation deadlines of art. 11(3) (20 days / 7 days / 48 h), termination fees and the unavoidable-circumstances right in art. 11(1)–(2), refund within 14 days, and full liability for performance and assistance. |
| **Multi-day, participants book their own accommodation** | Not a package. **Avoid a linked travel arrangement:** do not take payment for accommodation, and do not give a targeted booking link that leads to a separate contract within 24 h. Naming a hut or hotel as information is fine. |
| **Tailor-made** | Classify case by case with the same tests. Adding accommodation or transport for the group turns it into a package or tourist-office business. |

The meal question does not change any result above. Day trips are excluded anyway, and multi-day trips turn on accommodation. *Note:* the 2026 revision of Directive 2015/2302 (PE-CONS 4/26) is adopted at EU level but not yet transposed. Watch for a new ΠΔ.

### D. Professional qualifications

- **Law 5128/2024 art. 86** ([e-nomothesia](https://www.e-nomothesia.gr/kat-ekpaideuse/n-5128-2024.html); article title confirmed, body read only through a secondary summary) concerns the professional activities and rights of **οδηγοί βουνού** and refers them to a **Presidential Decree** of the Education and Tourism ministers. It contains no list of reserved activities and does not mention **συνοδοί βουνού**. News reports from late 2026 say the PD is **still being prepared** ([report](https://www.iefimerida.gr/politiki/mitsotakis-den-nomizo-oti-tha-ehoyme-nea-ktiria-se-santorini-kai-mykono-ta-epomena-20)).
- **Συνοδός Βουνού** is an IEK specialty with an approved curriculum ([esos](https://www.esos.gr/arthra/85027/egkrithike-o-odigos-katartisis-iek-eidikotitas-synodos-voynoy)). I found no law that makes it compulsory for leading hikes.
- **ν. 4582/2018 art. 7** expects a joint decision on guide qualifications for licensed outdoor businesses (not found).
- **Ξεναγός:** guiding at archaeological sites, museums and monuments is a licensed profession (ν. 710/1977 «Περί ξεναγών», whose current status is in flux; verify). OurWay should not sell **cultural guided tours** of such sites. Talking about landscape and history on a trail is a different thing.
- **Conclusion:** personal experience alone is not proof of compliance, **and** no verified rule currently bars a non-licensed leader from charging for ordinary marked-trail hikes. Technical routes (climbing, via ferrata, winter alpine terrain, gorges with rope work) are where the forthcoming PD and civil liability (the standard of care of a professional) bite hardest. **Status: unresolved.** Keep the owner's certificates (first aid, any ΓΓΑ, IEK or ΕΟΟΑ qualification) on file and recheck when the PD is published.

### E. Food and catering

Framework: Reg. (EC) 178/2002 art. 3(2) (a food business is any undertaking, for profit or not, carrying out any stage of production, processing **or distribution** of food) and art. 18 (traceability); Reg. (EC) 852/2004 art. 6(2) (**registration** of every food business establishment) and art. 5 (HACCP-based procedures, with flexibility under [Commission Notice 2022/C 355/01](https://www.boe.es/doue/2022/355/Z00001-00058.pdf)); Reg. (EU) 1169/2011 arts 9 and 44 (allergen information for non-prepacked food, given by the food business that supplies it). *The EU texts could not be fetched today (EUR-Lex returned empty pages). These are well-established provisions, but quote them from EUR-Lex before relying on the article numbers.*

| Arrangement | Is OurWay a food business? | Obligations |
|---|---|---|
| 1. Customers eat at an independent licensed restaurant; the restaurant invoices OurWay or the customers | **No.** OurWay neither handles nor distributes food; the restaurant serves it. | None under food law. Keep the restaurant's invoices (tax law). Pass on participants' allergies **to the restaurant**; the restaurant gives allergen information. |
| 2. OurWay collects prepared meals and carries and hands them out on the trail | **Probably yes:** transport and distribution are stages of "distribution", and doing it on every trip shows continuity and organisation. | Registration as a food business (Greek route **unverified**: ask the regional ΕΦΕΤ office or OpenBusiness), cold chain and storage, basic hygiene, traceability (keep supplier invoices), allergen information to participants. |
| 3. OurWay prepares, stores or distributes food itself | **Yes** | Registration, premises that meet Annex II of 852/2004, HACCP-based procedures (simplified for small operators), traceability, allergen information, food-handler hygiene. |

**Recommendation:** structure meals as arrangement 1. It is the only one with no food-law burden.

### F. VAT and accounting

- **Small-business exemption** (Κώδικας ΦΠΑ ν. 5144/2024 arts 44–44στ; national threshold €10,000 domestic turnover in the current and previous year — [AADE](https://www.aade.gr/diethni-themata/enimerosi-epiheiriseon-shetika-me-neo-eidiko-kathestos-mikron-epiheiriseon-stin-ee-opos-tha-efarmostei-apo)): if OurWay uses it, its sales carry **no VAT**. The /terms text "prices include VAT" would then be wrong, and no VAT number needs to be shown.
- **Art. 50: special scheme for travel agents** ([AADE code text](https://aade.gr/sites/default/files/2024-10/kodikas_fpa.pdf); transposes Directive 2006/112 arts 306–310). Under CJEU case law it applies to **any taxable person**, not only licensed agencies, that acts **in its own name** and uses goods or services **bought from other taxable persons** for the direct benefit of the traveller (C-200/04 *iSt*; C-31/10 *Minerva*). OurWay's **own** guiding is outside the margin scheme and taxed normally. A **bought-in** restaurant meal resold in OurWay's own name, as part of a single price, falls inside it. Mixed supplies are split (C-308/96 *Madgett & Baldwin*).
- **Agency versus own name:** if the customer pays the restaurant directly and the restaurant invoices the customer, OurWay is not reselling the meal and art. 50 does not arise. If OurWay pays the restaurant and the restaurant invoices OurWay, OurWay is selling in its own name.
- **myDATA:** every payment needs a lawful receipt or invoice transmitted to myDATA (through an e-invoicing provider or myBusiness).
- **Payment acceptance:** AADE says acceptance of **IRIS account-to-account payments** is mandatory for B2C sales from 1 Dec 2025 ([AADE](https://www.aade.gr/diasyndesi-pos-tameiakon-systimaton/ypiresies-amesis-pliromis-apo-logariasmo-se-logariasmo)), and card or POS acceptance depends on the KAD (ΚΥΑ 119899/2023 as amended, incl. [ΚΥΑ 18333/2025](https://www.e-nomothesia.gr/kat-oikonomia/kya-18333-2025.html)). "Bank transfer or cash only" may not be enough. **Accountant to confirm.**
- **Accountant-only questions:** see §5.

### G. Consumer protection and contracts

- **Distance contract:** a web request followed by an email confirmation and a bank transfer, with no face-to-face meeting, most likely makes the contract a **distance contract** under ν. 2251/1994. That triggers the pre-contractual information duties (art. 3β; based on Directive 2011/83 art. 6): trader identity and address, main characteristics, total price including taxes, arrangements for payment, cancellation and termination terms, and **a statement that there is no right of withdrawal** where an exception applies (Directive art. 6(1)(k); Greek wording *verify*). Practical form: the **confirmation email** should carry these terms, which also gives a durable medium.
- **14-day withdrawal:** art. 3ιβ(ιβ) (as amended by ν. 4933/2022 art. 21 — [taxheaven](https://www.taxheaven.gr/law/4933/2022/arthro/21); original text [lawspot](https://www.lawspot.gr/nomothesia/n-2251-1994/arthro-3iv-nomos-2251-1994-exaireseis-apo-dikaioma/), both read) excludes withdrawal for **services related to leisure activities with a specific date or period of performance**. Every dated hike fits. A tailor-made trip fits once its dates are fixed in the contract. **Packages** follow ΠΔ 7/2018 art. 11 instead (termination with a fee).
- **Cancellation policy:** for non-package hikes, the contract governs, subject to unfair-terms control (ν. 2251/1994 art. 2: fees must be proportionate). The current /terms scale is reasonable. For packages, art. 11 ΠΔ 7/2018 is mandatory.
- **Organiser cancellation and weather changes:** the current text (alternative date or full refund within 14 days; equivalent route for safety) is sound.
- **Booking request versus binding booking:** clearly stated on the site already. Keep it.
- **Price transparency:** per-person price, what is included, deposit, and when the balance is due. The balance timing is still blank in /terms.
- **Disputes:** the **EU ODR link duty ended on 20 July 2025** (Reg. (EU) 2024/3228 repealed Reg. 524/2013 — [EUR-Lex](https://eur-lex.europa.eu/eli/reg/2024/3228/oj/eng)). Naming the Συνήγορος του Καταναλωτή, an approved ADR body, is good practice and is already on the site. Whether Greek law (ν. 4512/2018, transposing Directive 2013/11) imposes an ADR notice duty on every trader: *verify*.

### H. GDPR and cookies

| Item | Finding | Status |
|---|---|---|
| Legal basis for requests | Art. 6(1)(b), steps before a contract. Correct. | OK |
| Analytics | Art. 6(1)(a) consent plus ν. 3471/2006 art. 4(5). Nothing stored or sent before consent; Accept and Reject equally prominent; withdrawal from the footer deletes data. | **Compliant** |
| Separate cookie policy | Not needed. One consent purpose, explained in the privacy policy and the banner. | Not required |
| Non-essential scripts before consent | None. No third-party scripts or embeds; fonts and video self-hosted. | Compliant |
| **Health data** (art. 9) | /terms asks for health issues and allergies, and the free-text fields may receive them. Health data needs an art. 9(2) condition, in practice **explicit consent**. Collect the minimum (dietary or allergy, plus "anything the guide must know for your safety"), ideally at confirmation stage and not through the open web form. Delete after the trip. | **Gap** |
| Processor contracts (art. 28) | DPAs with Netlify, Supabase, Resend (and Vercel while the test copy is reachable). These are usually click-through terms; accept and keep a copy. | **Action** |
| International transfers | Netlify and Resend are US companies. Check that they are listed under the EU–US Data Privacy Framework ([dataprivacyframework.gov](https://www.dataprivacyframework.gov/list)) or that their DPAs include SCCs. The policy text already says this; it needs evidence. | Verify |
| Record of processing (art. 30) | The under-250-staff exemption does **not** apply when processing is regular, as bookings are. Keep a one-page record. | **Action** |
| Retention | The policy promises deletion after 24 months, but **no automatic job exists**. Either build one or add a calendar reminder for manual deletion. | **Gap** |
| Personal Gmail | Booking correspondence in consumer Gmail: Google acts as an independent controller, with no art. 28 DPA. Google Workspace or a domain mailbox is better practice. | Recommendation |
| Security (art. 32) | RLS, admin-only access, rate limits and a server-only secret key are already in place. | OK |
| Controller identity | Placeholder in the privacy policy. Fill in once the facts are confirmed. | Awaiting information |
| Photos of participants | Marketing photos of identifiable people need consent (GDPR plus image rights). Not on the site today. | Conditional |

### I. Liability and insurance

- **Civil liability:** contract (ΑΚ 330 fault standard) and tort (ΑΚ 914). ν. 2251/1994 art. 8 imposes a specific liability on service providers towards consumers (text not read today; often described as reversing the burden of proving fault — *verify*).
- **Waivers:** ΑΚ 332(1) voids any advance exclusion or limitation of liability for intent or gross negligence ([taxheaven](https://www.taxheaven.gr/law/π.δ.456/1984/arthro/332)). Para. 2 extends this to slight negligence in further cases (text truncated; *verify*). Consumer unfair-terms control (ν. 2251/1994 art. 2) and, for packages, the mandatory character of ΠΔ 7/2018 prevent waiving statutory rights. **A participant form can inform and obtain acknowledgement of inherent risks; it cannot remove liability for negligence.**
- **Compulsory insurance:**
  - Packages: insolvency protection (ΠΔ 7/2018 art. 16). **Mandatory if** packages are sold.
  - Tourist office: a €5,000 **bank guarantee**, which is not insurance (KYA 18914/2021). **Mandatory if** a tourist office.
  - ν. 4582/2018 licence: insurance terms would sit in the missing decision. **Unknown.**
  - **No general statutory duty found** for a non-agency hiking business to hold liability insurance.
- **Prudent (recommended, not statutory):** general and professional liability insurance that names guided hiking as the insured activity, personal-accident cover for participants, and search-and-rescue / evacuation cover. Send the insurer the actual route grades.

---

## 3. Green Oliver benchmark

Green Oliver is a **licensed travel agency** (ΜΗ.ΤΕ., ΓΕΜΗ) with **its own coach** and multi-day hotel trips. Its obligations are therefore heavier than OurWay's, and it is a benchmark for presentation, **not** a legal authority. Pages read on 2026-12-18: [home](https://www.greenoliver.gr/), [EN home](https://www.greenoliver.gr/en), [participation terms](https://www.greenoliver.gr/oroi-sumetoxis/), [EN terms](https://www.greenoliver.gr/en/participation-terms/), contact, payment methods, privacy policy.

| Requirement / feature | Green Oliver | OurWay now | Legal status | OurWay should | Priority |
|---|---|---|---|---|---|
| Legal name and form | Only on the payment page (an «ΕΕ» partnership) | Placeholder | Mandatory (ΠΔ 131 art. 4(1)(a)) | Footer and /terms | **High** |
| Geographic address | Contact page | Missing | Mandatory (art. 4(1)(b)) | Footer and /terms | **High** |
| Email and phone | Yes | Yes | Mandatory | Keep | — |
| ΑΦΜ | Payment page only | Placeholder | Conditional (VAT-liable) | Show if VAT-liable; optional otherwise | Medium |
| ΔΟΥ | Not shown | Placeholder | Not required on the website | **Remove** the placeholder | Low |
| ΓΕΜΗ | Footer | Placeholder | Conditional (registered) | Show if registered | **High** once known |
| ΜΗ.ΤΕ. | Footer (labelled "G.N.T.O." in EN, which is inaccurate) | Placeholder | Conditional (tourist office or ν. 4582 licence); a display duty itself was not found | Show only if one is issued; otherwise remove the placeholder | Medium |
| Payment methods | Bank transfer; IBANs public | "We'll tell you after confirmation" | No duty to publish IBANs | Keep IBANs out of the site; send them in the confirmation | — |
| Booking / cancellation terms | **None published.** 8-point participation declaration only | Full draft /terms | Pre-contract information is mandatory (distance contract) | Keep /terms; fix the errors listed in §4 | **High** |
| Organiser cancellation / weather | "Leader may cancel"; no refund stated (probably unfair) | Alternative date or full refund | Unfair-terms control | Keep OurWay's version | — |
| 14-day withdrawal statement | None | Present (correct) | Mandatory information | Keep | — |
| Risk acknowledgement | Yes (inherent risks, health self-declaration) | Partly (in /terms) | Good practice | Short risk and fitness section; no liability waiver | Medium |
| Health data | Self-declaration, no GDPR basis stated | Asks for health and allergies; no art. 9 basis | Art. 9 GDPR | Explicit consent and minimisation | **High** |
| Privacy policy | Cites the **repealed** Directive 95/46, misdates the GDPR; no legal bases, retention, DPA complaint route or date | Detailed, accurate, dated | Arts 13–14 GDPR | Fill in the controller; add the art. 9 wording | Medium |
| Cookie banner | GA, Facebook Pixel/CAPI, YouTube; **no "Reject all"** on the first layer (non-compliant with HDPA guidance) | Equal Accept / Reject; first-party only | ν. 3471/2006 art. 4(5) | Keep as is | — |
| Cookie policy page | Section in the privacy policy | Section in the privacy policy | Not separately required | Keep combined | — |
| Licence badges | GNTO, HATTA, etc. | None | Optional | Only once licences really exist | Low |
| Outdated content | COVID PDFs in the header; broken Google opt-out link | — | — | — | — |

**Lessons:** Green Oliver's footer shows ΓΕΜΗ and ΜΗ.ΤΕ. at a glance, which is good presentation to copy *once OurWay has those numbers*. Do **not** copy its participation terms (no cancellation rules, a one-sided cancellation clause), its privacy policy (outdated law) or its cookie banner (no first-layer reject).

---

## 4. The previous ChatGPT conclusions, checked

| # | Previous conclusion | Verdict | Reasoning and source |
|---|---|---|---|
| 1 | Show business name, ΑΦΜ, registered address and applicable ΓΕΜΗ details | **CONFIRMED WITH QUALIFICATIONS** | Name, address and email are mandatory (ΠΔ 131/2003 art. 4(1)(a)–(c)). ΓΕΜΗ only if registered (4(1)(d)). ΑΦΜ only as the VAT number when VAT-liable (4(1)(ζ)). **It omitted** the supervising-authority duty for licensed activities (4(1)(e)) and the point that **ΔΟΥ is not needed**. |
| 2 | An outdoor KAD does not settle tourist-office notification | **CONFIRMED** | KYA 18914/2021 art. 1 lists NACE codes "indicatively". The legal test is the activity in ν. 393/1976 art. 1(2). **Incomplete:** it missed the separate ν. 4582/2018 licence, which is the more direct regime for hiking businesses. |
| 3 | Own vehicles matter for tourist-office and package classification | **CONFIRMED** | ν. 393/1976 art. 1(2)(a) ties the reserved excursion activity to owned or hired transport. Transport is travel service (a) under ΠΔ 7/2018 art. 3(1). Qualification: this holds only if OurWay organises no transport at all, paid or hidden in the price. |
| 4 | Hiking plus a restaurant meal is not automatically a package | **CONFIRMED (and stronger)** | A day hike under 24 h is **outside the decree** (art. 2(2)(a)). Guiding and a meal are the same type, (d), so not two types (art. 3(2)). **Incomplete:** multi-day trips with accommodation included **are** packages. |
| 5 | Qualifications must be assessed against the actual activity | **CONFIRMED; outcome UNRESOLVED** | Law 5128/2024 art. 86 is enabling only; the PD is not yet issued. ν. 4582 art. 7 decision not found. No verified rule bars a non-licensed leader on ordinary trails today. |
| 6 | A restaurant meal does not make OurWay a food business | **CONFIRMED WITH QUALIFICATIONS** | True for arrangement 1. If OurWay transports and hands out meals (arrangement 2), it probably is a food business (178/2002 art. 3(2) "distribution"; 852/2004 art. 6(2)). |
| 7 | Art. 50 ν. 5144/2024 may apply if OurWay acts in its own name with third-party services | **CONFIRMED WITH QUALIFICATIONS** | Art. 50 applies to any taxable person, not only agencies (CJEU C-200/04). It covers only the bought-in part; own guiding is taxed normally. **Irrelevant if OurWay uses the €10,000 small-business exemption.** |
| 8 | The 14-day exception must be analysed | **CONFIRMED** | ν. 2251/1994 art. 3ιβ(ιβ) clearly covers dated leisure services. The analysis is short: no withdrawal right, but the customer must be told so. Packages follow ΠΔ 7/2018 art. 11. |
| 9 | A blanket waiver cannot remove all organiser liability | **CONFIRMED** | ΑΚ 332(1) (intent and gross negligence); ν. 2251/1994 art. 2 (unfair terms); the mandatory character of ΠΔ 7/2018 for packages. |
| 10 | Insurance should be verified before paid activities | **CONFIRMED WITH QUALIFICATIONS** | Correct as prudence. Statutorily compulsory only for packages (insolvency) and possibly under the ν. 4582 decision. It must not be presented as a general legal duty, which the current /terms does. |

**Errors in the brief itself:** production is on **Netlify**, not Vercel. ν. 5019/2023 (representative actions) and ν. 4933/2022 (Omnibus) do not govern website identity disclosures; ΠΔ 131/2003 does. ν. 4811/2021 is the act that moved tourist offices into the notification regime of ν. 4442/2016.

**Errors in OurWay's own draft legal pages (found during this review; not yet fixed):**
1. ~~/terms cites **ν. 4632/2019** for packages.~~ **Fixed 2026-12-18.** It was a **railway law** ([forin](https://www.forin.gr/laws/law/3782/n-4632-2019)); it should be **ΠΔ 7/2018**.
2. /terms says OurWay holds "the professional liability insurance **required by law**". There is no general legal requirement, and the policy is unconfirmed.
3. /terms says prices "include VAT". That depends on VAT status.
4. /terms gives food as an example of what is **not** included, which conflicts with food being included.
5. /terms asks for health information with no art. 9 GDPR basis.
6. The privacy policy promises 24-month deletion, but nothing performs it.
7. The /terms identity block includes ΔΟΥ (not needed) and a combined "ΕΟΤ / ΜΗΤΕ" label (only if one exists).

---

## 5. Minimum information needed from the owner

The short version to forward is in **5.1**. Details follow in 5.2.

### 5.1 Message to forward (Greek)

> Για να ολοκληρώσουμε τη νομική εικόνα της OurWay χρειαζόμαστε μόνο τα παρακάτω (ναι/όχι ή μία γραμμή αρκεί):
> 1. Στείλε την εκτύπωση «Στοιχεία Μητρώου / Επιχείρησης» από το myAADE (επωνυμία, έδρα, ΚΑΔ). *(ή ο λογιστής)*
> 2. Είσαι εγγεγραμμένος στο ΓΕΜΗ; Αν ναι, αριθμός. *(λογιστής)*
> 3. Είσαι στο καθεστώς απαλλαγής μικρών επιχειρήσεων από ΦΠΑ (έως 10.000 €) ή χρεώνεις ΦΠΑ; *(λογιστής)*
> 4. Προσφέρεις ή κανονίζεις ποτέ μεταφορά (μίνι λεωφορείο, οδηγό, κοινά αυτοκίνητα που οργανώνεις εσύ, βενζίνη μέσα στην τιμή);
> 5. Στις πολυήμερες, ποιος κλείνει και πληρώνει τη διαμονή: εσύ ή οι συμμετέχοντες;
> 6. Το φαγητό: τρώμε σε εστιατόριο, ή μεταφέρεις εσύ φαγητό, ή το ετοιμάζεις εσύ; Ποιος κόβει απόδειξη σε ποιον;
> 7. Έχεις σήμερα ασφάλιση (αστική ευθύνη / ατυχήματα); Αν ναι, στείλε τη σελίδα με τους όρους κάλυψης.
> 8. Ποια πιστοποιητικά έχεις (π.χ. οδηγός βουνού ΓΓΑ, συνοδός βουνού ΙΕΚ, πρώτες βοήθειες); Υπάρχουν διαδρομές με αναρρίχηση, χιόνι με κραμπόν/πιολέ ή σχοινιά;
> 9. Έχεις κάνει ποτέ γνωστοποίηση στην Περιφερειακή Υπηρεσία Τουρισμού ή έχεις αριθμό ΜΗ.ΤΕ.;

### 5.2 Why each question is needed

**A. Essential now**

| # | Question | Why legally necessary | Evidence | Who answers | Decision that depends on it |
|---|---|---|---|---|---|
| 1 | Legal name, registered address (έδρα), KAD | ΠΔ 131 art. 4(1)(a)–(b); the controller identity in the privacy policy; KAD drives ΓΕΜΗ and POS duties | myAADE printout (document) | Owner or accountant | Website identity; ΓΕΜΗ duty; POS/IRIS duty |
| 2 | ΓΕΜΗ registration and number | ΠΔ 131 art. 4(1)(d); ν. 4919/2022 art. 16 | Number (confirmation) | Accountant | Footer content; possible registration duty |
| 3 | VAT regime | ΠΔ 131 art. 4(1)(ζ); price wording; art. 50 relevance | Confirmation | Accountant | "Includes VAT" text; VAT number on site; margin scheme |
| 4 | Any transport provided or arranged | ν. 393/1976 art. 1(2)(a); ΠΔ 7/2018 art. 3(1)(a) | Confirmation | Owner | Tourist office yes or no; package yes or no |
| 5 | Who buys accommodation on multi-day trips | ΠΔ 7/2018 arts 2–3 | Confirmation | Owner | Package organiser duties, insolvency insurance, tourist office |
| 6 | Meal arrangement and invoicing | Reg. 178/2002 / 852/2004; Κώδικας ΦΠΑ art. 50 | Confirmation | Owner | Food-business registration; VAT treatment |
| 7 | Current insurance | Truthfulness of the /terms claim; risk | Policy schedule (document) | Owner or insurer | Insurance wording; gap analysis |
| 8 | Qualifications and technical terrain | ν. 5128/2024 art. 86 (future PD); ν. 4582/2018 art. 7; standard of care | Confirmation (keep copies on file, not on the site) | Owner | Which trips can be sold; risk wording |
| 9 | Any tourism notification, ΜΗ.ΤΕ. or ν. 4582 licence | ΠΔ 131 art. 4(1)(e); ν. 4582 art. 8 | Confirmation or number | Owner | Footer licence line; next steps with the authority |

**B. Required only if applicable**

| Question | Trigger | Who |
|---|---|---|
| Are minors ever accepted, and from what age? | Minors' terms; parental consent | Owner |
| Does anyone besides the owner lead or assist (employee, freelancer)? | Employment and insurance; qualifications of each leader | Owner or accountant |
| Do you take school groups or corporate groups (tailor-made)? | Possible tourist-office reservation for school trips; B2B invoicing | Owner |
| Approximate price split on a multi-day trip (accommodation versus guiding and meals) | Only if a 25% argument is ever needed | Owner |
| Do you accept or plan to accept card or IRIS payments? | ΚΥΑ 119899/2023 as amended; AADE IRIS duty | Accountant |
| Do you photograph participants for social media or the site? | GDPR consent and image rights | Owner |
| Who reads the booking inbox (shared access)? | Art. 32 security; Workspace choice | Owner or technical admin |
| Do you collect medical or emergency-contact information before trips? | Art. 9 GDPR process | Owner |

**C. Not necessary (do not ask)**

- Identity card or passport copies: not needed for any decision here.
- Owner's home address, unless it **is** the registered seat (question 1 covers this).
- Bank account or IBAN: not needed for compliance. Never put it in a form.
- ΔΟΥ: not needed on the website, and the accountant has it.
- Owner's health or personal data, ΑΜΚΑ, tax returns.
- ΓΕΜΗ extracts, if the number is given (the registry is public).
- Technical details of Supabase, Netlify or Resend: the technical administrator has these.

---

## 6. Compliance matrix

Applicability uses only: **Mandatory · Conditional · Not applicable · Awaiting information.**

### 6.1 Legal obligations of the business

| Requirement | Applicable? | Legal basis | Evidence needed | Website action | Responsible | Priority |
|---|---|---|---|---|---|---|
| Tax registration, receipts and myDATA for every payment | Mandatory | Tax code, ΕΛΠ (ν. 4308/2014), myDATA rules | Accountant confirms set-up | None | Accountant | High |
| VAT treatment (exemption, normal VAT or art. 50 margin) | Awaiting information | Κώδικας ΦΠΑ arts 44–44στ, 50 | Q3, Q6 | Price wording | Accountant | High |
| ΓΕΜΗ registration | Awaiting information | ν. 4919/2022 art. 16; ΥΑ 44070/2022 | Q1–Q2 | Footer number | Accountant | High |
| Card / IRIS payment acceptance | Awaiting information | ΚΥΑ 119899/2023 as amended; AADE IRIS rule | KAD | Payment text in /terms | Accountant | Medium |
| ν. 4582/2018 outdoor-activity licence | Awaiting information | ν. 4582/2018 arts 6(2)(β)(αα), 8(1) | Written answer from the regional tourism service | Licence line if issued | Owner, lawyer | **High** |
| Tourist-office notification (ΜΗ.ΤΕ.) | Conditional (transport or packages) | ν. 393/1976 art. 1(2); KYA 18914/2021; ΠΔ 7/2018 art. 2(3) | Q4, Q5; written classification | ΜΗ.ΤΕ. in footer if issued | Owner, lawyer | High |
| Package organiser duties (form, insolvency insurance, art. 11 rules) | Conditional (multi-day with accommodation) | ΠΔ 7/2018 arts 4, 11, 16 | Q5 | Package section and form | Owner, lawyer | High if packages are sold |
| Food-business registration and HACCP | Conditional (arrangements 2 or 3) | Reg. 178/2002, 852/2004 | Q6 | None | Owner | Medium |
| Mountain-guide qualification | Awaiting information (PD pending) | ν. 5128/2024 art. 86 | Q8; monitor the ΦΕΚ | None | Owner | Medium |
| No cultural guided tours at archaeological sites or museums | Mandatory (if offered) | ν. 710/1977 (status to verify) | — | Avoid "ξενάγηση" wording for such sites | Owner | Low |
| GDPR: processor DPAs, record of processing, retention, art. 9 handling | Mandatory | GDPR arts 9, 28, 30, 5(1)(e) | Signed DPAs; one-page record | Privacy text updates | Technical admin, owner | High |
| Insolvency insurance | Conditional (packages) | ΠΔ 7/2018 art. 16 | Policy | Insurer named in the contract | Insurer | High if packages are sold |

### 6.2 Legal disclosures required on the website

| Requirement | Applicable? | Legal basis | Evidence | Website action | Responsible | Priority |
|---|---|---|---|---|---|---|
| Name, geographic address, email | Mandatory | ΠΔ 131/2003 art. 4(1)(a)–(c) | Q1 | Footer and /terms identity block | Developer | **High** |
| ΓΕΜΗ number | Conditional | ΠΔ 131 art. 4(1)(d) | Q2 | Footer | Developer | High |
| VAT number (ΑΦΜ) | Conditional | ΠΔ 131 art. 4(1)(ζ) | Q3 | Footer or /terms | Developer | Medium |
| Supervising authority or licence number | Conditional | ΠΔ 131 art. 4(1)(e) | Q9 | Footer | Developer | Medium |
| Pre-contract terms: price, inclusions, payment, cancellation, no-withdrawal notice | Mandatory | ν. 2251/1994 arts 3β, 3ιβ(ιβ) | — | /terms, linked from the form; repeated in the confirmation email | Developer, owner | **High** |
| Privacy notice | Mandatory | GDPR arts 13–14 | — | Exists; fill in the controller; add art. 9 wording | Developer | High |
| Cookie consent | Mandatory (for analytics) | ν. 3471/2006 art. 4(5) | — | **Already compliant** | — | — |
| Package standard information form | Conditional | ΠΔ 7/2018 art. 4, Annex I | Q5 | Only on package trips | Developer, lawyer | If applicable |
| ODR platform link | Not applicable (repealed 20 July 2025) | Reg. 2024/3228 | — | Do not add one | — | — |
| ΔΟΥ | Not applicable | — | — | Remove the placeholder | Developer | Low |

### 6.3 Good-practice recommendations (not legal duties)

| Recommendation | Why | Priority |
|---|---|---|
| Liability insurance covering guided hiking, plus participant accident and rescue cover | Exposure under ΑΚ 914 and consumer law; no statutory duty found | **High** |
| Risk-information and acknowledgement section (difficulty, fitness, equipment, guide's authority) instead of a waiver | Informs consumers; strengthens a contributory-negligence defence; a waiver would be void | High |
| Confirmation email that carries the full terms for that trip | Durable medium; proves pre-contract information was given | High |
| Meals as "eat at a restaurant" (arrangement 1) | Avoids food-business duties | Medium |
| Customer pays the restaurant directly, or a clear invoice chain | Simplifies VAT (avoids art. 50) | Medium (accountant) |
| Domain mailbox or Google Workspace instead of personal Gmail | Art. 28 DPA; professionalism | Medium |
| Automatic deletion job for requests older than 24 months | Keeps the promise in the privacy policy | Medium |
| Name the Συνήγορος του Καταναλωτή for disputes | Practical ADR route | Low (already done) |

### 6.4 Optional features that should not be added without a reason

- A separate **Cookie Policy** page: one consent purpose does not justify it.
- A **Terms of Use** page for the website: no statute requires one for an information and request site.
- **IBANs on the website:** no duty, and they attract fraud. Send them in the confirmation.
- A **liability waiver** form: legally ineffective for negligence and misleading. Use the risk-acknowledgement wording instead.
- **Licence or association badges** before the licences or memberships exist.
- A **DPO** appointment: not required (no large-scale special-category processing).
- A **consent checkbox for the privacy policy** as the legal basis: the basis is art. 6(1)(b). The checkbox can stay as an acknowledgement but should not be called "consent".

---

## 7. Questions for the competent authorities

| To | Question | Why |
|---|---|---|
| **Περιφερειακή Υπηρεσία Τουρισμού** (region of the seat) | 1. Does a sole trader who sells guided, non-technical day hikes at a fixed price, **with no transport**, need a tourist-office notification under ν. 393/1976 / KYA 18914/2021? 2. Must they obtain the Ειδικό Σήμα under ν. 4582/2018 art. 8(1)? Which decision sets its procedure, and can it be filed today? 3. Does the answer change if a restaurant meal is included in the price? | Settles §2B. Ask in writing and keep the reply. |
| **Υπουργείο Τουρισμού** (Διεύθυνση Ποιοτικής Αναβάθμισης / Θεματικού Τουρισμού) | Have the decisions under ν. 4582/2018 arts 7 and 8 been issued? What is the status of the PD under ν. 5128/2024 art. 86? | Settles §2D and the procedure for §2B. |
| **ΕΦΕΤ** regional office | Must a business that collects prepared meals from a licensed restaurant and hands them to participants on a hike register as a food business, and through which procedure? | Only if arrangement 2 is used. |
| **Accountant / AADE** | VAT regime; art. 50 for the bought-in meal; receipt type; IRIS and POS duty for this KAD; ΓΕΜΗ duty for this KAD. | §2F, §2A. |
| **Lawyer** (one review) | The consequence of an art. 8(1) ν. 4582 duty without an implementing decision; the final wording of /terms and the risk section; package structuring of multi-day trips. | Before the final texts are published. |

---

## 8. Minimal website legal structure (bilingual el/en)

The current structure is almost right already. **No new pages are needed.**

| Page / element | Needed? | Status | Content |
|---|---|---|---|
| **Footer identity line** | **Mandatory** | Partly | Legal name · address · email/phone · ΓΕΜΗ (if any) · ΑΦΜ (if VAT) · licence no. (if any) · links to /terms and /privacy · "Cookie settings" |
| **/terms: «Όροι συμμετοχής και ακύρωσης» / "Participation & cancellation terms"** | **Mandatory** (pre-contract information) | Draft exists | Combines: business information (legal notice), how a request becomes a booking, price and payment, customer cancellation, organiser cancellation and weather, **outdoor safety and risk acknowledgement**, minors, insurance (facts only), liability (lawful wording), complaints, governing law. A package section appears **only** if packages are sold. |
| **/privacy: «Πολιτική απορρήτου» / "Privacy policy"** | **Mandatory** | Draft exists | Includes the cookie and analytics section (no separate cookie page). Add the controller identity, art. 9 health data handling, and the processor and transfer list. |
| **Cookie consent banner** | **Mandatory** (analytics) | **Done, compliant** | No change. |
| Booking form notice | Recommended | Partly | One line above the submit button: "This is a request, not a booking. Dated activities have no 14-day withdrawal right. See terms." with a link. |
| Confirmation email | Recommended | Exists | Add the price, inclusions, cancellation terms and organiser identity for that trip (durable medium). |
| Per-excursion page | Recommended | Exists | Difficulty, fitness, equipment, what is included (meal), minimum group size and deadline. |
| Separate Legal Notice / Cookie Policy / Terms of Use / Safety pages | **Not needed** | — | Covered above. |

### Step 9: final legal texts
**Not drafted yet, as the brief requires.** Once the answers to §5.1 Q1–Q9 (and, ideally, the authority's reply in §7) are in, the /terms and /privacy texts can be finalised in Greek and English and the seven errors in §4 fixed in the same change.

---

## Sources used

Primary or official: [ΠΔ 131/2003](https://www.e-nomothesia.gr/kat-oikonomia/elektronika-emporio/pd-131-2003.html) · [ΠΔ 7/2018](https://www.e-nomothesia.gr/kat-tourismos/proedriko-diatagma-7-2018-fek-12a-29-1-2018.html) · [KYA 18914/2021](https://www.e-nomothesia.gr/kat-tourismos/koine-upourgike-apophase-18914-2021.html) · [OpenBusiness: Τουριστικά γραφεία](https://openbusiness-portal.mindev.gov.gr/activities/touristika-grafeia/) · [ν. 4582/2018](https://www.e-nomothesia.gr/kat-tourismos/nomos-4582-2018-phek-208a-11-12-2018.html) · [ν. 5128/2024](https://www.e-nomothesia.gr/kat-ekpaideuse/n-5128-2024.html) · [Κώδικας ΦΠΑ (AADE)](https://aade.gr/sites/default/files/2024-10/kodikas_fpa.pdf) · [AADE small-business scheme](https://www.aade.gr/diethni-themata/enimerosi-epiheiriseon-shetika-me-neo-eidiko-kathestos-mikron-epiheiriseon-stin-ee-opos-tha-efarmostei-apo) · [AADE IRIS](https://www.aade.gr/diasyndesi-pos-tameiakon-systimaton/ypiresies-amesis-pliromis-apo-logariasmo-se-logariasmo) · [ΚΥΑ 18333/2025](https://www.e-nomothesia.gr/kat-oikonomia/kya-18333-2025.html) · [Reg. 2024/3228](https://eur-lex.europa.eu/eli/reg/2024/3228/oj/eng) · [Commission Notice 2022/C 355/01](https://www.boe.es/doue/2022/355/Z00001-00058.pdf) · [EU package-travel guidance](https://europa.eu/youreurope/business/selling-in-eu/selling-goods-services/package-travel/index_el.htm)

Secondary (used to locate texts): [ν. 393/1976 (kodiko)](https://www.kodiko.gr/nomothesia/document/326631/nomos-393-1976) · [2021 tourism draft (opengov)](https://www.opengov.gr/tourism/?p=1371) · [ν. 2251/1994 art. 3ιβ (lawspot)](https://www.lawspot.gr/nomothesia/n-2251-1994/arthro-3iv-nomos-2251-1994-exaireseis-apo-dikaioma/) · [ν. 4933/2022 art. 21 (taxheaven)](https://www.taxheaven.gr/law/4933/2022/arthro/21) · [ν. 5019/2023 (taxheaven)](https://www.taxheaven.gr/law/5019/2023) · [ν. 4919/2022 arts 16, 22](https://www.taxheaven.gr/law/4919/2022/arthro/22) · [ΓΕΜΗ circular 52871/2022](https://www.taxheaven.gr/circulars/39560/52871-23-5-2022) · [ΑΚ 332](https://www.taxheaven.gr/law/π.δ.456/1984/arthro/332) · [ν. 4632/2019 subject (forin)](https://www.forin.gr/laws/law/3782/n-4632-2019) · [nomoskopio ν. 4582 art. 8](https://www.nomoskopio.gr/n_4582_18_8.php) · [Lianos on ν. 4582](https://www.lianoslawoffice.com/post/arthra-6-10-n-4582-2018) · [Συνοδός Βουνού (esos)](https://www.esos.gr/arthra/85027/egkrithike-o-odigos-katartisis-iek-eidikotitas-synodos-voynoy) · [Bird & Bird on the ODR repeal](https://www.twobirds.com/en/insights/2025/global/the-end-of-the-european-online-dispute-resolution-platform)

**Could not be read today (verify before relying on the article numbers):** EUR-Lex texts of Directive 2015/2302 and Regulations 178/2002, 852/2004 and 1169/2011 (empty responses); ν. 2251/1994 arts 3, 3β and 8 in full; ν. 4919/2022 arts 16 and 22 in full (paywalled); ΑΚ 332(2) in full; any implementing decision under ν. 4582/2018 (none found); ν. 710/1977 current status.
