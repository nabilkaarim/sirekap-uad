export const randomEmail = () =>
  `test_${Math.random().toString(36).substring(7)}@example.com`

export const randomTeamName = () =>
  `Team ${Math.random().toString(36).substring(7)}`

export const randomPassword = () => `${Math.random().toString(36).substring(2)}`

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")

export const randomItemTitle = () =>
  `Item ${Math.random().toString(36).substring(7)}`

export const randomItemDescription = () =>
  `Description ${Math.random().toString(36).substring(7)}`

export const randomRequesterName = () =>
  `Mahasiswa ${Math.random().toString(36).substring(7)}`

export const randomStudyProgram = () => {
  const studyPrograms = [
    "Informatika",
    "Manajemen",
    "Hukum",
    "Gizi",
    "Psikologi",
  ]
  return studyPrograms[Math.floor(Math.random() * studyPrograms.length)]
}

export const randomManuscriptTitle = () =>
  `Naskah ${Math.random().toString(36).substring(7)}`
