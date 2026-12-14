# Intent comparison

qwen3:1.7b · 24 synthetic cases · labels frozen in 41ac530.
Rows are expected classes. Columns are predictions. Unknown counts as an error. Raw measures prompt output. Final includes unchanged application rules.

See INTENT.md for definitions and confirmation-results.json for the complete inference records.

## Accuracy

| Stage | Prompt | Correct | Arabic | English | Macro F1 |
|---|---|---|---|---|---|
| raw | triage-1 | 16/24 (66.7%) | 6/12 | 10/12 | 0.640 |
| raw | triage-4 | 18/24 (75.0%) | 7/12 | 11/12 | 0.757 |
| final | triage-1 | 16/24 (66.7%) | 6/12 | 10/12 | 0.640 |
| final | triage-4 | 18/24 (75.0%) | 7/12 | 11/12 | 0.757 |

## raw · triage-1

| True / predicted | support | complaint | product | sales | unknown |
|---|---|---|---|---|---|
| support | 1 | 4 | 0 | 1 | 0 |
| complaint | 0 | 6 | 0 | 0 | 0 |
| product | 1 | 1 | 4 | 0 | 0 |
| sales | 1 | 0 | 0 | 5 | 0 |

## raw · triage-4

| True / predicted | support | complaint | product | sales | unknown |
|---|---|---|---|---|---|
| support | 5 | 0 | 0 | 1 | 0 |
| complaint | 2 | 4 | 0 | 0 | 0 |
| product | 1 | 1 | 4 | 0 | 0 |
| sales | 1 | 0 | 0 | 5 | 0 |

## final · triage-1

| True / predicted | support | complaint | product | sales | unknown |
|---|---|---|---|---|---|
| support | 1 | 4 | 0 | 1 | 0 |
| complaint | 0 | 6 | 0 | 0 | 0 |
| product | 1 | 1 | 4 | 0 | 0 |
| sales | 1 | 0 | 0 | 5 | 0 |

## final · triage-4

| True / predicted | support | complaint | product | sales | unknown |
|---|---|---|---|---|---|
| support | 5 | 0 | 0 | 1 | 0 |
| complaint | 2 | 4 | 0 | 0 | 0 |
| product | 1 | 1 | 4 | 0 | 0 |
| sales | 1 | 0 | 0 | 5 | 0 |

## Cases with at least one error

| ID | Message | Expected | Raw v1 | Raw triage-4 | Final v1 | Final triage-4 |
|---|---|---|---|---|---|---|
| 1 | My account keeps signing me out every few minutes. | support | complaint | support | complaint | support |
| 3 | هل لديكم ضمان لمدة سنتين؟ | product | complaint | complaint | complaint | complaint |
| 4 | The courier left my package in the rain and ruined it. | complaint | complaint | support | complaint | support |
| 5 | ما عم بقدر أكمل الدفع، بتظهرلي رسالة خطأ. | support | complaint | support | complaint | support |
| 10 | الإشعارات ما بتوصلني من يومين رغم إنها مفعلة. | support | complaint | support | complaint | support |
| 12 | سجّل شركتنا بالخدمة وابعث لنا الفاتورة. | sales | support | support | support | support |
| 17 | The search page freezes as soon as I type. | support | complaint | support | complaint | support |
| 18 | بأي ساعة بيفتح الفرع يوم السبت؟ | product | support | support | support | support |
| 19 | الموظف أغلق الهاتف بوجهي وهذا تصرف غير مقبول. | complaint | complaint | support | complaint | support |
| 21 | وين بلاقي خيار تعديل رقم الهاتف بحسابي؟ | support | sales | sales | sales | sales |
