import { Metadata } from "next"
import CustomersTable from "@/app/ui/customers/table"
import { Suspense } from "react"
import { TableRowSkeleton } from "@/app/ui/skeletons"
import { fetchFilteredCustomers } from "@/app/lib/data"

export const metadata: Metadata = {
  title: "Customers",
}

export default async function Page(props: {
  searchParams?: Promise<{
    query?: string
    page?: string
  }>
}) {
  const searchParams = await props.searchParams
  const query = searchParams?.query || ""
  const customers = await fetchFilteredCustomers(query)

  return (
    <>
      <CustomersTable customers={customers} />
    </>
  )
}
