# Intent comparison

qwen3:1.7b · 24 synthetic cases · labels frozen in 8e69301.
Rows are expected classes. Columns are predictions. Unknown counts as an error. Raw measures prompt output. Final includes unchanged application rules.

See INTENT.md for definitions and validation-results.json for the complete inference records.

## Accuracy

| Stage | Prompt | Correct | Arabic | English | Macro F1 |
|---|---|---|---|---|---|
| raw | triage-1 | 19/24 (79.2%) | 10/12 | 9/12 | 0.781 |
| raw | triage-3 | 19/24 (79.2%) | 9/12 | 10/12 | 0.786 |
| final | triage-1 | 19/24 (79.2%) | 10/12 | 9/12 | 0.781 |
| final | triage-3 | 19/24 (79.2%) | 9/12 | 10/12 | 0.786 |

## raw · triage-1

| True / predicted | support | complaint | product | sales | unknown |
|---|---|---|---|---|---|
| support | 3 | 3 | 0 | 0 | 0 |
| complaint | 0 | 6 | 0 | 0 | 0 |
| product | 1 | 0 | 4 | 1 | 0 |
| sales | 0 | 0 | 0 | 6 | 0 |

## raw · triage-3

| True / predicted | support | complaint | product | sales | unknown |
|---|---|---|---|---|---|
| support | 6 | 0 | 0 | 0 | 0 |
| complaint | 0 | 5 | 1 | 0 | 0 |
| product | 2 | 0 | 3 | 1 | 0 |
| sales | 0 | 0 | 1 | 5 | 0 |

## final · triage-1

| True / predicted | support | complaint | product | sales | unknown |
|---|---|---|---|---|---|
| support | 3 | 3 | 0 | 0 | 0 |
| complaint | 0 | 6 | 0 | 0 | 0 |
| product | 1 | 0 | 4 | 1 | 0 |
| sales | 0 | 0 | 0 | 6 | 0 |

## final · triage-3

| True / predicted | support | complaint | product | sales | unknown |
|---|---|---|---|---|---|
| support | 6 | 0 | 0 | 0 | 0 |
| complaint | 0 | 5 | 1 | 0 | 0 |
| product | 2 | 0 | 3 | 1 | 0 |
| sales | 0 | 0 | 1 | 5 | 0 |

## Cases with at least one error

| ID | Message | Expected | Raw v1 | Raw triage-3 | Final v1 | Final triage-3 |
|---|---|---|---|---|---|---|
| 2 | مش قادر أفتح حسابي من المتصفح. | support | complaint | support | complaint | support |
| 5 | The verification email never arrives when I try to sign in. | support | complaint | support | complaint | support |
| 6 | هل تقدمون أسعارًا خاصة للجامعات؟ | product | product | sales | product | sales |
| 11 | نحتاج عرضًا ماليًا باسم الشركة لمئة رخصة. | sales | sales | product | sales | product |
| 13 | هل تتوفر الخدمة في نابلس؟ | product | sales | product | sales | product |
| 17 | My parcel arrived with a cracked screen. | complaint | complaint | product | complaint | product |
| 19 | What is your cancellation policy? | product | support | support | support | support |
| 22 | هل يمكن استخدام البرنامج من دون إنترنت؟ | product | product | support | product | support |
| 23 | Our app crashes whenever we print a receipt. | support | complaint | support | complaint | support |
