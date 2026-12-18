import { expect, type Page, test } from "@playwright/test"

import { createUser } from "./utils/privateApi"
import {
  randomEmail,
  randomManuscriptTitle,
  randomPassword,
  randomStudyProgram,
} from "./utils/random"
import { logInUser } from "./utils/user"

const fillRepositoryForm = async (page: Page, title: string, prodi: string) => {
  await page.getByTestId("approval-date-input").fill("2026-12-04")
  await page.getByTestId("manuscript-title-input").fill(title)
  await page.getByTestId("author-name-input").fill("Penulis Test")
  await page.getByTestId("repository-study-program-input").fill(prodi)
  await page.getByRole("option", { name: prodi, exact: true }).click()
  await page
    .getByTestId("file-url-input")
    .fill("https://example.com/naskah.pdf")
}

test("Repositories page is accessible and shows correct title", async ({
  page,
}) => {
  await page.goto("/repositories")
  await expect(page.getByRole("heading", { name: "Repositori" })).toBeVisible()
  await expect(
    page.getByText("Arsip naskah yang telah disetujui"),
  ).toBeVisible()
})

test("Add data button opens the create page", async ({ page }) => {
  await page.goto("/repositories")
  await page.getByRole("link", { name: "Tambah Data" }).click()

  await expect(page).toHaveURL(/\/repositories\/new$/)
  await expect(
    page.getByRole("heading", { name: "Tambah Data Repositori" }),
  ).toBeVisible()
})

test.describe("Repositories management", () => {
  test.use({ storageState: { cookies: [], origins: [] } })
  let email: string
  const password = randomPassword()

  test.beforeAll(async () => {
    email = randomEmail()
    await createUser({ email, password })
  })

  test.beforeEach(async ({ page }) => {
    await logInUser(page, email, password)
    await page.goto("/repositories")
  })

  test("Create a new repository entry successfully", async ({ page }) => {
    const title = randomManuscriptTitle()
    const prodi = randomStudyProgram()

    await page.getByRole("link", { name: "Tambah Data" }).click()
    await fillRepositoryForm(page, title, prodi)
    await page.getByTestId("manuscript-type-select").click()
    await page.getByRole("option", { name: "Tesis" }).click()
    await page.getByRole("button", { name: "Simpan" }).click()

    await expect(
      page.getByText("Data repositori berhasil ditambahkan"),
    ).toBeVisible()
    const row = page.getByRole("row").filter({ hasText: title })
    await expect(row).toBeVisible()
    await expect(row.getByRole("link", { name: "Buka" })).toHaveAttribute(
      "href",
      "https://example.com/naskah.pdf",
    )
    await expect(row.getByText("Tesis")).toBeVisible()
  })

  test("Cancel repository entry creation", async ({ page }) => {
    await page.getByRole("link", { name: "Tambah Data" }).click()
    await page
      .getByTestId("manuscript-title-input")
      .fill("Judul yang dibatalkan")
    await page.getByRole("button", { name: "Batal" }).click()

    await expect(page).toHaveURL(/\/repositories$/)
    await expect(
      page.getByRole("heading", { name: "Repositori" }),
    ).toBeVisible()
  })

  test("Manuscript title is required", async ({ page }) => {
    await page.getByRole("link", { name: "Tambah Data" }).click()
    await page.getByTestId("manuscript-title-input").fill("")
    await page.getByTestId("manuscript-title-input").blur()

    await expect(page.getByText("Judul naskah wajib diisi")).toBeVisible()
  })

  test("Author name is required", async ({ page }) => {
    await page.getByRole("link", { name: "Tambah Data" }).click()
    await page.getByTestId("author-name-input").fill("")
    await page.getByTestId("author-name-input").blur()

    await expect(page.getByText("Nama pengarang wajib diisi")).toBeVisible()
  })

  test("File URL is required", async ({ page }) => {
    await page.getByRole("link", { name: "Tambah Data" }).click()
    await page.getByTestId("file-url-input").fill("")
    await page.getByTestId("file-url-input").blur()

    await expect(page.getByText("URL file wajib diisi")).toBeVisible()
  })

  test.describe("Edit and Delete", () => {
    let title: string

    test.beforeEach(async ({ page }) => {
      title = randomManuscriptTitle()

      await page.getByRole("link", { name: "Tambah Data" }).click()
      await fillRepositoryForm(page, title, randomStudyProgram())
      await page.getByRole("button", { name: "Simpan" }).click()
      await expect(
        page.getByText("Data repositori berhasil ditambahkan"),
      ).toBeVisible()
      await expect(page).toHaveURL(/\/repositories$/)
    })

    test("Edit a repository entry successfully", async ({ page }) => {
      const row = page.getByRole("row").filter({ hasText: title })
      await row.getByRole("button").last().click()
      await page.getByRole("menuitem", { name: "Edit" }).click()

      const updatedTitle = randomManuscriptTitle()
      await page.getByTestId("manuscript-title-input").fill(updatedTitle)
      await page.getByRole("button", { name: "Simpan" }).click()

      await expect(
        page.getByText("Data repositori berhasil diperbarui"),
      ).toBeVisible()
      await expect(page.getByText(updatedTitle)).toBeVisible()
    })

    test("Delete a repository entry successfully", async ({ page }) => {
      const row = page.getByRole("row").filter({ hasText: title })
      await row.getByRole("button").last().click()
      await page.getByRole("menuitem", { name: "Hapus" }).click()
      await page.getByRole("button", { name: "Hapus" }).click()

      await expect(
        page.getByText("Data repositori berhasil dihapus"),
      ).toBeVisible()
      await expect(
        page.getByRole("row").filter({ hasText: title }),
      ).not.toBeVisible()
    })
  })
})
