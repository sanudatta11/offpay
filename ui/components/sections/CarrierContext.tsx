"use client"

import { createContext, useContext } from "react"

type Carrier = "Airtel" | "Jio" | "Vi" | "BSNL"

interface CarrierContextValue {
  checkedCarrier: Carrier
  setCheckedCarrier: (carrier: Carrier) => void
}

export const CarrierContext = createContext<CarrierContextValue>({
  checkedCarrier: "Airtel",
  setCheckedCarrier: () => {},
})

export const useCarrier = () => useContext(CarrierContext)
