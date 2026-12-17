import { carName } from './models'
export { carName }
// ---------- helpers ----------
export const pad = (n) => String(n).padStart(2, '0')
export const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const today = () => ymd(new Date())
export const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return ymd(d) }
export const parseYmd = (s) => { const [y, m, d] = (s || '').split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1) }
export const fmtDate = (s) => s ? parseYmd(s).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'
export const fmtShort = (s) => s ? parseYmd(s).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—'
export const inr = (n) => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN')
export const km = (n) => (Number(n) || 0).toLocaleString('en-IN') + ' km'
export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4)
export const normCar = (s) => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '')
export const formatCar = (s) => {
  const n = normCar(s)
  const m = n.match(/^([A-Z]{2})(\d{1,2})([A-Z]{0,3})(\d{1,4})$/)
  return m ? [m[1], m[2], m[3], m[4]].filter(Boolean).join(' ') : (s || '').toUpperCase()
}
export const initials = (name) => (name || '?').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

// ---------- constants ----------
export const PART_CATEGORIES = ['Engine & Fluids', 'Brakes', 'Electrical & Battery', 'AC & Cooling', 'Suspension & Tyres']
export const CAR_BRANDS = ['Maruti', 'Hyundai', 'Tata', 'Mahindra', 'Universal']
export const REGULAR_MAKES = ['Maruti Suzuki', 'Hyundai', 'Tata', 'Mahindra', 'Honda', 'Toyota', 'Kia', 'Renault', 'Skoda', 'Volkswagen', 'MG', 'Nissan', 'Other']
export const PREMIUM_MAKES = ['BMW', 'Mercedes-Benz', 'Audi', 'Jaguar', 'Land Rover', 'Volvo', 'Lexus', 'Porsche', 'Mini', 'Jeep']
export const MAKES = [...REGULAR_MAKES, ...PREMIUM_MAKES]
export const SEGMENTS = ['Regular', 'Premium']
export const segmentFor = (make) => PREMIUM_MAKES.includes(make) ? 'Premium' : 'Regular'
export const ROLES = ['Owner / Admin', 'Service Advisor', 'Mechanic']
export const PREMIUM_CHECKS = ['Alloy Wheels (no curb rash)', 'Parking Sensors & 360° Camera', 'Smart Key Fob(s) Received', 'Sunroof / Panoramic Roof', 'Infotainment / HUD Working', 'ADAS Camera & Radar Clean', 'Ambient & Interior Lights', 'TPMS / Run-flat Tyres OK', 'Seat Memory & Ventilation', 'Service History Booklet']
export const PREMIUM_FAULTS = ['ADAS / Sensor Calibration', 'Air Suspension Fault', 'Sunroof Leak / Rattle', 'Software Update / Coding', 'TPMS Warning', 'DPF / AdBlue Warning', 'DCT / AT Gearbox Jerk', 'Brake Pad Wear Sensor Warning']
export const FUELS = ['Petrol', 'Diesel', 'CNG', 'EV']
export const SPECS = ['Engine Expert', 'AC & Electrical', 'Denting & Painting', 'Suspension', 'General Service', 'Helper']
export const TECH_STATUS = ['Available', 'Busy', 'On Leave']
export const PAY_MODES = ['Cash', 'UPI', 'Card', 'Bank Transfer']
export const EXP_MODES = ['Cash', 'UPI', 'Bank']
export const JOB_STATUS = ['Pending Estimate', 'In Progress', 'Waiting for Parts', 'Ready for Delivery', 'Delivered']
export const JOB_STATUS_LABEL = { 'In Progress': 'Approved / In Progress' }
export const EXP_CATEGORIES = [
  'Outside Spare Parts Purchase', 'Staff Salary / Mechanic Advance', 'Chai-Paani / Staff Snacks',
  'Shop Rent / Electricity / Water Bill', 'Tools & Workshop Consumables', 'Washing / Cleaning Material',
  'Outsourcing (Lathe / Denting / Towing)', 'Other Misc Expense',
]
export const ACCESSORIES = ['Spare Wheel (Stepney)', 'Jack & Tool Kit', 'Floor Mats', 'Stereo/Display', 'Battery', 'RC / Documents']
export const FAULTS = {
  'Engine': ['Engine Overheating', 'Oil Leakage', 'Starting Problem', 'Engine Noise', 'Low Pickup / Mileage', 'Check Engine Light On', 'Exhaust Smoke'],
  'Brakes & Clutch': ['Brake Squeaking/Noise', 'Hard/Spongy Brake Pedal', 'Clutch Slipping', 'Hard Gear Shifting'],
  'AC & Electrical': ['AC Low Cooling', 'AC Smell', 'Battery Drain/Dead', 'Headlight/Tail Light Fault', 'Power Window Issue', 'Central Locking Fault'],
  'Suspension & Steering': ['Suspension Khad-Khad Noise', 'Steering Vibration', 'Car Pulling to One Side', 'Wheel Alignment & Balancing'],
  'General Service & Body': ['Periodic Full Service', 'Engine Oil & Filter Change', 'Car Washing & Interior Cleaning', 'Denting & Painting', 'Windshield/Mirror Replacement'],
}
export const DAMAGE_TYPES = [
  { key: 'D', label: 'Dent', color: '#E11D48' },
  { key: 'S', label: 'Scratch', color: '#D97706' },
  { key: 'C', label: 'Crack/Broken', color: '#7C3AED' },
  { key: 'P', label: 'Paint/Rust', color: '#2563EB' },
]
export const FUEL_MARKS = ['E', '1/4', '1/2', '3/4', 'F']
export const fuelLabel = (v) => FUEL_MARKS[Math.round((Number(v) || 0) / 25)] || 'E'

// ---------- calculations ----------
export function calc(job) {
  const partsTotal = (job.parts || []).reduce((s, p) => s + (Number(p.qty) || 0) * (Number(p.price) || 0), 0)
  const labourTotal = (job.faults || []).reduce((s, f) => s + (Number(f.labour) || 0), 0)
  const sub = partsTotal + labourTotal
  const dv = Number(job.discount) || 0
  const discount = Math.min(sub, job.discountType === '%' ? (sub * dv) / 100 : dv)
  const taxable = sub - discount
  const gst = job.gst ? taxable * 0.18 : 0
  const grand = Math.round(taxable + gst)
  const paid = (job.payments || []).reduce((s, p) => s + (Number(p.amount) || 0), 0)
  const balance = Math.max(0, grand - paid)
  const payStatus = grand <= 0 ? 'Unpaid' : balance <= 0 ? 'Fully Paid' : paid > 0 ? 'Partial Udhari' : 'Unpaid'
  return { partsTotal, labourTotal, sub, discount, gst, grand, paid, balance, payStatus }
}

// ---------- seed data ----------
const P = (sku, name, category, models, buy, sell, stock, min, supplier) => ({ id: 'p_' + sku, sku, name, category, models, buy, sell, stock, min, supplier })
export function seedParts() {
  return [
    P('EO530', 'Engine Oil (5W-30) 4L', 'Engine & Fluids', ['Universal'], 1650, 2350, 18, 6, 'Castrol Distributors Pune'),
    P('OF101', 'Oil Filter', 'Engine & Fluids', ['Maruti', 'Hyundai'], 140, 260, 24, 8, 'Bosch Auto Parts'),
    P('AF202', 'Air Filter', 'Engine & Fluids', ['Maruti', 'Hyundai', 'Tata'], 210, 420, 14, 6, 'Bosch Auto Parts'),
    P('FF303', 'Fuel Filter', 'Engine & Fluids', ['Mahindra', 'Tata'], 380, 690, 7, 4, 'Mahindra Genuine Parts'),
    P('CL404', 'Coolant 1L', 'Engine & Fluids', ['Universal'], 190, 340, 16, 6, 'Shree Ganesh Lubricants'),
    P('TB505', 'Timing Belt', 'Engine & Fluids', ['Maruti', 'Hyundai'], 1150, 1950, 1, 3, 'Gates India'),
    P('SP606', 'Spark Plug Set (4 pc)', 'Engine & Fluids', ['Maruti', 'Hyundai', 'Tata'], 520, 880, 9, 4, 'NGK Spark Plugs'),
    P('CP707', 'Clutch Plate Assembly', 'Engine & Fluids', ['Maruti', 'Tata'], 3900, 5600, 3, 2, 'Valeo Clutch Depot'),
    P('BP110', 'Front Brake Pads', 'Brakes', ['Maruti', 'Hyundai', 'Tata'], 780, 1350, 12, 5, 'Brakes India Ltd'),
    P('BS120', 'Rear Brake Shoes', 'Brakes', ['Maruti', 'Hyundai'], 620, 1050, 6, 4, 'Brakes India Ltd'),
    P('BD130', 'Brake Disc Rotor', 'Brakes', ['Hyundai', 'Mahindra'], 1450, 2400, 2, 4, 'Brakes India Ltd'),
    P('BO140', 'Brake Oil (DOT 4) 500ml', 'Brakes', ['Universal'], 160, 290, 15, 5, 'Bosch Auto Parts'),
    P('BT210', 'Car Battery (12V 45Ah)', 'Electrical & Battery', ['Universal'], 4300, 5800, 5, 3, 'Exide Care Pune'),
    P('HL220', 'Headlight Bulb (H4 LED)', 'Electrical & Battery', ['Universal'], 650, 1150, 10, 4, 'Philips Auto Lighting'),
    P('AB230', 'Alternator Belt', 'Electrical & Battery', ['Maruti', 'Hyundai', 'Tata'], 330, 590, 8, 4, 'Gates India'),
    P('WB240', 'Wiper Blade Pair', 'Electrical & Battery', ['Universal'], 290, 520, 3, 6, 'Bosch Auto Parts'),
    P('HS250', 'Horn Set', 'Electrical & Battery', ['Universal'], 420, 750, 7, 3, 'Roots Industries'),
    P('FK260', 'Fuse Kit', 'Electrical & Battery', ['Universal'], 90, 180, 20, 5, 'Minda Electricals'),
    P('AC310', 'AC Cabin Filter', 'AC & Cooling', ['Maruti', 'Hyundai', 'Tata', 'Mahindra'], 230, 450, 11, 5, 'Subros Spares'),
    P('AG320', 'AC Gas Refill (R134a)', 'AC & Cooling', ['Universal'], 750, 1500, 2, 5, 'Subros Spares'),
    P('RH330', 'Radiator Hose', 'AC & Cooling', ['Maruti', 'Tata'], 280, 520, 6, 3, 'Gates India'),
    P('CF340', 'Condenser Fan', 'AC & Cooling', ['Hyundai', 'Maruti'], 1750, 2900, 3, 2, 'Subros Spares'),
    P('SA410', 'Front Shock Absorber', 'Suspension & Tyres', ['Maruti', 'Hyundai'], 1850, 2950, 4, 2, 'Gabriel India'),
    P('LB420', 'Lower Arm Bush', 'Suspension & Tyres', ['Maruti', 'Hyundai', 'Tata'], 190, 380, 14, 6, 'Gabriel India'),
    P('TR430', 'Tie Rod End', 'Suspension & Tyres', ['Maruti', 'Tata', 'Mahindra'], 420, 780, 8, 4, 'Rane TRW'),
    P('WB440', 'Wheel Bearing', 'Suspension & Tyres', ['Universal'], 560, 980, 6, 4, 'SKF India'),
    P('TV450', 'Tubeless Valve', 'Suspension & Tyres', ['Universal'], 15, 50, 60, 20, 'Apollo Tyre Hub'),
  ]
}

export function seedTechs() {
  return [
    { id: 't1', name: 'Ramesh Sharma', mobile: '98220 41567', spec: 'Engine Expert', status: 'Busy' },
    { id: 't2', name: 'Imran Khan', mobile: '97665 20934', spec: 'Denting & Painting', status: 'Busy' },
    { id: 't3', name: 'Suresh Patil', mobile: '99701 88213', spec: 'AC & Electrical', status: 'Available' },
    { id: 't4', name: 'Vikas Yadav', mobile: '90281 66402', spec: 'General Service', status: 'Available' },
  ]
}

const partLine = (sku, qty, parts) => { const p = parts.find((x) => x.sku === sku); return { id: uid(), partId: p.id, name: p.name, qty, price: p.sell } }
const pay = (d, amount, mode, remark = '') => ({ id: uid(), date: daysAgo(d), amount, mode, remark })
const acc = (missing = []) => Object.fromEntries(ACCESSORIES.map((a) => [a, !missing.includes(a)]))

export function blankJob() {
  return {
    id: '', jobNo: '', carNo: '', owner: '', mobile: '', address: '', make: 'Maruti Suzuki', model: '', fuel: 'Petrol',
    prevKm: '', curKm: '', interval: 10000, nextKm: '', techIds: [], supervisor: 'Anil Deshpande',
    entryDate: today(), deliveryDate: daysAgo(-2), fuelLevel: 50, damages: [], accessories: acc(), faults: [], parts: [],
    autoDeduct: true, deducted: {}, discount: 0, discountType: '₹', gst: false, payments: [], status: 'Pending Estimate', notes: '',
    segment: 'Regular', variant: '', photos: [], quote: null, extraWork: [], premiumChecks: {}, createdBy: '', createdByName: '', finalized: false, finalizedAt: '', finalizedBy: '', waLog: [],
  }
}
export const normalizeJob = ({ insurance, ...j }) => ({ ...blankJob(), segment: segmentFor(j.make), ...j, createdByName: j.createdByName || j.supervisor || '', accessories: Object.fromEntries(Object.entries(j.accessories || blankJob().accessories).map(([k, v]) => [k === 'RC/Insurance Copy' ? 'RC / Documents' : k, v])) })

export function seedJobs(parts) {
  const L = (sku, q) => partLine(sku, q, parts)
  const mk = (o) => {
    const j = { ...blankJob(), id: uid(), ...o }
    const ded = {}
    j.parts.forEach((p) => { if (p.partId) ded[p.partId] = (ded[p.partId] || 0) + p.qty })
    j.deducted = j.autoDeduct ? ded : {}
    j.nextKm = j.nextKm || (Number(j.curKm) + Number(j.interval))
    return j
  }
  const jobs = [
    mk({ jobNo: 'NG-1001', carNo: 'MH 12 AB 1234', owner: 'Rajesh Kulkarni', mobile: '98230 11223', address: 'Flat 12, Shivneri Apts, Kothrud, Pune', make: 'Maruti Suzuki', model: 'Swift Dzire', fuel: 'Petrol',
      prevKm: 32400, curKm: 42150, interval: 10000, techIds: ['t4'], entryDate: daysAgo(96), deliveryDate: daysAgo(95), fuelLevel: 25,
      faults: [{ name: 'Periodic Full Service', labour: 1200 }, { name: 'Engine Oil & Filter Change', labour: 300 }, { name: 'Car Washing & Interior Cleaning', labour: 400 }],
      parts: [L('EO530', 1), L('OF101', 1), L('AF202', 1)], payments: [pay(95, 5230, 'UPI', 'Full payment at delivery')], status: 'Delivered' }),
    mk({ jobNo: 'NG-1002', carNo: 'MH 12 PQ 3322', owner: 'Priya Nair', mobile: '99220 45810', address: 'B-304, Magarpatta City, Hadapsar, Pune', make: 'Hyundai', model: 'i20 Asta', fuel: 'Petrol',
      prevKm: 18000, curKm: 27600, interval: 10000, techIds: ['t3'], entryDate: daysAgo(62), deliveryDate: daysAgo(61), fuelLevel: 75,
      faults: [{ name: 'AC Low Cooling', labour: 800 }, { name: 'AC Smell', labour: 400 }], parts: [L('AG320', 1), L('AC310', 1)],
      payments: [pay(61, 3150, 'Cash')], status: 'Delivered' }),
    mk({ jobNo: 'NG-1003', carNo: 'MH 12 PQ 3322', owner: 'Priya Nair', mobile: '99220 45810', address: 'B-304, Magarpatta City, Hadapsar, Pune', make: 'Hyundai', model: 'i20 Asta', fuel: 'Petrol',
      prevKm: 27600, curKm: 31240, interval: 10000, techIds: ['t1', 't4'], entryDate: daysAgo(6), deliveryDate: daysAgo(5), fuelLevel: 50,
      faults: [{ name: 'Brake Squeaking/Noise', labour: 600 }, { name: 'Suspension Khad-Khad Noise', labour: 900 }, { name: 'Wheel Alignment & Balancing', labour: 700 }],
      parts: [L('BP110', 1), L('LB420', 2), L('TR430', 1)], payments: [pay(5, 2000, 'UPI', 'Advance at delivery')], status: 'Delivered' }),
    mk({ jobNo: 'NG-1004', carNo: 'MH 14 GH 1199', owner: 'Kavita Rao', mobile: '98810 77345', address: 'Lane 5, Pimple Saudagar, Pune', make: 'Tata', model: 'Tiago EV', fuel: 'EV',
      prevKm: 9800, curKm: 14820, interval: 5000, techIds: ['t3'], entryDate: daysAgo(4), deliveryDate: daysAgo(4), fuelLevel: 100,
      faults: [{ name: 'Power Window Issue', labour: 650 }, { name: 'Headlight/Tail Light Fault', labour: 300 }], parts: [L('HL220', 2), L('FK260', 1)],
      payments: [pay(4, 3430, 'Card')], status: 'Delivered' }),
    mk({ jobNo: 'NG-1005', carNo: 'MH 12 RT 6610', owner: 'Sunil Pawar', mobile: '90490 33218', address: 'Sai Nagar, Wakad, Pune', make: 'Maruti Suzuki', model: 'Ertiga', fuel: 'CNG',
      prevKm: 61000, curKm: 70550, interval: 10000, techIds: ['t4'], entryDate: daysAgo(2), deliveryDate: daysAgo(1), fuelLevel: 25,
      faults: [{ name: 'Periodic Full Service', labour: 1400 }, { name: 'Engine Oil & Filter Change', labour: 300 }, { name: 'Starting Problem', labour: 500 }],
      parts: [L('EO530', 1), L('OF101', 1), L('SP606', 1), L('AF202', 1)], payments: [pay(2, 2000, 'Cash', 'Advance'), pay(1, 4110, 'UPI', 'Balance cleared')], status: 'Delivered' }),
    mk({ jobNo: 'NG-1006', carNo: 'MH 14 CX 4521', owner: 'Sneha Deshmukh', mobile: '97300 56129', address: 'Rose Villa, Aundh, Pune', make: 'Hyundai', model: 'Creta SX', fuel: 'Diesel',
      prevKm: 38200, curKm: 45310, interval: 10000, techIds: ['t2'], entryDate: daysAgo(3), deliveryDate: daysAgo(-3), fuelLevel: 50,
      damages: [{ id: uid(), x: 30, y: 46, type: 'D', note: 'Left front door dent' }, { id: uid(), x: 50, y: 7, type: 'C', note: 'Front bumper cracked' }, { id: uid(), x: 70, y: 30, type: 'S', note: 'Right fender scratch' }],
      faults: [{ name: 'Denting & Painting', labour: 9500 }, { name: 'Windshield/Mirror Replacement', labour: 1200 }], parts: [L('HL220', 1)], gst: true,
      payments: [pay(3, 5000, 'Bank Transfer', 'Customer share advance')], status: 'Waiting for Parts' }),
    mk({ jobNo: 'NG-1007', carNo: 'MH 12 ZX 5050', owner: 'Deepak Patil', mobile: '98903 40027', address: 'Market Yard Road, Gultekdi, Pune', make: 'Mahindra', model: 'Bolero Neo', fuel: 'Diesel',
      prevKm: 80500, curKm: 88740, interval: 10000, techIds: ['t2', 't1'], entryDate: daysAgo(3), deliveryDate: daysAgo(-4), fuelLevel: 25,
      damages: [{ id: uid(), x: 50, y: 93, type: 'D', note: 'Rear bumper pushed in' }, { id: uid(), x: 26, y: 80, type: 'P', note: 'Rust near left rear arch' }],
      faults: [{ name: 'Denting & Painting', labour: 7800 }, { name: 'Exhaust Smoke', labour: 900 }], parts: [L('FF303', 1)],
      payments: [], status: 'In Progress' }),
    mk({ jobNo: 'NG-1008', carNo: 'MH 12 KL 8890', owner: 'Amit Joshi', mobile: '98600 21455', address: 'Sahakar Nagar, Parvati, Pune', make: 'Tata', model: 'Nexon XZ+', fuel: 'Petrol',
      prevKm: 22100, curKm: 30480, interval: 10000, techIds: ['t1'], entryDate: daysAgo(2), deliveryDate: today(), fuelLevel: 50,
      faults: [{ name: 'Clutch Slipping', labour: 2200 }, { name: 'Hard Gear Shifting', labour: 600 }], parts: [L('CP707', 1), L('BO140', 1)],
      payments: [], status: 'Ready for Delivery' }),
    mk({ jobNo: 'NG-1009', carNo: 'MH 12 AB 1234', owner: 'Rajesh Kulkarni', mobile: '98230 11223', address: 'Flat 12, Shivneri Apts, Kothrud, Pune', make: 'Maruti Suzuki', model: 'Swift Dzire', fuel: 'Petrol',
      prevKm: 42150, curKm: 53020, interval: 10000, techIds: ['t3', 't4'], entryDate: daysAgo(1), deliveryDate: daysAgo(-1), fuelLevel: 25,
      damages: [{ id: uid(), x: 74, y: 62, type: 'S', note: 'Right rear door scratch' }],
      faults: [{ name: 'AC Low Cooling', labour: 800 }, { name: 'Brake Squeaking/Noise', labour: 500 }, { name: 'Periodic Full Service', labour: 1200 }],
      parts: [L('AG320', 1), L('BP110', 1), L('EO530', 1), L('OF101', 1)], payments: [pay(1, 3000, 'UPI', 'Advance')], status: 'In Progress' }),
    mk({ jobNo: 'NG-1010', carNo: 'MH 01 DE 7788', owner: 'Farhan Shaikh', mobile: '91672 80345', address: 'Koregaon Park Lane 7, Pune', make: 'Mahindra', model: 'XUV700 AX7', fuel: 'Diesel',
      prevKm: '', curKm: 24310, interval: 10000, techIds: ['t1'], entryDate: today(), deliveryDate: daysAgo(-2), fuelLevel: 75,
      faults: [{ name: 'Check Engine Light On', labour: 0 }, { name: 'Low Pickup / Mileage', labour: 0 }], parts: [], payments: [], status: 'Pending Estimate' }),
    mk({ jobNo: 'NG-1011', carNo: 'MH 12 NB 4410', owner: 'Manoj Bhosale', mobile: '98222 90871', address: 'Baner Road, Pune', make: 'Honda', model: 'City ZX', fuel: 'Petrol',
      prevKm: 50200, curKm: 59870, interval: 10000, techIds: ['t4'], entryDate: daysAgo(5), deliveryDate: daysAgo(5), fuelLevel: 50,
      faults: [{ name: 'Engine Oil & Filter Change', labour: 300 }, { name: 'Car Washing & Interior Cleaning', labour: 400 }, { name: 'Battery Drain/Dead', labour: 200 }],
      parts: [L('EO530', 1), L('OF101', 1), L('BT210', 1)], payments: [pay(5, 9660, 'UPI')], status: 'Delivered' }),
    mk({ jobNo: 'NG-1012', carNo: 'MH 14 TT 2201', owner: 'Gaurav Kale', mobile: '97633 14502', address: 'Chinchwad Gaon, Pune', make: 'Maruti Suzuki', model: 'Baleno', fuel: 'Petrol',
      prevKm: 15400, curKm: 21900, interval: 5000, techIds: ['t1'], entryDate: daysAgo(7), deliveryDate: daysAgo(6), fuelLevel: 50,
      faults: [{ name: 'Engine Overheating', labour: 1100 }, { name: 'Oil Leakage', labour: 800 }], parts: [L('CL404', 2), L('RH330', 1)],
      payments: [pay(6, 2000, 'Cash'), pay(0, 1100, 'UPI', 'Balance cleared')], status: 'Delivered' }),
    mk({ jobNo: 'NG-1013', carNo: 'MH 12 VB 0320', owner: 'Aditya Mehta', mobile: '98810 32020', address: 'Panchshil Towers, Kharadi, Pune', make: 'BMW', model: '320d Luxury Line', fuel: 'Diesel', segment: 'Premium',
      prevKm: 41200, curKm: 52680, interval: 10000, techIds: ['t1', 't3'], entryDate: daysAgo(1), deliveryDate: daysAgo(-2), fuelLevel: 75,
      premiumChecks: { 'Alloy Wheels (no curb rash)': true, 'Parking Sensors & 360° Camera': true, 'Smart Key Fob(s) Received': true, 'Sunroof / Panoramic Roof': true, 'Infotainment / HUD Working': true, 'ADAS Camera & Radar Clean': true, 'TPMS / Run-flat Tyres OK': false, 'Service History Booklet': true },
      damages: [{ id: uid(), x: 78, y: 24, type: 'S', note: 'Right front alloy curb rash' }],
      faults: [{ name: 'Periodic Full Service', labour: 3500 }, { name: 'TPMS Warning', labour: 1200 }, { name: 'Software Update / Coding', labour: 2500 }],
      parts: [L('EO530', 2), L('AF202', 1), L('AC310', 1)], payments: [pay(1, 10000, 'Card', 'Advance')], gst: true, status: 'In Progress' }),
    mk({ jobNo: 'NG-1014', carNo: 'MH 14 MB 2000', owner: 'Rohan Kapoor', mobile: '99700 22000', address: 'Bhosale Nagar, Shivajinagar, Pune', make: 'Mercedes-Benz', model: 'C 200 Avantgarde', fuel: 'Petrol', segment: 'Premium',
      prevKm: 18000, curKm: 26450, interval: 10000, techIds: ['t3'], entryDate: daysAgo(3), deliveryDate: daysAgo(2), fuelLevel: 50,
      premiumChecks: Object.fromEntries(PREMIUM_CHECKS.map((c) => [c, true])),
      faults: [{ name: 'AC Low Cooling', labour: 1800 }, { name: 'Brake Pad Wear Sensor Warning', labour: 1500 }],
      parts: [L('AG320', 1), L('BP110', 1)], payments: [pay(2, 6150, 'UPI')], status: 'Delivered', finalized: true, finalizedAt: daysAgo(2), finalizedBy: 'Anil Deshpande' }),
  ]
  return jobs.map(normalizeJob)
}

export function seedExpenses() {
  const E = (d, category, desc, amount, mode) => ({ id: uid(), date: daysAgo(d), category, desc, amount, mode })
  return [
    E(0, 'Chai-Paani / Staff Snacks', 'Morning chai & vada pav – Anna Tea Stall', 180, 'Cash'),
    E(0, 'Outside Spare Parts Purchase', 'XUV700 O2 sensor – Shah Auto Spares', 2650, 'UPI'),
    E(1, 'Washing / Cleaning Material', 'Shampoo, dashboard polish – Clean Bros', 840, 'Cash'),
    E(1, 'Staff Salary / Mechanic Advance', 'Advance to Vikas Yadav', 2000, 'Cash'),
    E(2, 'Chai-Paani / Staff Snacks', 'Chai & biscuits', 140, 'Cash'),
    E(2, 'Tools & Workshop Consumables', 'Cotton waste, WD-40, masking tape', 960, 'UPI'),
    E(3, 'Outsourcing (Lathe / Denting / Towing)', 'Towing Bolero from Katraj – Sai Towing', 1500, 'UPI'),
    E(3, 'Outside Spare Parts Purchase', 'Creta bumper clips & brackets', 1250, 'Cash'),
    E(4, 'Chai-Paani / Staff Snacks', 'Lunch for staff (overtime)', 620, 'Cash'),
    E(5, 'Shop Rent / Electricity / Water Bill', 'MSEDCL electricity bill', 4380, 'Bank'),
    E(5, 'Washing / Cleaning Material', 'Microfiber cloths (pack of 20)', 450, 'UPI'),
    E(6, 'Outsourcing (Lathe / Denting / Towing)', 'Brake disc skimming – Patil Lathe Works', 700, 'Cash'),
    E(6, 'Other Misc Expense', 'Stationery & job card printing', 380, 'Cash'),
    E(16, 'Shop Rent / Electricity / Water Bill', 'Shop rent – workshop premises', 18000, 'Bank'),
    E(11, 'Staff Salary / Mechanic Advance', 'Helper weekly wages', 3500, 'Cash'),
  ]
}

export const DEFAULT_LOGIN = { username: 'admin', password: 'admin@123' }
export const defaultAdmin = () => ({ id: 'u_admin', name: 'Garage Admin', username: DEFAULT_LOGIN.username, role: 'Owner / Admin', techId: '', defaultPass: true })

export function seedAll() {
  const parts = seedParts()
  return { parts, techs: seedTechs(), jobs: seedJobs(parts), expenses: seedExpenses(), users: [defaultAdmin()], meta: { nextJobNo: 1015, version: 3, resetDone: true } }
}

// Clean start for real use: no job cards, udhari, expenses or photos.
// Keeps the parts catalogue (stock set to 0), the mechanics and the logins.
export function freshState(cur) {
  const b = cur || {}
  return {
    parts: (b.parts && b.parts.length ? b.parts : seedParts()).map((p) => ({ ...p, stock: 0 })),
    techs: (b.techs && b.techs.length ? b.techs : seedTechs()).map((t) => ({ ...t, status: 'Available' })),
    jobs: [], expenses: [],
    users: b.users && b.users.length ? b.users : [defaultAdmin()],
    meta: { nextJobNo: 1001, version: 3, resetDone: true },
  }
}
export const STASH_KEY = 'national-garage-before-reset'
export function stashState(s) { try { localStorage.setItem(STASH_KEY, JSON.stringify({ at: new Date().toISOString(), state: s })) } catch (e) {} }
export function readStash() { try { return JSON.parse(localStorage.getItem(STASH_KEY) || 'null') } catch (e) { return null } }
export function dropStash() { try { localStorage.removeItem(STASH_KEY) } catch (e) {} }

const KEY = 'national-garage-crm-v1'
const RESET_FLAG = 'national-garage-reset-2026-12'  // one-time owner-requested reset per device
export function loadState() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw)
      if (s && s.jobs && s.parts) {
        const m = migrate(s)
        // one-time reset requested by the owner: clear the old/sample data, keep a copy for undo
        let done = true
        try { done = !!localStorage.getItem(RESET_FLAG) || !!m.meta?.resetDone; localStorage.setItem(RESET_FLAG, '1') } catch (e) {}
        if (!done) { stashState(m); return freshState(m) }
        return m
      }
    }
  } catch (e) {}
  try { localStorage.setItem(RESET_FLAG, '1') } catch (e) {}
  return freshState(null)
}
export function migrate(s) {
  return { techs: [], expenses: [], users: [], meta: { nextJobNo: 1001 }, ...s, jobs: (s.jobs || []).map(normalizeJob), users: s.users && s.users.length ? s.users : [defaultAdmin()] }
}
export function saveState(s) { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch (e) {} }

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true } catch (e) {
    try {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'
      document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok
    } catch (e2) { return false }
  }
}

export function whatsappSummary(job, techs) {
  const c = calc(job)
  const tn = (job.techIds || []).map((id) => techs.find((t) => t.id === id)?.name).filter(Boolean).join(', ')
  return [
    `*National Garage* 🚗`,
    `Job Card: ${job.jobNo}  |  ${fmtDate(job.entryDate)}`,
    ``,
    `Car: *${job.carNo}* (${carName(job)}, ${job.fuel})`,
    `Owner: ${job.owner}`,
    `Odometer: ${km(job.curKm)}  |  Next service: ${km(job.nextKm)}`,
    tn ? `Mechanic: ${tn}` : null,
    job.createdByName ? `Job card by: ${job.createdByName}` : null,
    ``,
    `*Work / Problems:*`,
    ...(job.faults || []).map((f) => `• ${f.name}${Number(f.labour) ? ` – ${inr(f.labour)}` : ''}`),
    (job.parts || []).length ? `` : null,
    (job.parts || []).length ? `*Spare Parts:*` : null,
    ...(job.parts || []).map((p) => `• ${p.name} × ${p.qty} – ${inr(p.qty * p.price)}`),
    ``,
    `Grand Total: *${inr(c.grand)}*`,
    `Paid: ${inr(c.paid)}`,
    `Balance: *${inr(c.balance)}*`,
    `Status: ${JOB_STATUS_LABEL[job.status] || job.status}`,
    ``,
    `Thank you for choosing National Garage 🙏`,
  ].filter((x) => x !== null).join('\n')
}

export function reminderText(job) {
  const c = calc(job)
  return [
    `Namaste ${job.owner} ji 🙏`,
    ``,
    `This is a gentle reminder from *National Garage* regarding the service of your car *${job.carNo}* (Job ${job.jobNo}, ${fmtDate(job.entryDate)}).`,
    ``,
    `Total Bill: ${inr(c.grand)}`,
    `Paid Amount: ${inr(c.paid)}`,
    `*Pending Balance: ${inr(c.balance)}*`,
    ``,
    `Kindly clear the pending amount at your convenience via Cash / UPI / Bank Transfer. Please ignore if already paid.`,
    ``,
    `Thank you! – National Garage`,
  ].join('\n')
}

// ---------- WhatsApp ----------
export const waNumber = (m) => { let d = (m || '').replace(/\D/g, ''); if (d.length === 10) d = '91' + d; if (d.length === 11 && d.startsWith('0')) d = '91' + d.slice(1); return d }
export const waLink = (mobile, text) => `https://wa.me/${waNumber(mobile)}?text=${encodeURIComponent(text)}`

export function createdMessage(job, techs) {
  const tn = (job.techIds || []).map((id) => techs.find((t) => t.id === id)?.name).filter(Boolean).join(', ')
  const c = calc(job)
  return [
    `Namaste ${job.owner} ji 🙏`,
    `Your car has been received at *National Garage*${job.segment === 'Premium' ? ' (Premium Care)' : ''}.`,
    ``,
    `*Job Card:* ${job.jobNo}  |  ${fmtDate(job.entryDate)}`,
    `*Car:* ${job.carNo} – ${carName(job)} (${job.fuel})`,
    `*Odometer:* ${km(job.curKm)}  |  Fuel: ${fuelLabel(job.fuelLevel)}`,
    job.damages?.length ? `*Existing damage noted:* ${job.damages.length} mark(s) – ${job.damages.map((d) => d.note).filter(Boolean).join(', ') || 'see job card'}` : `*Body check:* No damage marked`,
    ``,
    `*Complaints / Work:*`,
    ...(job.faults || []).map((f) => `• ${f.name}`),
    ``,
    tn ? `*Mechanic:* ${tn}` : null,
    job.createdByName ? `*Inspected & job card by:* ${job.createdByName}` : null,
    `*Expected delivery:* ${fmtDate(job.deliveryDate)}`,
    c.grand ? `*Estimate:* ${inr(c.grand)}${c.paid ? `  |  Advance: ${inr(c.paid)}` : ''}` : null,
    ``,
    `We will update you once the work is complete. Thank you! – National Garage`,
  ].filter((x) => x !== null).join('\n')
}

export function finalMessage(job) {
  const c = calc(job)
  return [
    `Namaste ${job.owner} ji 🙏`,
    `Work on your car *${job.carNo}* (${carName(job)}) is complete at *National Garage*. ✅`,
    ``,
    `*FINAL BILL – ${job.jobNo}*`,
    ``,
    (job.parts || []).length ? `*Spare Parts:*` : null,
    ...(job.parts || []).map((p) => `• ${p.name} × ${p.qty} – ${inr(p.qty * p.price)}`),
    (job.faults || []).some((f) => Number(f.labour)) ? `*Labour / Work:*` : null,
    ...(job.faults || []).filter((f) => Number(f.labour)).map((f) => `• ${f.name} – ${inr(f.labour)}`),
    ``,
    `Parts: ${inr(c.partsTotal)}  |  Labour: ${inr(c.labourTotal)}`,
    c.discount ? `Discount: − ${inr(c.discount)}` : null,
    job.gst ? `GST 18%: ${inr(c.gst)}` : null,
    `*Grand Total: ${inr(c.grand)}*`,
    `Paid: ${inr(c.paid)}`,
    `*Balance: ${inr(c.balance)}*`,
    ``,
    `Next service due at *${km(job.nextKm)}*.`,
    c.balance ? `Kindly clear the balance at delivery (Cash / UPI / Card).` : `Payment received in full – thank you!`,
    ``,
    `Drive safe! – National Garage 🚗`,
  ].filter((x) => x !== null).join('\n')
}

// ---------- auth ----------
export async function hashPass(pw, salt) {
  const txt = `${salt}:${pw}:national-garage`
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt))
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('')
  } catch (e) {
    let h = 5381; for (let i = 0; i < txt.length; i++) h = ((h << 5) + h + txt.charCodeAt(i)) | 0
    return 'x' + (h >>> 0).toString(16)
  }
}

// ---------- quotation & approvals ----------
export function makeQuote(job, by) {
  const items = { parts: JSON.parse(JSON.stringify(job.parts || [])), faults: JSON.parse(JSON.stringify(job.faults || [])), discount: job.discount, discountType: job.discountType, gst: job.gst }
  return { id: uid(), at: new Date().toISOString(), by, ...items, totals: calc(items), status: 'Draft', sentAt: '', respondedAt: '', via: '' }
}
export function quoteMessage(job) {
  const q = job.quote || makeQuote(job, '')
  const t = q.totals || calc(q)
  return [
    `Namaste ${job.owner} ji 🙏`,
    `*QUOTATION / ESTIMATE – National Garage*`,
    `Job: ${job.jobNo}  |  Car: *${job.carNo}* (${carName(job)})`,
    ``,
    q.parts.length ? `*Spare Parts:*` : null,
    ...q.parts.map((p) => `• ${p.name} × ${p.qty} – ${inr(p.qty * p.price)}`),
    q.faults.some((f) => Number(f.labour)) ? `*Labour / Work:*` : null,
    ...q.faults.filter((f) => Number(f.labour)).map((f) => `• ${f.name} – ${inr(f.labour)}`),
    ``,
    `Parts: ${inr(t.partsTotal)}  |  Labour: ${inr(t.labourTotal)}`,
    t.discount ? `Discount: − ${inr(t.discount)}` : null,
    q.gst ? `GST 18%: ${inr(t.gst)}` : null,
    `*Estimated Total: ${inr(t.grand)}*`,
    ``,
    `👉 Please reply *YES* to approve this estimate so we can start the work, or *NO* / call us for changes.`,
    `Final bill may vary slightly after dismantling; any extra work will be done only after your approval.`,
    ``,
    `– National Garage`,
  ].filter((x) => x !== null).join('\n')
}
export const extraTotal = (x) => (x.parts || []).reduce((s, p) => s + (Number(p.qty) || 0) * (Number(p.price) || 0), 0) + (Number(x.labour) || 0)
export function extraMessage(job, x) {
  return [
    `Namaste ${job.owner} ji 🙏`,
    `⚠️ *Additional work found* on your car *${job.carNo}* (${carName(job)}) – Job ${job.jobNo}`,
    ``,
    `*${x.title}*`,
    x.reason ? `Reason: ${x.reason}` : null,
    ...(x.parts || []).map((p) => `• ${p.name} × ${p.qty} – ${inr(p.qty * p.price)}`),
    Number(x.labour) ? `• Labour – ${inr(x.labour)}` : null,
    `*Extra cost: ${inr(extraTotal(x))}*`,
    ``,
    `👉 Please reply *YES* to approve or *NO* to skip. We will not do this work without your approval.`,
    ``,
    `– National Garage`,
  ].filter((x) => x !== null).join('\n')
}
