# National Garage CRM

A workshop management web app for a 4-wheeler garage: job cards for **Regular** and **Premium** cars, mechanic assignment, intake inspection (fuel gauge + car damage marker), faults, parts & billing, udhari ledger, inventory, manpower, daily expenses, printable / PDF job cards & invoices, and WhatsApp messages to the car owner.

Built with React 18, Vite, Tailwind CSS, Recharts, lucide-react, html2canvas and jsPDF. The build is a **single self-contained `index.html`**.

## Default login

| Username | Password |
|---|---|
| `admin` | `admin@123` |

The app shows a warning banner until the default password is changed (sidebar → key icon). Add staff logins (Service Advisor / Mechanic) from **Staff Logins**.

> Logins and all data are stored in the browser's `localStorage` on that device. This protects the screen, not the data — it is not online account security. Use **Backup → Export JSON** regularly.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # writes dist/index.html and docs/index.html
```

## Use without installing

Open `docs/index.html` in any browser. To host it free, enable **GitHub Pages** (Settings → Pages → Branch `main`, folder `/docs`).

## What's inside

- **Job card tabs:** Mechanic & Vehicle → Intake Inspection → Problems → Quotation & Bill → Insurance (optional, last)
- **Car makes, models & variants:** suggestion lists for every make (regular + premium)
- **Damage proof:** tap-to-pin damage marker + camera / gallery photos, date-time stamped, stored in the browser (IndexedDB) and printed on the job card
- **Quotation vs Final Bill:** separate documents; spare parts and labour in separate tables
- **Customer approvals on WhatsApp:** quotation approval, extra-work alerts (added to the bill only after approval), final bill, one-click udhari reminders

## Key flows

- **New Job Card** → assign mechanic first → the logged-in user is recorded as the inspector and job card maker → vehicle, KM, insurance, inspection, problems, parts & billing.
- **Save (new job card)** → WhatsApp popup with the job card message for the owner.
- **Final Submit & Send Bill** → locks the bill and opens WhatsApp with the final bill.
- **Download PDF** for both the Job Card & Inspection sheet and the Quotation / Invoice.

WhatsApp opens with the message pre-filled for the owner's number; the user taps **Send**. Fully automatic sending needs the WhatsApp Business API and a server.
