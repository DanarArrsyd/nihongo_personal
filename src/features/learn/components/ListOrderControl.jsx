import SegmentedControl from '../../../components/ui/SegmentedControl'
import { LIST_ORDERS } from '../../../utils/listOrder'

const ORDER_LABELS = {
  [LIST_ORDERS.curriculum]: 'Kurikulum',
  [LIST_ORDERS.random]: 'Acak',
  [LIST_ORDERS.unstudied]: 'Belum dipelajari',
}

/** Compact order switch for module lists. */
export default function ListOrderControl({ onChange, orders, value }) {
  return (
    <SegmentedControl
      hideLabel
      label="Urutan daftar"
      onChange={onChange}
      options={orders.map((order) => ({ value: order, label: ORDER_LABELS[order] }))}
      value={value}
    />
  )
}
