# U.S. pricing and coverage sources

Research date: December 13, 2026. All amounts below are USD, before tax.

## AppleCare One Family & Individual

[Apple's current AppleCare page](https://www.apple.com/applecare/) (re-verified December 13, 2026):

- **AppleCare One Family**: $49.99/month for all eligible devices in a Family Sharing group of up to six people, including the subscriber; no extra device fees. U.S. availability began September 14, 2026.
- Theft and loss applies to iPhone, iPad and Apple Watch, with six claims shared per year. Accidental damage repairs are unlimited; service fees and deductibles apply.
- **AppleCare One Individual**: $19.99/month for up to three devices, plus $5.99/month each beyond three, with three shared theft/loss claims per year.
- Eligibility depends on device age, condition and account association. Apple's FAQ includes devices four years old or newer, headphones one year old or newer, and devices already covered by AppleCare+. A device check may be required. Model release year alone does not prove eligibility.

## How current prices are verified

The model tables on Apple's AppleCare page contain plan SKU mappings (`data-pricing-product`). Prices are hydrated from Apple's public `https://www.apple.com/us/shop/mcm/product-price?parts=...` endpoint. Run `bun run check-prices` (`scripts/check-applecare.mjs`) to compare the live table against `docs/applecare-snapshot.json`. Internal SKU descriptions sometimes name older generations; the public model table establishes the intended product group.

### December 13, 2026 additions & updates

| Newly added / updated model | Monthly | Annual | Monthly / annual SKU | Notes |
| --- | ---: | ---: | --- | --- |
| iPhone Duo | $19.99 | $199.99 | SHPG3 / SHPH3 | New model |
| MacBook Pro 14-inch (M6) | $10.99 | $109.99 | SGLP3 / SGL83 | New generation; M5 retained as legacy |
| MacBook Pro 14-inch (M5 Pro/M5 Max) | $12.99 | $129.99 | SD423 / SD3X3 | New split tier on Apple table |
| MacBook Pro with PROLED XDR Display 14-inch | $14.99 | $149.99 | SGNA3 / SGMV3 | New model |
| MacBook Pro with PROLED XDR Display 16-inch | $17.99 | $179.99 | SGQ03 / SGPG3 | New model |
| iMac (M6) | $6.99 | $69.99 | SGJU3 / SGJY3 | New generation; M4 retained as legacy |
| Mac mini (M6/M5 Pro) | $3.99 | $39.99 | SGDK3 / SGDN3 | New generation; M4 retained as legacy |
| iPad mini (A20 Pro) | $5.99 | $59.99 | SGYD3 / SGY83 | New generation; A17 Pro retained as legacy |
| Apple HomeView | $2.49 | $24.99 | ACPLUS_HOMEVIEW_MAIN / SGTP3 | New model |
| Apple TV 4K (4th gen) | $1.49 | $14.99 | SJ353 / SJ333 | New generation; prior Apple TV 4K retained as legacy |
| HomePod mini 2 | $0.99 | $9.99 | SRPX2LL/A / SRQW2 | New generation; 1st gen retained as legacy |

Existing current-generation Mac and iPad tiers also increased by $0.50/month ($5/year) compared to the September 9, 2026 snapshot: Mac Studio ($6.99/$69.99), MacBook Neo ($5.99/$59.99), MacBook Air 13" ($7.99/$79.99), MacBook Air 15" ($8.99/$89.99), MacBook Pro 16" ($15.99/$159.99), iPad A16 ($5.99/$59.99), iPad Air 11" M4 ($6.99/$69.99), iPad Air 13" M4 ($7.99/$79.99), iPad Pro 11" M5 ($10.99/$109.99), and iPad Pro 13" M5 ($11.99/$119.99).

## Verified older hardware offers

Apple's refurbished listings expose AppleCare plan choices and prices. These establish **offers alongside refurbished hardware**, not historical subscription bills for existing owners. `pricingStatus: 'refurbished'` identifies them in the catalog (verified September 9, 2026).

| Model | Monthly | Annual | Primary source | Monthly / annual SKU |
| --- | ---: | ---: | --- | --- |
| MacBook Pro 14-inch M3 Max | $10.49 | $104.99 | [Apple refurbished](https://www.apple.com/shop/product/g1az0ll/a) | SRQG2LL/A / SL8H2LL/A |
| MacBook Pro 16-inch M3 Max | $15.49 | $154.99 | [Apple refurbished](https://www.apple.com/shop/product/g1cn7ll/a) | SU5P2LL/A / SL8J2LL/A |
| Apple Watch Series 9 Aluminum | $4.99 | $49.99 | [Apple refurbished](https://www.apple.com/shop/product/fr9a3lw/a) | SVX92LW/A / SW322LW/A |

## Retained reference prices

`pricingStatus: 'unrefreshed'` means an inherited catalog entry was not independently reverified in the latest update. This includes older iPhones, iPad 10th generation, iPad mini (A17 Pro), MacBook Pro 14" (M5), iMac 24" (M4), Mac mini (M4), Mac Pro, Watch Ultra 2/3 & Series 10/11, AirPods 4 / Pro 2 / Max, Apple TV 4K (3rd gen & earlier), and HomePod mini (1st gen). Their old rates are retained for existing-device comparisons, displayed as **Older rate**, and must not be described as current verified offers. Coverage tiers may differ, particularly theft/loss on older phones and watches. Original purchase-era rates were not invented to fill missing data.

`legacy` describes hardware, independently of billing availability or One eligibility. Published annual prices are used only when present; no 10× monthly shortcut is applied. All calculations use integer annual cents; Annual mode uses verified annual prices where available, otherwise monthly × 12. One plans stay monthly in either mode.

## Complete current-table verification (December 13, 2026)

Rechecked against the live HTML and pricing JSON (`docs/applecare-snapshot.json`). Both monthly and annual amounts are explicit values, not derived approximations.

| Public model label | Monthly | Annual | Monthly SKU | Annual SKU |
| --- | ---: | ---: | --- | --- |
| iPhone 17e | $10.99 | $109.99 | SD8K3 | SD8N3 |
| iPhone 17, iPhone 16 | $12.99 | $129.99 | SX3Y2 | SX4L2 |
| iPhone Air | $14.99 | $149.99 | SX432 | SX4Q2 |
| iPhone 18 Pro, iPhone 18 Pro Max | $14.99 | $149.99 | SHNP3 | SHNQ3 |
| iPhone Duo | $19.99 | $199.99 | SHPG3 | SHPH3 |
| Mac mini | $3.99 | $39.99 | SGDK3 | SGDN3 |
| Mac Studio | $6.99 | $69.99 | SGCX3 | SGD13 |
| iMac | $6.99 | $69.99 | SGJU3 | SGJY3 |
| MacBook Neo | $5.99 | $59.99 | SD6P3 | SD6M3 |
| MacBook Air 13-inch | $7.99 | $79.99 | SUXR2 | SUXF2 |
| MacBook Air 15-inch | $8.99 | $89.99 | SUXT2 | SUXG2 |
| MacBook Pro 14-inch (M6) | $10.99 | $109.99 | SGLP3 | SGL83 |
| MacBook Pro 14-inch (M5 Pro/M5 Max) | $12.99 | $129.99 | SD423 | SD3X3 |
| MacBook Pro 16-inch | $15.99 | $159.99 | SRQN2 | SR2V2 |
| MacBook Pro with PROLED XDR Display 14-inch | $14.99 | $149.99 | SGNA3 | SGMV3 |
| MacBook Pro with PROLED XDR Display 16-inch | $17.99 | $179.99 | SGQ03 | SGPG3 |
| Studio Display | $4.99 | $49.99 | SD7R3 | SD7M3 |
| Studio Display XDR | $9.99 | $99.99 | SD7Q3 | SD7L3 |
| iPad | $5.99 | $59.99 | SW4U2LL/A | SW4V2LL/A |
| iPad mini | $5.99 | $59.99 | SGYD3 | SGY83 |
| iPad Air 11-inch (M4) | $6.99 | $69.99 | SD8T3 | SD903 |
| iPad Air 13-inch (M4) | $7.99 | $79.99 | SD8U3 | SD913 |
| iPad Pro 11-inch (M5) | $10.99 | $109.99 | SXU72 | SXUG2 |
| iPad Pro 13-inch (M5) | $11.99 | $119.99 | SXU82 | SXUJ2 |
| Apple Watch SE 3 | $2.99 | $29.99 | SXJR2 | SXJV2 |
| Apple Watch Series 12 | $4.99 | $49.99 | SH3K3 | SH3F3 |
| Apple Watch Ultra 4 | $5.99 | $59.99 | SH403 | SH3V3 |
| Apple Watch Hermès Series 12 | $5.99 | $59.99 | SH733 | SH743 |
| Apple Watch Hermès Ultra | $5.99 | $59.99 | SH7C3 | SH7D3 |
| Apple Vision Pro | $19.99 | $199.99 | SLG72 | SQJD2 |
| AirPods 5, Beats | $1.49 | $14.99 | SRPY2LL/A | SRQX2 |
| AirPods Pro 3 | $1.99 | $19.99 | SYM82 | SYM92 |
| AirPods Max 2 | $2.99 | $29.99 | SQKL2LL/A | SQJ82 |
| Apple HomeView | $2.49 | $24.99 | ACPLUS_HOMEVIEW_MAIN | SGTP3 |
| Apple TV 4K | $1.49 | $14.99 | SJ353 | SJ333 |
| HomePod mini 2 | $0.99 | $9.99 | SRPX2LL/A | SRQW2 |
| HomePod | $1.99 | $19.99 | SQKE2LL/A | SQJ22 |
