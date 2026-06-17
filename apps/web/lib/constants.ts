// Bank logos mapping for LogoLoop component
export const bankLogos = [
  // Public Sector
  { src: "/logos/sbin.svg", alt: "State Bank of India (SBI)", title: "SBI" },
  { src: "/logos/punb.svg", alt: "Punjab National Bank (PNB)", title: "PNB" },
  { src: "/logos/barb.svg", alt: "Bank of Baroda (BoB)", title: "BoB" },
  { src: "/logos/cnrb.svg", alt: "Canara Bank", title: "Canara" },
  { src: "/logos/ubin.svg", alt: "Union Bank of India", title: "Union Bank" },
  { src: "/logos/cbin.svg", alt: "Central Bank of India", title: "Central Bank" },
  { src: "/logos/idib.svg", alt: "Indian Bank", title: "Indian Bank" },
  { src: "/logos/bkid.svg", alt: "Bank of India", title: "Bank of India" },
  { src: "/logos/mahb.svg", alt: "Bank of Maharashtra", title: "Bank of Maharashtra" },
  { src: "/logos/ucba.svg", alt: "UCO Bank", title: "UCO Bank" },
  { src: "/logos/ioba.svg", alt: "Indian Overseas Bank", title: "Indian Overseas" },
  // Private Sector
  { src: "/logos/hdfc.svg", alt: "HDFC Bank", title: "HDFC" },
  { src: "/logos/icic.svg", alt: "ICICI Bank", title: "ICICI" },
  { src: "/logos/utib.svg", alt: "Axis Bank", title: "Axis" },
  { src: "/logos/kkbk.svg", alt: "Kotak Mahindra Bank", title: "Kotak" },
  { src: "/logos/indb.svg", alt: "IndusInd Bank", title: "IndusInd" },
  { src: "/logos/fdrl.svg", alt: "Federal Bank", title: "Federal" },
  { src: "/logos/idfb.svg", alt: "IDFC First Bank", title: "IDFC" },
  { src: "/logos/karb.svg", alt: "Karnataka Bank", title: "Karnataka" },
  { src: "/logos/kvbl.svg", alt: "Karur Vysya Bank", title: "Karur Vysya" },
  { src: "/logos/sibl.svg", alt: "South Indian Bank", title: "South Indian" },
  { src: "/logos/yesb.svg", alt: "YES Bank", title: "YES" },
  // Payments Banks
  { src: "/logos/airp.svg", alt: "Airtel Payments Bank", title: "Airtel Payments" },
  { src: "/logos/jiop.svg", alt: "Jio Payments Bank", title: "Jio Payments" },
  { src: "/logos/fino.svg", alt: "FINO Payments Bank", title: "FINO Payments" }
]

// Mock data for Dashboard page
export const INITIAL_TRANSACTIONS = [
  { id: "tx-1", vpa: "store@upi", amount: 500, note: "Dinner", status: "Success", carrier: "Airtel", refId: "CF8120391A", createdAt: "2026-06-16 20:30" },
  { id: "tx-2", vpa: "friend@okaxis", amount: 1500, note: "Rent share", status: "Success", carrier: "Vi", refId: "CF1928392B", createdAt: "2026-06-15 14:15" },
  { id: "tx-3", vpa: "shop@okicici", amount: 120, note: "Groceries", status: "Success", carrier: "Airtel", refId: "CF9283018C", createdAt: "2026-06-14 11:05" },
  { id: "tx-4", vpa: "taxi@upi", amount: 350, note: "Ride", status: "Success", carrier: "BSNL", refId: "CF2830182D", createdAt: "2026-06-12 09:24" }
]

export const INITIAL_PAYEES = [
  { id: "p-1", name: "Rahul Sharma", vpa: "rahul@ybl", createdAt: "2026-06-10" },
  { id: "p-2", name: "Grocery Store", vpa: "store@upi", createdAt: "2026-06-11" },
  { id: "p-3", name: "Taxi Services", vpa: "taxi@upi", createdAt: "2026-06-12" }
]
