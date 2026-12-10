# Cougar Tech Repair

Domain language for the Cougar Tech computer repair desk work order system.

## Language

**Work Order**:
A tracked repair intake record for a single **Customer** device, capturing the reported problem, **Warranty Status**, board **Lane**, follow-up contact timestamp, and **Log Entries**.
_Avoid_: Paper form, repair ticket, job, card

**Customer**:
A person who brings a device to Cougar Tech for repair, identified by name and optional phone or email (with a warning at intake if neither contact method is provided).
_Avoid_: Client, user, owner (except in the **Contact Owner** lane name)

**Technician**:
A Cougar Tech staff member (`Alex`, `Sam`, or `Morgan`) who diagnoses devices, records **Log Entries**, and hands off repairs across shifts.
_Avoid_: Tech user, mechanic, agent

**Log Entry**:
A timestamped note authored by a **Technician** on a **Work Order** recording diagnostic findings, repair progress, or shift handoff context.
_Avoid_: Comment, repair note, history item

**Warranty Status**:
A binary classification indicating whether a **Work Order**'s device is `Under Warranty` or `Out of Warranty`.
_Avoid_: Coverage tier, warranty unknown

**Lane**:
One of four sequential board columns—`Ready`, `In Progress`, `Contact Owner`, and `Complete`—representing a **Work Order**'s current stage; any **Technician** may move a **Work Order** freely between any **Lane** (including reopening `Complete`).
_Avoid_: Status column, bucket, stage

**Customer Contact**:
An explicit outreach event recorded by a **Technician** on a **Work Order**, which resets the **Follow-up Timer** and appends an automatic **Log Entry**.
_Avoid_: Touchpoint, ping, status update

**Follow-up Timer**:
An elapsed-time indicator measured from intake or the latest **Customer Contact**—green under 24h, amber from 24–48h, red over 48h—that hides while in `Complete` and resumes if reopened.
_Avoid_: SLA clock, overdue flag

**Assigned Technician**:
The **Technician** currently responsible for a **Work Order**; auto-set when moved to `In Progress` if unassigned, and updatable manually.
_Avoid_: Owner, assignee

**Apple Escalation**:
A flag on a **Work Order** routing an Apple repair to the Apple-certified **Technician** (`Morgan`), automatically setting **Assigned Technician** to `Morgan` without changing the **Lane**, and showing the order in the Apple Queue until `Complete` or cleared.
_Avoid_: Apple tag, specialist mode



