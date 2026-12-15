# Network changes

Record from the change management system. **Times are in UTC.**

| Number | Scheduled (UTC) | Device | Description | Expected impact | Status |
|---|---|---|---|---|---|
| CHG-4466 | 2026-11-26 16:00 | sw-office-2f | Replacement of the switch on the 2nd floor of the offices | short network outage on the 2nd floor | done |
| CHG-4471 | 2026-11-30 21:00 | gw-01 | Gateway firmware update 7.2.8 → 7.4.1 (security fixes) | none | done |
| CHG-4475 | 2026-12-01 07:00 | vpn-portal | Renewal of the portal certificate for the client VPN | users accept the new certificate on first connection | done |
| CHG-4480 | 2026-12-02 16:00 | ap-office-3f | New Wi-Fi access points on the 3rd floor | none | done |

Gateway gw-01 provides the firewall, the client VPN for working from home and the tunnel to the Linz branch. The portal certificate (CHG-4475) is used only by the client VPN; the tunnel to Linz authenticates with its own key.
