import { Disc3, Gauge, KeyRound, Lock, Package, type LucideIcon } from 'lucide-react'
import type { Model } from './types'

export interface ModelSpec {
  icon: LucideIcon
  label: string
}

/** Liste de caractéristiques affichée sur les cartes flotte et la page de réservation. */
export function modelSpecs(model: Model): ModelSpec[] {
  return [
    { icon: Gauge, label: `${model.engine_cc} cc engine` },
    { icon: KeyRound, label: model.keyless ? 'Keyless start' : 'Normal key' },
    { icon: Package, label: `${model.luggage_liters} L luggage box` },
    { icon: Lock, label: 'Extra double lock' },
    { icon: Disc3, label: model.front_rear_disc ? 'Front & rear disc brake' : 'Front disc brake' },
  ]
}
