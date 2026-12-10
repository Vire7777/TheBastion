# SOUPIR: The Bastion - v0.2.084

Base v0.2.083, +0.0.1. Infirmary bills now grow with current world day and have hard price caps.

| World day | First rescue | Second rescue |
| --- | ---: | ---: |
| 1-20 | 10 | 15 |
| 21-40 | 15 | 24 |
| 41-60 | 20 | 33 |
| 61-80 | 25 | 42 |
| 81-100 | 30 | 51 |
| 101+ | 35 | 60 |

Every 20 elapsed days, the first bill increases by 5 and the second by 9, capped at 35 and 60 tokens. Prices use the day of rescue; an issued invoice never changes. Existing debts from saves retain their exact remaining amount and due date. First and second rescue deadlines remain 72h and 48h. Partial payment still prioritizes the earliest deadline. Maximum two rescues and expulsion for overdue debt are unchanged. All prior files preserved.
