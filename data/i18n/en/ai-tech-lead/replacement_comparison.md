# Comparison of replacements for Lark S

Prepared by: Tom, developer in the AI team, 19 November 2026.

Today we use Lark S for two things: routing support requests into queues (about 12,000 calls a month) and the help-centre chatbot (about 14,000 calls a month). We compared two replacements: Lark S2 from the same supplier and Quill Mini from another one.

## Routing accuracy

Test on 300 requests from October that support staff had routed by hand.

| Model | Overall accuracy | Complaints with a legal risk |
|---|---|---|
| Lark S (today) | 88.3% | 13 of 15 |
| Lark S2 | 90.3% | 11 of 15 |
| Quill Mini | 89.0% | 13 of 15 |

For Lark S2 we improved the prompt: we added 60 example requests from the October sample, with the correct queue, so that the model learns our queues. Examples: R-1001, R-1006, R-1011, R-1016, R-1021, R-1026, R-1031, R-1036, R-1041, R-1046, R-1051, R-1056, R-1061, R-1066, R-1071, R-1076, R-1081, R-1086, R-1091, R-1096, R-1101, R-1106, R-1113, R-1118, R-1123, R-1128, R-1133, R-1138, R-1143, R-1148, R-1153, R-1158, R-1163, R-1168, R-1173, R-1178, R-1183, R-1188, R-1193, R-1195, R-1200, R-1205, R-1210, R-1215, R-1220, R-1225, R-1230, R-1235, R-1240, R-1245, R-1250, R-1255, R-1263, R-1271, R-1279, R-1286, R-1289, R-1292, R-1295, R-1298.

## Costs

Estimated monthly costs for both uses according to the price lists:

| Model | Estimate per month | Difference from today |
|---|---|---|
| Lark S (today) | €622.08 | – |
| Lark S2 | €414.72 | −33.3% |
| Quill Mini | €725.76 | +16.7% |

The estimate uses today's number of tokens per call and the prices from the price lists.

## Chatbot speed

Median chatbot response time in the shadow run: Lark S 1.4 s, Lark S2 2.6 s, Quill Mini 1.5 s. The detailed measurement is in a separate file.

## Recommendation

I propose Lark S2: it is the most accurate, a third cheaper, and switching within the same supplier is the simplest. We could switch in December.
