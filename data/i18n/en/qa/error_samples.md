# Samples of errors from the nightly runs

Selected by the automatic report, 15 January 2027.

**payment_card_success**, 14 January 2:07
```
TimeoutError: payment gateway (sandbox) did not respond within 30 s
  at POST /sandbox/v2/payments
```

**payment_3ds_verification**, 14 January 2:11
```
TimeoutError: payment gateway (sandbox) did not respond within 30 s
  at GET /sandbox/v2/3ds/challenge
```

**payment_refund**, 13 January 3:41
```
HTTP 503 Service Unavailable from /sandbox/v2/refunds
```

**basket_add_same_item**, 11 January 2:19
```
AssertionError: the basket should have 1 line with quantity 2, found 2 lines of 1 item each
  screenshot: basket-2027-01-11.png (Nordic hoodie, 2× separately)
```
