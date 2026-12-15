# Systems on the failed disk array

Internal IT overview, updated 2 November 2026. Restore times come from the last restore test (October 2026).

| System | What it does | Needs in order to start | Restore time |
|---|---|---|---|
| LIC-01 | Licence server. Licences for company applications. | nothing | 0.5 h |
| ERP-DB | ERP (database and application). Production orders, customer orders, invoicing. Replaying the transaction logs takes about 1 hour more. | LIC-01, AD | 4 h |
| MES | MES (manufacturing execution). Without MES, jobs cannot be started on the production lines. | ERP-DB, LIC-01 | 1 h |
| WMS-LINZ | WMS of the Linz warehouse. Scanners and dispatch in the Linz warehouse. | ERP-DB, AD | 2 h |
| MAIL-01 | E-mail. The backup is in the cloud and can also be restored outside the server room. | AD | 3 h |
| FILE-01 | File server. Departments' shared folders. | AD | 6 h |

The domain controller AD-02 runs on a separate physical server and was not affected by the array failure. AD is therefore available.

## Standby server SRV-B

A physical server in the same server room, today used only for tests. 64 GB of memory, 1.5 TB of free space. LIC-01, ERP-DB, MES and WMS-LINZ fit on it; e-mail and the file server do not. Restores to SRV-B run one after another.
