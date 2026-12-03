import { useQuery } from "@tanstack/react-query"

import { SimilarityChecksService } from "@/client"

export function useStudyProgramSuggestions() {
  const { data } = useQuery({
    queryKey: ["similarity-checks", "study-programs"],
    queryFn: async () =>
      (
        await SimilarityChecksService.readSimilarityChecks({
          query: { skip: 0, limit: 1000 },
        })
      ).data,
  })

  const studyPrograms = Array.from(
    new Set((data?.data ?? []).map((check) => check.study_program)),
  ).sort((a, b) => a.localeCompare(b))

  return { studyPrograms }
}
