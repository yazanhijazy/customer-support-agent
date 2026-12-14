# Intent comparison

qwen3:1.7b · 24 synthetic cases · labels frozen in 6ab281c.
Rows are expected classes. Columns are predictions. Unknown counts as an error. Raw measures prompt output. Final includes unchanged application rules.

See INTENT.md for definitions and intent-results.json for the complete inference records.

## Accuracy

| Stage | Prompt | Correct | Arabic | English | Macro F1 |
|---|---|---|---|---|---|
| raw | triage-1 | 20/24 (83.3%) | 9/12 | 11/12 | 0.842 |
| raw | triage-2 | 20/24 (83.3%) | 9/12 | 11/12 | 0.831 |
| final | triage-1 | 20/24 (83.3%) | 9/12 | 11/12 | 0.842 |
| final | triage-2 | 20/24 (83.3%) | 9/12 | 11/12 | 0.831 |

## raw · triage-1

| True / predicted | support | complaint | product | sales | unknown |
|---|---|---|---|---|---|
| support | 3 | 2 | 0 | 0 | 1 |
| complaint | 0 | 6 | 0 | 0 | 0 |
| product | 1 | 0 | 5 | 0 | 0 |
| sales | 0 | 0 | 0 | 6 | 0 |

## raw · triage-2

| True / predicted | support | complaint | product | sales | unknown |
|---|---|---|---|---|---|
| support | 3 | 0 | 3 | 0 | 0 |
| complaint | 0 | 6 | 0 | 0 | 0 |
| product | 0 | 0 | 6 | 0 | 0 |
| sales | 0 | 0 | 1 | 5 | 0 |

## final · triage-1

| True / predicted | support | complaint | product | sales | unknown |
|---|---|---|---|---|---|
| support | 3 | 2 | 0 | 0 | 1 |
| complaint | 0 | 6 | 0 | 0 | 0 |
| product | 1 | 0 | 5 | 0 | 0 |
| sales | 0 | 0 | 0 | 6 | 0 |

## final · triage-2

| True / predicted | support | complaint | product | sales | unknown |
|---|---|---|---|---|---|
| support | 3 | 0 | 3 | 0 | 0 |
| complaint | 0 | 6 | 0 | 0 | 0 |
| product | 0 | 0 | 6 | 0 | 0 |
| sales | 0 | 0 | 1 | 5 | 0 |

## Cases with at least one error

| ID | Message | Expected | Raw v1 | Raw v2 | Final v1 | Final v2 |
|---|---|---|---|---|---|---|
| 1 | My dashboard stays blank after the update. | support | complaint | support | complaint | support |
| 6 | كل ما أحاول أرفع صورة التطبيق بسكر. | support | unknown | product | unknown | product |
| 15 | كيف أنقل بياناتي إلى جهاز جديد؟ | support | support | product | support | product |
| 18 | Where can I change the language of my existing workspace? | support | support | product | support | product |
| 20 | ممكن ترسلوا تسعيرة مخصصة لفريق من ثلاثين شخص؟ | sales | sales | product | sales | product |
| 21 | انقطعت الخدمة في فرعنا ونحتاج إعادتها الآن. | support | complaint | support | complaint | support |
| 23 | هل عندكم فترة تجريبية مجانية قبل التسجيل؟ | product | support | product | support | product |
