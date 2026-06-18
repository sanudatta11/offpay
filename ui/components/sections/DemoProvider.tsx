"use client"

import { useState, ReactNode } from "react"
import { CarrierContext } from "./CarrierContext"

type Carrier = "Airtel" | "Jio" | "Vi" | "BSNL"

export default function DemoProvider({ children }: { children: ReactNode }) {
  const [checkedCarrier, setCheckedCarrier] = useState<Carrier>("Airtel")

  return (
    <CarrierContext.Provider value={{ checkedCarrier, setCheckedCarrier }}>
      {children}
    </CarrierContext.Provider>
  )
}
