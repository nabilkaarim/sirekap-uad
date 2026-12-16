import { expect, type Page, test } from "@playwright/test"

import { createUser } from "./utils/privateApi"
import {
  randomEmail,
  randomPassword,
  randomRequesterName,
  randomStudyProgram,
} from "./utils/random"
import { logInUser } from "./utils/user"

const fillCheckForm = async (
  page: Page,
  requesterName: string,
  prodi: string,
) => {
  await page.getByTestId("check-date-input").fill("2026-02-01")
  await page.getByTestId("title-input").fill("Cek Plagiarisme Skripsi")
  await page.getByTestId("requester-name-input").fill(requesterName)
  await page.getByTestId("study-program-select").fill(prodi)
  await page.getByRole("option", { name: prodi, exact: true }).click()
  await page.getByTestId("similarity-percent-input").fill("12.5")
}

test("Similarity checks page is accessible and shows correct title", async ({
  page,
}) => {
  await page.goto("/similarity-checks")
  await expect(
    page.getByRole("heading", { name: "Cek Similarity" }),
  ).toBeVisible()
  await expect(
    page.getByText("Rekap pengecekan similarity mahasiswa"),
  ).toBeVisible()
})

test("Add data button opens the create page", async ({ page }) => {
  await page.goto("/similarity-checks")
  await page.getByRole("link", { name: "Tambah Data" }).click()

  await expect(page).toHaveURL(/\/similarity-checks\/new$/)
  await expect(
    page.getByRole("heading", { name: "Tambah Data Cek Similarity" }),
  ).toBeVisible()
})

test.describe("Similarity checks management", () => {
  test.use({ storageState: { cookies: [], origins: [] } })
  let email: string
  const password = randomPassword()

  test.beforeAll(async () => {
    email = randomEmail()
    await createUser({ email, password })
  })

  test.beforeEach(async ({ page }) => {
    await logInUser(page, email, password)
    await page.goto("/similarity-checks")
  })

  test("Create a new similarity check successfully", async ({ page }) => {
    const requesterName = randomRequesterName()
    const prodi = randomStudyProgram()

    await page.getByRole("link", { name: "Tambah Data" }).click()
    await fillCheckForm(page, requesterName, prodi)
    await page.getByTestId("tool-select").click()
    await page.getByRole("option", { name: "Compilatio" }).click()
    await page.getByRole("button", { name: "Simpan" }).click()

    await expect(
      page.getByText("Data cek similarity berhasil ditambahkan"),
    ).toBeVisible()
    await expect(page.getByText(requesterName)).toBeVisible()
    await expect(
      page.getByRole("row").filter({ hasText: requesterName }),
    ).toContainText("Cek Plagiarisme Skripsi")
    await expect(
      page.getByRole("row").filter({ hasText: requesterName }),
    ).toContainText("01/02/2026")
  })

  test("Cancel similarity check creation", async ({ page }) => {
    await page.getByRole("link", { name: "Tambah Data" }).click()
    await page.getByTestId("requester-name-input").fill("Test Mahasiswa")
    await page.getByRole("button", { name: "Batal" }).click()

    await expect(page).toHaveURL(/\/similarity-checks$/)
    await expect(
      page.getByRole("heading", { name: "Cek Similarity" }),
    ).toBeVisible()
  })

  test("Requester name is required", async ({ page }) => {
    await page.getByRole("link", { name: "Tambah Data" }).click()
    await page.getByTestId("requester-name-input").fill("")
    await page.getByTestId("requester-name-input").blur()

    await expect(page.getByText("Nama pemohon wajib diisi")).toBeVisible()
  })

  test.describe("Edit and Delete", () => {
    let requesterName: string

    test.beforeEach(async ({ page }) => {
      requesterName = randomRequesterName()

      await page.getByRole("link", { name: "Tambah Data" }).click()
      await fillCheckForm(page, requesterName, randomStudyProgram())
      await page.getByRole("button", { name: "Simpan" }).click()
      await expect(
        page.getByText("Data cek similarity berhasil ditambahkan"),
      ).toBeVisible()
      await expect(page).toHaveURL(/\/similarity-checks$/)
    })

    test("Edit a similarity check successfully", async ({ page }) => {
      const row = page.getByRole("row").filter({ hasText: requesterName })
      await row.getByRole("button").last().click()
      await page.getByRole("menuitem", { name: "Edit" }).click()

      const updatedName = randomRequesterName()
      await page.getByTestId("requester-name-input").fill(updatedName)
      await page.getByRole("button", { name: "Simpan" }).click()

      await expect(
        page.getByText("Data cek similarity berhasil diperbarui"),
      ).toBeVisible()
      await expect(page.getByText(updatedName)).toBeVisible()
    })

    test("Delete a similarity check successfully", async ({ page }) => {
      const row = page.getByRole("row").filter({ hasText: requesterName })
      await row.getByRole("button").last().click()
      await page.getByRole("menuitem", { name: "Hapus" }).click()
      await page.getByRole("button", { name: "Hapus" }).click()

      await expect(
        page.getByText("Data cek similarity berhasil dihapus"),
      ).toBeVisible()
      await expect(page.getByText(requesterName)).not.toBeVisible()
    })
  })
})
