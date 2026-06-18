"use server"

import { z } from "zod"
import postgres from "postgres"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { signIn } from "@/auth"
import { AuthError } from "next-auth"

const sql = postgres(process.env.POSTGRES_URL!, { ssl: "require" })

const FormSchema = z.object({
  id: z.string(),
  customerId: z.string({
    invalid_type_error: "Please select a customer.",
  }),
  amount: z.coerce
    .number()
    .gt(0, { message: "Please enter an amount greater than $0." }),
  status: z.enum(["pending", "paid"], {
    invalid_type_error: "Please select an invoice status.",
  }),
  date: z.string(),
})

const CreateInvoice = FormSchema.omit({ id: true, date: true })

export type State = {
  errors?: {
    customerId?: string[]
    amount?: string[]
    status?: string[]
  }
  message: string | null
}

export async function createInvoice(
  _prevState: State,
  formData: FormData,
): Promise<State> {
  // Validate form fields using Zod
  const validatedFields = CreateInvoice.safeParse({
    customerId: formData.get("customerId"),
    amount: formData.get("amount"),
    status: formData.get("status"),
  })

  // If form validation fails, return errors early. Otherwise, continue.
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Missing Fields. Failed to Create Invoice.",
    }
  }

  // Prepare data for insertion into the database
  const { customerId, amount, status } = validatedFields.data
  const amountInCents = amount * 100
  const date = new Date().toISOString().split("T")[0]

  // Insert data into the database
  try {
    await sql`
      INSERT INTO invoices (customer_id, amount, status, date)
      VALUES (${customerId}, ${amountInCents}, ${status}, ${date})
    `
  } catch (error) {
    // If a database error occurs, return a more specific error.
    console.log(error)
    return {
      message: "Database Error: Failed to Create Invoice.",
    }
  }

  // Revalidate the cache for the invoices page and redirect the user.
  revalidatePath("/dashboard/invoices")
  redirect("/dashboard/invoices")
}

const UpdateInvoice = FormSchema.omit({ id: true, date: true })

const CustomerFormSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1, { message: "Please enter a customer name." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  imageUrl: z
    .string()
    .trim()
    .min(1, { message: "Please enter a profile image path or URL." })
    .refine(
      (value) =>
        value.startsWith("/") || z.string().url().safeParse(value).success,
      {
        message:
          "Please enter a valid image URL or a path like /customers/name.png.",
      },
    ),
})

const UpdateCustomer = CustomerFormSchema.omit({ id: true })

export type CustomerState = {
  errors?: {
    name?: string[]
    email?: string[]
    imageUrl?: string[]
  }
  message: string | null
}

export async function updateInvoice(
  id: string,
  _prevState: State,
  formData: FormData,
): Promise<State> {
  // Validate form fields using Zod
  const validatedFields = UpdateInvoice.safeParse({
    customerId: formData.get("customerId"),
    amount: formData.get("amount"),
    status: formData.get("status"),
  })

  // If form validation fails, return errors early. Otherwise, continue.
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Missing Fields. Failed to Update Invoice.",
    }
  }

  // Prepare data for insertion into the database
  const { customerId, amount, status } = validatedFields.data
  const amountInCents = amount * 100

  try {
    await sql`
      UPDATE invoices
      SET customer_id = ${customerId}, amount = ${amountInCents}, status = ${status}
      WHERE id = ${id}
    `
  } catch (error) {
    // If a database error occurs, return a more specific error.
    console.log(error)
    return {
      message: "Database Error: Failed to Update Invoice.",
    }
  }

  // Revalidate the cache for the invoices page and redirect the user.
  revalidatePath("/dashboard/invoices")
  redirect("/dashboard/invoices")
}

export async function updateCustomer(
  id: string,
  _prevState: CustomerState,
  formData: FormData,
): Promise<CustomerState> {
  const validatedFields = UpdateCustomer.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    imageUrl: formData.get("imageUrl"),
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Missing Fields. Failed to Update Customer.",
    }
  }

  const { name, email, imageUrl } = validatedFields.data

  try {
    const updatedCustomer = await sql`
      UPDATE customers
      SET name = ${name}, email = ${email}, image_url = ${imageUrl}
      WHERE id = ${id}
      RETURNING id
    `

    if (updatedCustomer.length === 0) {
      return {
        message: "Customer not found.",
      }
    }
  } catch (error) {
    console.log(error)
    return {
      message: "Database Error: Failed to Update Customer.",
    }
  }

  revalidatePath("/dashboard/customers")
  redirect("/dashboard/customers")
}

export async function deleteInvoice(
  id: string,
  _prevState: State | undefined,
): Promise<State> {
  // throw new Error('Failed to Delete Invoice');

  try {
    await sql`DELETE FROM invoices WHERE id = ${id}`
  } catch (error) {
    console.log(error)
    return {
      message: "Database Error: Failed to Delete Invoice.",
    }
  }

  revalidatePath("/dashboard/invoices")
  redirect("/dashboard/invoices")
}

//Authentication
export async function authenticate(
  _prevState: string | undefined,
  formData: FormData,
) {
  try {
    await signIn("credentials", formData)
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return "Invalid credentials."
        default:
          return "Something went wrong."
      }
    }
    throw error
  }
}
