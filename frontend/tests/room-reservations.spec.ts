import { expect, type Page, test } from "@playwright/test"

import { createUser } from "./utils/privateApi"
import {
  randomEmail,
  randomPassword,
  randomRequesterName,
} from "./utils/random"
import { logInUser } from "./utils/user"

const fillReservationForm = async (
  page: Page,
  reserverName: string,
  organization: string,
) => {
  await page.getByTestId("reservation-date-input").fill("2026-12-08")
  await page.getByTestId("reserver-name-input").fill(reserverName)
  await page.getByTestId("organization-input").fill(organization)
  await page.getByTestId("start-time-input").fill("09:00")
  await page.getByTestId("end-time-input").fill("10:00")
}

test("Room reservations page is accessible and shows correct title", async ({
  page,
}) => {
  await page.goto("/room-reservations")
  await expect(
    page.getByRole("heading", { name: "Peminjaman Ruangan" }),
  ).toBeVisible()
  await expect(
    page.getByText("Rekap pemesanan ruang perpustakaan"),
  ).toBeVisible()
})

test("Add data button opens the create page", async ({ page }) => {
  await page.goto("/room-reservations")
  await page.getByRole("link", { name: "Tambah Data" }).click()

  await expect(page).toHaveURL(/\/room-reservations\/new$/)
  await expect(
    page.getByRole("heading", { name: "Tambah Data Peminjaman Ruangan" }),
  ).toBeVisible()
})

test.describe("Room reservations management", () => {
  test.use({ storageState: { cookies: [], origins: [] } })
  let email: string
  const password = randomPassword()

  test.beforeAll(async () => {
    email = randomEmail()
    await createUser({ email, password })
  })

  test.beforeEach(async ({ page }) => {
    await logInUser(page, email, password)
    await page.goto("/room-reservations")
  })

  test("Create a new room reservation successfully", async ({ page }) => {
    const reserverName = randomRequesterName()

    await page.getByRole("link", { name: "Tambah Data" }).click()
    await fillReservationForm(page, reserverName, "BEM UAD")
    await page.getByTestId("room-name-select").click()
    await page.getByRole("option", { name: "Ruang Rapat" }).click()
    await page.getByRole("button", { name: "Simpan" }).click()

    await expect(
      page.getByText("Data reservasi ruang berhasil ditambahkan"),
    ).toBeVisible()
    await expect(page).toHaveURL(/\/room-reservations$/)
    await expect(page.getByText(reserverName)).toBeVisible()
  })

  test("Cancel room reservation creation", async ({ page }) => {
    await page.getByRole("link", { name: "Tambah Data" }).click()
    await page.getByTestId("reserver-name-input").fill("Test Mahasiswa")
    await page.getByRole("button", { name: "Batal" }).click()

    await expect(page).toHaveURL(/\/room-reservations$/)
    await expect(
      page.getByRole("heading", { name: "Peminjaman Ruangan" }),
    ).toBeVisible()
  })

  test("Reserver name is required", async ({ page }) => {
    await page.getByRole("link", { name: "Tambah Data" }).click()
    await page.getByTestId("reserver-name-input").fill("")
    await page.getByTestId("reserver-name-input").blur()

    await expect(page.getByText("Nama pemesan wajib diisi")).toBeVisible()
  })

  test.describe("Edit and Delete", () => {
    let reserverName: string

    test.beforeEach(async ({ page }) => {
      reserverName = randomRequesterName()

      await page.getByRole("link", { name: "Tambah Data" }).click()
      await fillReservationForm(page, reserverName, "BEM UAD")
      await page.getByRole("button", { name: "Simpan" }).click()
      await expect(
        page.getByText("Data reservasi ruang berhasil ditambahkan"),
      ).toBeVisible()
      await expect(page).toHaveURL(/\/room-reservations$/)
    })

    test("Edit a room reservation successfully", async ({ page }) => {
      const row = page.getByRole("row").filter({ hasText: reserverName })
      await row.getByRole("button").last().click()
      await page.getByRole("menuitem", { name: "Edit" }).click()

      const updatedName = randomRequesterName()
      await page.getByTestId("reserver-name-input").fill(updatedName)
      await page.getByRole("button", { name: "Simpan" }).click()

      await expect(
        page.getByText("Data reservasi ruang berhasil diperbarui"),
      ).toBeVisible()
      await expect(page.getByText(updatedName)).toBeVisible()
    })

    test("Delete a room reservation successfully", async ({ page }) => {
      const row = page.getByRole("row").filter({ hasText: reserverName })
      await row.getByRole("button").last().click()
      await page.getByRole("menuitem", { name: "Hapus" }).click()
      await page.getByRole("button", { name: "Hapus" }).click()

      await expect(
        page.getByText("Data reservasi ruang berhasil dihapus"),
      ).toBeVisible()
      await expect(page.getByText(reserverName)).not.toBeVisible()
    })
  })
})
